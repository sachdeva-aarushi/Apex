"use client";

import React, { useEffect, useRef, useState, useMemo } from "react";

export interface CrystalizedBallProps {
  preset?: "plasma" | "aurora" | "nebula" | "ember" | "frost" | "solar" | "eclipse" | "abyss";
  color?: string;
  size?: number;
  crackle?: number;
  fill?: number;
  interactive?: boolean;
  hoverStrength?: number;
  speed?: number;
  dustSpeed?: number;
  paused?: boolean;
  className?: string;
  style?: React.CSSProperties;
  // Optional interview reactivity props
  state?: "idle" | "listening" | "thinking" | "speaking";
  audioLevel?: number;
}

// Preset color & behavior configurations
const PRESET_CONFIGS: Record<string, { baseColor: [number, number, number]; accentColor: [number, number, number] }> = {
  plasma: { baseColor: [0.95, 0.36, 0.82], accentColor: [0.4, 0.15, 0.95] }, // #F25BD0
  aurora: { baseColor: [0.15, 0.95, 0.65], accentColor: [0.2, 0.45, 0.95] },
  nebula: { baseColor: [0.65, 0.25, 0.95], accentColor: [0.95, 0.25, 0.6] },
  ember: { baseColor: [0.98, 0.35, 0.1], accentColor: [0.95, 0.8, 0.1] },
  frost: { baseColor: [0.4, 0.75, 0.98], accentColor: [0.85, 0.95, 1.0] },
  solar: { baseColor: [0.98, 0.85, 0.2], accentColor: [0.98, 0.4, 0.1] },
  eclipse: { baseColor: [0.85, 0.4, 0.95], accentColor: [0.1, 0.1, 0.2] },
  abyss: { baseColor: [0.1, 0.35, 0.75], accentColor: [0.05, 0.15, 0.4] },
};

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16) / 255;
    const g = parseInt(clean[1] + clean[1], 16) / 255;
    const b = parseInt(clean[2] + clean[2], 16) / 255;
    return [r, g, b];
  }
  const r = parseInt(clean.substring(0, 2), 16) / 255;
  const g = parseInt(clean.substring(2, 4), 16) / 255;
  const b = parseInt(clean.substring(4, 6), 16) / 255;
  return [isNaN(r) ? 0.95 : r, isNaN(g) ? 0.36 : g, isNaN(b) ? 0.82 : b];
}

const VERTEX_SHADER = `
attribute vec2 position;
varying vec2 vUv;
void main() {
  vUv = (position + 1.0) * 0.5;
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `
precision highp float;

varying vec2 vUv;

uniform vec2 uResolution;
uniform float uTime;
uniform vec2 uMouse;
uniform float uSize;
uniform float uCrackle;
uniform float uFill;
uniform float uHoverStrength;
uniform vec3 uColor;
uniform vec3 uAccentColor;
uniform float uAudio;

// Pseudo-random & simplex noise
float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 rot = mat2(cos(0.5), sin(0.5), -sin(0.5), cos(0.5));
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p = rot * p * 2.0 + vec2(100.0);
    a *= 0.5;
  }
  return v;
}

