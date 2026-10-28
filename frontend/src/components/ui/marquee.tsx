"use client";

import React, { ComponentPropsWithoutRef, useRef } from "react";
import { cn } from "@/lib/utils";

export interface MarqueeProps extends ComponentPropsWithoutRef<"div"> {
  className?: string;
  reverse?: boolean;
  pauseOnHover?: boolean;
  children: React.ReactNode;
  vertical?: boolean;
  repeat?: number;
  duration?: number | string;
  gap?: string;
  ariaLabel?: string;
  ariaLive?: "off" | "polite" | "assertive";
  ariaRole?: string;
}

export function Marquee({
  className,
  reverse = false,
  pauseOnHover = false,
  children,
  vertical = false,
  repeat = 4,
  duration = "30s",
  gap = "1rem",
  ariaLabel,
  ariaLive = "off",
  ariaRole = "marquee",
  style,
  ...props
}: MarqueeProps) {
  const marqueeRef = useRef<HTMLDivElement>(null);
  const durStr = typeof duration === "number" ? `${duration}s` : duration;

  return (
    <>
      <style>{`
        @keyframes marqueeVerticalSlide {
          from {
            transform: translateY(0%);
          }
          to {
            transform: translateY(calc(-100% - var(--marquee-gap, 1rem)));
          }
        }
        @keyframes marqueeHorizontalSlide {
          from {
            transform: translateX(0%);
          }
          to {
            transform: translateX(calc(-100% - var(--marquee-gap, 1rem)));
          }
        }
        .animate-marquee-v {
          animation: marqueeVerticalSlide var(--marquee-duration, 30s) linear infinite;
        }
        .animate-marquee-h {
          animation: marqueeHorizontalSlide var(--marquee-duration, 30s) linear infinite;
        }
        .marquee-reversed {
          animation-direction: reverse !important;
        }
        .group:hover .marquee-paused {
          animation-play-state: paused !important;
        }
      `}</style>
      <div
        {...props}
        ref={marqueeRef}
        data-slot="marquee"
        style={
          {
            ...style,
            "--marquee-duration": durStr,
            "--marquee-gap": gap,
            gap,
          } as React.CSSProperties
        }
        className={cn(
          "group flex overflow-hidden p-2 select-none",
          {
            "flex-row": !vertical,
            "flex-col": vertical,
          },
          className,
        )}
        aria-label={ariaLabel}
        aria-live={ariaLive}
        role={ariaRole}
        tabIndex={0}
      >
        {React.useMemo(
          () => (
            <>
              {Array.from({ length: repeat }, (_, i) => (
                <div
                  key={i}
                  style={{ gap }}
                  className={cn(
                    "flex shrink-0 justify-around will-change-transform",
                    vertical ? "flex-col animate-marquee-v" : "flex-row animate-marquee-h",
                    pauseOnHover && "marquee-paused",
                    reverse && "marquee-reversed",
                  )}
                >
                  {children}
                </div>
              ))}
            </>
          ),
          [repeat, children, vertical, pauseOnHover, reverse, gap],
        )}
      </div>
    </>
  );
}

export default Marquee;
