"use client";

import React, { useMemo } from "react";
import { cn } from "@/lib/utils";

export interface ShadowBarsProps {
  className?: string;
  barCount?: number;
  speed?: number;
  opacity?: number;
  color?: string;
}

export function ShadowBars({
  className,
  barCount = 18,
  speed = 1,
  opacity = 0.35,
  color = "#2997ff",
}: ShadowBarsProps) {
  const bars = useMemo(() => {
    return Array.from({ length: barCount }, (_, i) => {
      // Deterministic variations for organic shadow & light shifting
      const delay = (i * 0.28) % 3.5;
      const duration = 6 / speed + ((i * 1.3) % 2.5);
      const heightPercent = 90 + ((i * 7) % 25);
      const shadowWeight = 0.4 + ((i * 3) % 5) * 0.1;

      return {
        id: i,
        delay,
        duration,
        heightPercent,
        shadowWeight,
      };
    });
  }, [barCount, speed]);

  return (
    <div
      className={cn(
        "absolute inset-0 w-full h-full overflow-hidden pointer-events-none select-none flex justify-between gap-1.5 sm:gap-3 px-4",
        className
      )}
      style={{
        maskImage:
          "radial-gradient(ellipse 85% 70% at 50% 50%, #000 60%, transparent 100%)",
        WebkitMaskImage:
          "radial-gradient(ellipse 85% 70% at 50% 50%, #000 60%, transparent 100%)",
      }}
    >
      {/* Ambient moving light sweep across all bars */}
      <div
        className="absolute inset-0 w-full h-full z-0 opacity-40 mix-blend-screen animate-pulse"
        style={{
          background: `radial-gradient(ellipse at 50% 40%, ${color} 0%, transparent 70%)`,
          filter: "blur(60px)",
        }}
      />

      {/* Individual Vertical Shadow & Light Bars */}
      {bars.map((bar) => (
        <div
          key={bar.id}
          className="relative flex-1 h-full flex flex-col justify-center items-center z-10"
        >
          {/* Main Shifting Vertical Bar */}
          <div
            className="w-full rounded-md relative overflow-hidden transition-all"
            style={{
              height: `${bar.heightPercent}%`,
              opacity: opacity,
              background: `linear-gradient(180deg, 
                rgba(255, 255, 255, 0.04) 0%, 
                rgba(255, 255, 255, 0.08) 35%, 
                rgba(0, 0, 0, 0.6) 70%, 
                rgba(255, 255, 255, 0.02) 100%)`,
              boxShadow: `
                inset 1px 0 0 rgba(255, 255, 255, 0.08),
                inset -1px 0 0 rgba(0, 0, 0, 0.5),
                0 0 25px rgba(0, 0, 0, 0.8)
              `,
              animation: `shiftShadowBar ${bar.duration}s ease-in-out infinite alternate`,
              animationDelay: `${bar.delay}s`,
            }}
          >
            {/* Shifting light glare strip inside bar */}
            <div
              className="absolute inset-0 w-full"
              style={{
                background: `linear-gradient(180deg, 
                  transparent 0%, 
                  ${color} 45%, 
                  rgba(255, 255, 255, 0.5) 50%, 
                  transparent 100%)`,
                opacity: 0.22,
                mixBlendMode: "overlay",
                animation: `shiftGlare ${bar.duration * 1.2}s ease-in-out infinite alternate`,
                animationDelay: `${bar.delay * 1.5}s`,
              }}
            />

            {/* Deep vertical shadow crevice */}
            <div
              className="absolute inset-0 w-full"
              style={{
                background: `radial-gradient(ellipse at 50% 80%, rgba(0,0,0,0.85) 0%, transparent 75%)`,
                opacity: bar.shadowWeight,
              }}
            />
          </div>
        </div>
      ))}

      {/* Global CSS keyframes for smooth shifting shadows & light bars */}
      <style jsx>{`
        @keyframes shiftShadowBar {
          0% {
            transform: translateY(-4%) scaleY(0.96);
            filter: brightness(0.85) contrast(1.1);
          }
          50% {
            transform: translateY(2%) scaleY(1.02);
            filter: brightness(1.2) contrast(1.25);
          }
          100% {
            transform: translateY(-2%) scaleY(0.98);
            filter: brightness(0.95) contrast(1.05);
          }
        }

        @keyframes shiftGlare {
          0% {
            transform: translateY(-40%);
            opacity: 0.1;
          }
          50% {
            transform: translateY(10%);
            opacity: 0.35;
          }
          100% {
            transform: translateY(40%);
            opacity: 0.15;
          }
        }
      `}</style>
    </div>
  );
}

export default ShadowBars;