// 3D hash for internal dust volume
float hash3D(vec3 p) {
  p = fract(p * 0.3183099 + 0.1);
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * uResolution.xy) / min(uResolution.x, uResolution.y);
  
  // Dynamic scale including audio reactivity
  float baseRadius = (uSize * 0.42) * (1.0 + uAudio * 0.12);
  float dist = length(uv);

  // Mouse interaction: attract rim flares toward cursor
  vec2 mouseNorm = (uMouse - 0.5 * uResolution.xy) / min(uResolution.x, uResolution.y);
  float mouseDist = length(mouseNorm);
  vec2 toMouse = mouseDist > 0.001 ? normalize(mouseNorm) : vec2(0.0, 1.0);
  float mouseAngle = dot(normalize(uv), toMouse);

  // Time & crackle dynamics
  float t = uTime * 1.2;
  float crackleFactor = uCrackle * 3.5;

  // ── 1. OUTER ATMOSPHERIC HAZE & CORONA GLOW ──
  float outerGlow = exp(-max(0.0, dist - baseRadius) * 12.0) * 0.45;
  vec3 glowColor = mix(uColor, uAccentColor, 0.3) * outerGlow;

  // If completely outside the influence area
  if (dist > baseRadius * 1.65) {
    gl_FragColor = vec4(glowColor, outerGlow * 0.6);
    return;
  }

  // ── 2. GLASS SPHERE SURFACE ──
  if (dist <= baseRadius) {
    // Reconstruct 3D sphere normal N
    float z = sqrt(max(0.0, baseRadius * baseRadius - dist * dist));
    vec3 N = normalize(vec3(uv, z));

    // Fresnel rim intensity (white-hot electric edge)
    float fresnel = pow(1.0 - N.z, 2.2);
    
    // Electric rim flare towards mouse cursor
    float mouseFlare = pow(max(0.0, mouseAngle), 3.0) * uHoverStrength * 0.8;
    fresnel += mouseFlare * (1.0 - N.z);

    // ── 3. INTERNAL ELECTRIC PLASMA FILAMENTS ──
    vec2 p1 = uv * (6.0 + crackleFactor * 2.0);
    p1 += vec2(sin(t * 0.8), cos(t * 0.9)) * 1.5;

    // Domain warping for crackling filaments
    vec2 q = vec2(fbm(p1 + t * 0.4), fbm(p1 + vec2(5.2, 1.3) - t * 0.5));
    vec2 r = vec2(
      fbm(p1 + 4.0 * q + vec2(1.7, 9.2) + t * 0.25),
      fbm(p1 + 4.0 * q + vec2(8.3, 2.8) + t * 0.3)
    );
    float plasma = fbm(p1 + 4.0 * r);

    // Crackle sharp jitter threshold
    float strand = pow(plasma, 2.8) * (1.0 + crackleFactor * 0.6);
    strand = smoothstep(0.18, 0.75, strand);

    // Extra electrical jitter arcs
    float jitter = noise(uv * 18.0 + vec2(t * 8.0, -t * 6.0));
    float electricArc = step(0.88, jitter) * uCrackle * 0.65;

    // ── 4. INTERNAL COSMIC DUST & PARTICLES ──
    vec3 dustPos = vec3(uv * 4.0, z * 2.0);
    dustPos.y += t * 0.3;
    float dust = hash3D(floor(dustPos * 3.0));
    float dustMask = step(1.0 - uFill * 0.45, dust);
    float dustGlow = dustMask * (0.4 + 0.6 * sin(t * 3.0 + dust * 20.0));

    // Vertical fill gravity (settle lower or float)
    float verticalMask = smoothstep(baseRadius * (1.2 - uFill * 2.4), baseRadius * 0.8, -uv.y);
    dustGlow *= verticalMask;

    // ── 5. COMPOSITE COLORING ──
    // Core base glass with deep contrast
    vec3 col = mix(uAccentColor * 0.15, uColor * 0.35, N.z);

    // Add glowing plasma filaments
    vec3 plasmaCol = mix(uColor, vec3(1.0, 0.9, 1.0), strand * 0.7);
    col += plasmaCol * strand * 1.4;

    // Add electric crackle arcs
    col += vec3(1.0, 0.95, 1.0) * electricArc;

    // Add floating dust particles
    col += mix(uColor, vec3(1.0), 0.5) * dustGlow * 1.2;

    // Add brilliant white-hot Fresnel rim
    vec3 rimCol = mix(uColor, vec3(1.0), 0.85);
    col += rimCol * fresnel * 2.2;

    // Center refractive specular core
    float spec = pow(max(0.0, dot(N, normalize(vec3(-0.3, 0.4, 0.8)))), 28.0);
    col += vec3(1.0) * spec * 0.8;

    gl_FragColor = vec4(col, 0.95);
  } else {
    // Outside the sphere: soft glowing edge blending into background
    float edgeFactor = 1.0 - smoothstep(baseRadius, baseRadius * 1.45, dist);
    vec3 aura = mix(uColor, uAccentColor, 0.4) * edgeFactor * (0.8 + 0.4 * sin(t * 2.0));
    gl_FragColor = vec4(aura, edgeFactor * 0.55);
  }
}
`;

export default function CrystalizedBall({
  preset = "plasma",
  color = "#F25BD0",
  size = 0.7,
  crackle = 0.85,
  fill = 0.5,
  interactive = true,
  hoverStrength = 0.7,
  speed = 1.0,
  dustSpeed = 1.0,
  paused = false,
  className,
  style,
  state = "listening",
  audioLevel = 0,
}: CrystalizedBallProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Compute base and accent colors from preset and override
  const { baseRgb, accentRgb } = useMemo(() => {
    const presetConfig = PRESET_CONFIGS[preset] || PRESET_CONFIGS.plasma;
    const base = color ? hexToRgb(color) : presetConfig.baseColor;
    return {
      baseRgb: base,
      accentRgb: presetConfig.accentColor,
    };
  }, [preset, color]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext("webgl", {
      alpha: true,
      antialias: true,
      premultipliedAlpha: false,
    });

    if (!gl) {
      console.warn("WebGL not supported for CrystalizedBall");
      return;
    }

    // Compile shaders
    const createShader = (type: number, source: string) => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        console.error("Shader compile error:", gl.getShaderInfoLog(shader));
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    };

    const vertShader = createShader(gl.VERTEX_SHADER, VERTEX_SHADER);
    const fragShader = createShader(gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vertShader || !fragShader) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vertShader);
    gl.attachShader(program, fragShader);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error("Program link error:", gl.getProgramInfoLog(program));
      return;
    }

    gl.useProgram(program);

    // Screen quad vertices
    const quadVertices = new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, quadVertices, gl.STATIC_DRAW);

    const positionLoc = gl.getAttribLocation(program, "position");
    gl.enableVertexAttribArray(positionLoc);
    gl.vertexAttribPointer(positionLoc, 2, gl.FLOAT, false, 0, 0);

    // Uniform locations
    const uResolution = gl.getUniformLocation(program, "uResolution");
    const uTime = gl.getUniformLocation(program, "uTime");
    const uMouse = gl.getUniformLocation(program, "uMouse");
    const uSize = gl.getUniformLocation(program, "uSize");
    const uCrackle = gl.getUniformLocation(program, "uCrackle");
    const uFill = gl.getUniformLocation(program, "uFill");
    const uHoverStrength = gl.getUniformLocation(program, "uHoverStrength");
    const uColor = gl.getUniformLocation(program, "uColor");
    const uAccentColor = gl.getUniformLocation(program, "uAccentColor");
    const uAudio = gl.getUniformLocation(program, "uAudio");

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    let animationFrameId: number;
    let startTime = performance.now();
    let currentMouse = { x: 0, y: 0 };
    let targetMouse = { x: 0, y: 0 };

    // Resize handling
    const resize = () => {
      if (!canvas || !containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.floor(rect.width * dpr);
      const height = Math.floor(rect.height * dpr);

      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        gl.viewport(0, 0, width, height);
      }
    };

    resize();
    window.addEventListener("resize", resize);

    // Mouse movement interaction
    const handleMouseMove = (e: MouseEvent) => {
      if (!interactive || !containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      targetMouse.x = (e.clientX - rect.left) * dpr;
      targetMouse.y = (rect.height - (e.clientY - rect.top)) * dpr;
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (!interactive || !containerRef.current || e.touches.length === 0) return;
      const rect = containerRef.current.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const touch = e.touches[0];
      targetMouse.x = (touch.clientX - rect.left) * dpr;
      targetMouse.y = (rect.height - (touch.clientY - rect.top)) * dpr;
    };

    const containerEl = containerRef.current;
    if (containerEl && interactive) {
      containerEl.addEventListener("mousemove", handleMouseMove);
      containerEl.addEventListener("touchmove", handleTouchMove, { passive: true });
    }

    // Render loop
    const render = (now: number) => {
      if (!paused) {
        const elapsed = (now - startTime) * 0.001 * speed;

        // Smooth mouse damping
        currentMouse.x += (targetMouse.x - currentMouse.x) * 0.08;
        currentMouse.y += (targetMouse.y - currentMouse.y) * 0.08;

        gl.uniform2f(uResolution, canvas.width, canvas.height);
        gl.uniform1f(uTime, elapsed);
        gl.uniform2f(uMouse, currentMouse.x, currentMouse.y);
        gl.uniform1f(uSize, size);
        gl.uniform1f(uCrackle, crackle);
        gl.uniform1f(uFill, fill);
        gl.uniform1f(uHoverStrength, interactive ? hoverStrength : 0.0);
        gl.uniform3fv(uColor, baseRgb);
        gl.uniform3fv(uAccentColor, accentRgb);
        gl.uniform1f(uAudio, audioLevel || (state === "speaking" ? 0.35 : 0.0));

        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
      }

      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", resize);
      if (containerEl && interactive) {
        containerEl.removeEventListener("mousemove", handleMouseMove);
        containerEl.removeEventListener("touchmove", handleTouchMove);
      }
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vertShader);
      gl.deleteShader(fragShader);
    };
  }, [baseRgb, accentRgb, size, crackle, fill, interactive, hoverStrength, speed, paused, state, audioLevel]);

  // State status indicator text
  const stateLabelMap = {
    idle: "",
    listening: "Listening...",
    thinking: "Thinking...",
    speaking: "Speaking...",
  };

  return (
    <div
      ref={containerRef}
      className={className}
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
        ...style,
      }}
    >
      <canvas
        ref={canvasRef}
        style={{
          width: "100%",
          height: "100%",
          display: "block",
          pointerEvents: interactive ? "auto" : "none",
        }}
      />

      {/* Floating State Pulse Beacon */}
      {state && state !== "idle" && (
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-2 px-3 py-1 rounded-full bg-black/60 backdrop-blur-md border border-pink-500/30 shadow-lg pointer-events-none select-none z-10">
          <span className="w-2 h-2 rounded-full bg-[#F25BD0] animate-ping" />
          <span className="text-xs font-semibold text-pink-300 tracking-wide">
            {stateLabelMap[state]}
          </span>
        </div>
      )}
    </div>
  );
}

