"use client";

import React, { useRef, useState, useCallback, useEffect } from "react";
import { cn } from "@/lib/utils";

export interface SpotlightCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
  variant?: "light" | "dark" | "subtle";
  spotlightColor?: string;
  borderColor?: string;
  spotlightSize?: number;
  enableHoverElevation?: boolean;
}

export function SpotlightCard({
  children,
  className,
  variant = "light",
  spotlightColor,
  borderColor,
  spotlightSize = 320,
  enableHoverElevation = true,
  ...props
}: SpotlightCardProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const media = window.matchMedia("(prefers-reduced-motion: reduce)");
      setReducedMotion(media.matches);
      const listener = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
      media.addEventListener("change", listener);
      return () => media.removeEventListener("change", listener);
    }
  }, []);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setPosition({ x, y });
  }, []);

  const handleMouseEnter = useCallback(() => {
    setIsHovered(true);
  }, []);

  const handleMouseLeave = useCallback(() => {
    setIsHovered(false);
  }, []);

  // Grayscale monochrome spotlight & border glow defaults
  const defaultSpotlight =
    variant === "dark"
      ? "rgba(255, 255, 255, 0.08)"
      : variant === "subtle"
      ? "rgba(0, 0, 0, 0.02)"
      : "rgba(0, 0, 0, 0.035)";

  const defaultBorderGlow =
    variant === "dark"
      ? "rgba(255, 255, 255, 0.22)"
      : "rgba(0, 0, 0, 0.12)";

  const spot = spotlightColor || defaultSpotlight;
  const glow = borderColor || defaultBorderGlow;

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className={cn(
        "relative rounded-2xl overflow-hidden transition-all duration-300",
        variant === "dark"
          ? "bg-[#18181C] text-white border border-[#27272A]"
          : "bg-white text-[#141414] border border-[#E4E4E7]",
        enableHoverElevation && !reducedMotion && "hover:-translate-y-0.5 hover:shadow-card-hover",
        className
      )}
      {...props}
    >
      {/* Spotlight layer tracking cursor */}
      {!reducedMotion && isHovered && (
        <>
          <div
            className="pointer-events-none absolute inset-0 z-0 transition-opacity duration-300"
            style={{
              background: `radial-gradient(${spotlightSize}px circle at ${position.x}px ${position.y}px, ${spot}, transparent 75%)`,
            }}
          />
          {/* Subtle cursor border glow */}
          <div
            className="pointer-events-none absolute -inset-px rounded-[inherit] transition-opacity duration-300 z-10"
            style={{
              background: `radial-gradient(${spotlightSize * 0.6}px circle at ${position.x}px ${position.y}px, ${glow}, transparent 70%)`,
              maskImage: "linear-gradient(#fff, #fff), linear-gradient(#fff, #fff)",
              maskClip: "content-box, border-box",
              maskComposite: "exclude",
              WebkitMaskComposite: "xor",
              padding: "1px",
            }}
          />
        </>
      )}

      {/* Content wrapper */}
      <div className="relative z-1 w-full h-full">{children}</div>
    </div>
  );
}
