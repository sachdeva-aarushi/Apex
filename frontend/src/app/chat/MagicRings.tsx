"use client";

import React, { useEffect, useRef, useCallback } from "react";

export interface MagicRingsProps {
  color?: string;
  colorTwo?: string;
  motion?: "pulse" | "wave" | "orbit" | string;
  ringCount?: number;
  speed?: number;
  lineThickness?: number;
  glow?: number;
  hoverScale?: number;
  clickBurst?: boolean;
  centerOffsetY?: number; // 0 to 1 relative height
  className?: string;
  style?: React.CSSProperties;
}

interface BurstWave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  color: string;
}

interface BurstParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  size: number;
  color: string;
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  let clean = hex.replace("#", "").trim();
  if (clean.length === 3) {
    clean = clean
      .split("")
      .map((c) => c + c)
      .join("");
  }
  const num = parseInt(clean, 16);
  if (isNaN(num)) return { r: 244, g: 114, b: 182 }; // light pink fallback
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

function interpolateColor(
  c1: { r: number; g: number; b: number },
  c2: { r: number; g: number; b: number },
  factor: number
): string {
  const r = Math.round(c1.r + (c2.r - c1.r) * factor);
  const g = Math.round(c1.g + (c2.g - c1.g) * factor);
  const b = Math.round(c1.b + (c2.b - c1.b) * factor);
  return `rgb(${r}, ${g}, ${b})`;
}

export default function MagicRings({
  color = "#F472B6", // Light pink
  colorTwo = "#FDA4AF", // Soft blush pink
  motion = "pulse",
  ringCount = 8,
  speed = 0.9,
  lineThickness = 2,
  glow = 1.4,
  hoverScale = 1.12,
  clickBurst = true,
  centerOffsetY = 0.44, // Centered near the prompt card
  className = "",
  style,
}: MagicRingsProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Mouse & Hover state
  const mouseRef = useRef({ x: 0, y: 0, targetX: 0, targetY: 0, isHovered: false });
  const scaleRef = useRef(1);
  const burstsRef = useRef<BurstWave[]>([]);
  const particlesRef = useRef<BurstParticle[]>([]);

  const rgb1 = hexToRgb(color);
  const rgb2 = hexToRgb(colorTwo);

  // Click Handler for clickBurst
  const handleClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (!clickBurst || !containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const clickY = e.clientY - rect.top;

      // Spawn burst ripples
      burstsRef.current.push({
        x: clickX,
        y: clickY,
        radius: 12,
        maxRadius: Math.max(rect.width, rect.height) * 0.75,
        alpha: 1,
        color: Math.random() > 0.5 ? color : colorTwo,
      });

      // Spawn particles
      for (let i = 0; i < 24; i++) {
        const angle = Math.random() * Math.PI * 2;
        const velocity = (Math.random() * 4.5 + 2) * speed;
        particlesRef.current.push({
          x: clickX,
          y: clickY,
          vx: Math.cos(angle) * velocity,
          vy: Math.sin(angle) * velocity,
          alpha: 1,
          size: Math.random() * 3 + 1.5,
          color: Math.random() > 0.5 ? color : colorTwo,
        });
      }
    },
    [clickBurst, color, colorTwo, speed]
  );

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const centerX = rect.width / 2;
    const centerY = rect.height * centerOffsetY;
    mouseRef.current.targetX = (e.clientX - rect.left - centerX) * 0.12;
    mouseRef.current.targetY = (e.clientY - rect.top - centerY) * 0.12;
    mouseRef.current.isHovered = true;
  }, [centerOffsetY]);

  const handleMouseEnter = useCallback(() => {
    mouseRef.current.isHovered = true;
  }, []);

  const handleMouseLeave = useCallback(() => {
    mouseRef.current.isHovered = false;
    mouseRef.current.targetX = 0;
    mouseRef.current.targetY = 0;
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let startTime = performance.now();

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      const width = container.clientWidth;
      const height = container.clientHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(container);

    const render = (now: number) => {
      const elapsed = (now - startTime) / 1000;
      const width = container.clientWidth;
      const height = container.clientHeight;

      ctx.clearRect(0, 0, width, height);

      // Smooth mouse follow
      mouseRef.current.x += (mouseRef.current.targetX - mouseRef.current.x) * 0.08;
      mouseRef.current.y += (mouseRef.current.targetY - mouseRef.current.y) * 0.08;

      // Smooth hover scale
      const targetScale = mouseRef.current.isHovered ? hoverScale : 1;
      scaleRef.current += (targetScale - scaleRef.current) * 0.05;

      const centerX = width / 2 + mouseRef.current.x;
      const centerY = height * centerOffsetY + mouseRef.current.y;

      // Make rings cover the whole page and extend beyond page bounds
      const maxDim = Math.max(width, height);
      const maxRadius = maxDim * 0.88;
      const baseSpacing = maxRadius / ringCount;

      // Render concentric glowing pink rings
      for (let i = 0; i < ringCount; i++) {
        const factor = ringCount > 1 ? i / (ringCount - 1) : 0;
        const ringColor = interpolateColor(rgb1, rgb2, factor);

        // Motion dynamics
        let radiusOffset = 0;
        let opacityPulse = 1;

        if (motion === "pulse") {
          const wavePhase = elapsed * speed * 2.2 - i * 0.42;
          radiusOffset = Math.sin(wavePhase) * (8 + i * 2.5);
          opacityPulse = 0.7 + Math.sin(wavePhase) * 0.3;
        } else if (motion === "wave") {
          const wavePhase = elapsed * speed * 3 - i * 0.6;
          radiusOffset = Math.sin(wavePhase) * 14;
          opacityPulse = 0.55 + Math.sin(wavePhase) * 0.45;
        } else {
          radiusOffset = Math.sin(elapsed * speed + i) * 6;
        }

        const rawRadius = (baseSpacing * (i + 1) + radiusOffset) * scaleRef.current;
        const radiusX = Math.max(8, rawRadius);
        // Subtle orbital aspect ratio for perspective depth
        const radiusY = Math.max(8, rawRadius * 0.86);

        ctx.save();
        ctx.beginPath();
        ctx.ellipse(centerX, centerY, radiusX, radiusY, -0.04, 0, Math.PI * 2);

        // Pink glow pass
        if (glow > 0) {
          ctx.shadowBlur = (16 + i * 2) * glow;
          ctx.shadowColor = ringColor;
        }

        ctx.strokeStyle = ringColor;
        // Light pink luminous alpha
        const alphaFade = Math.max(0.12, (0.55 - factor * 0.22) * opacityPulse);
        ctx.globalAlpha = Math.min(0.85, alphaFade);
        ctx.lineWidth = lineThickness;
        ctx.stroke();

        // Delicate dotted secondary ring on alternating indices
        if (i % 2 === 1) {
          ctx.beginPath();
          ctx.setLineDash([6, 10]);
          ctx.ellipse(centerX, centerY, radiusX * 1.015, radiusY * 1.015, 0.04, 0, Math.PI * 2);
          ctx.globalAlpha = Math.min(0.45, alphaFade * 0.7);
          ctx.lineWidth = lineThickness * 0.75;
          ctx.stroke();
          ctx.setLineDash([]);
        }

        ctx.restore();
      }

      // Render & update Click Bursts
      for (let b = burstsRef.current.length - 1; b >= 0; b--) {
        const burst = burstsRef.current[b];
        burst.radius += (burst.maxRadius - burst.radius) * 0.08 + 2.5;
        burst.alpha *= 0.94;

        ctx.save();
        ctx.beginPath();
        ctx.arc(burst.x, burst.y, burst.radius, 0, Math.PI * 2);
        ctx.strokeStyle = burst.color;
        ctx.shadowBlur = 24 * glow;
        ctx.shadowColor = burst.color;
        ctx.globalAlpha = Math.max(0, burst.alpha);
        ctx.lineWidth = lineThickness * 1.8;
        ctx.stroke();
        ctx.restore();

        if (burst.alpha < 0.01 || burst.radius >= burst.maxRadius * 0.98) {
          burstsRef.current.splice(b, 1);
        }
      }

      // Render & update Particles
      for (let p = particlesRef.current.length - 1; p >= 0; p--) {
        const pt = particlesRef.current[p];
        pt.x += pt.vx;
        pt.y += pt.vy;
        pt.vx *= 0.96;
        pt.vy *= 0.96;
        pt.alpha *= 0.95;

        ctx.save();
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
        ctx.fillStyle = pt.color;
        ctx.shadowBlur = 12 * glow;
        ctx.shadowColor = pt.color;
        ctx.globalAlpha = Math.max(0, pt.alpha);
        ctx.fill();
        ctx.restore();

        if (pt.alpha < 0.02) {
          particlesRef.current.splice(p, 1);
        }
      }

      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationFrameId);
      observer.disconnect();
    };
  }, [
    color,
    colorTwo,
    motion,
    ringCount,
    speed,
    lineThickness,
    glow,
    hoverScale,
    centerOffsetY,
    rgb1,
    rgb2,
  ]);

  return (
    <div
      ref={containerRef}
      onClick={handleClick}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className={`relative w-full h-full overflow-hidden select-none ${className}`}
      style={style}
    >
      <canvas
        ref={canvasRef}
        className="pointer-events-none absolute inset-0 block w-full h-full"
      />
    </div>
  );
}
