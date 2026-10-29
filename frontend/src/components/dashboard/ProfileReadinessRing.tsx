"use client";

import React from "react";
import { cn } from "@/lib/utils";

interface ProfileReadinessRingProps {
  percentage: number;
  size?: "sm" | "md" | "lg";
  label?: string;
  className?: string;
}

export function ProfileReadinessRing({
  percentage = 0,
  size = "md",
  label = "Readiness",
  className,
}: ProfileReadinessRingProps) {
  const safePercentage = Math.max(0, Math.min(100, Math.round(percentage)));

  // Size configurations
  const dimensions = {
    sm: { box: "w-16 h-16", radius: 26, stroke: 5, text: "text-base", labelText: "text-[8px]" },
    md: { box: "w-20 h-20 sm:w-24 sm:h-24", radius: 38, stroke: 6.5, text: "text-xl sm:text-2xl", labelText: "text-[9px]" },
    lg: { box: "w-28 h-28 sm:w-32 sm:h-32", radius: 50, stroke: 8, text: "text-3xl sm:text-4xl", labelText: "text-[10px]" },
  }[size];

  const circumference = 2 * Math.PI * dimensions.radius;
  const strokeDashoffset = circumference - (safePercentage / 100) * circumference;

  return (
    <div className={cn("relative shrink-0 flex items-center justify-center select-none", dimensions.box, className)}>
      <svg className="w-full h-full -rotate-90">
        <circle
          cx="50%"
          cy="50%"
          r={dimensions.radius}
          stroke="#F4F4F5"
          strokeWidth={dimensions.stroke}
          fill="transparent"
          className="dark:stroke-neutral-800"
        />
        <circle
          cx="50%"
          cy="50%"
          r={dimensions.radius}
          stroke="#141414"
          strokeWidth={dimensions.stroke}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          fill="transparent"
          className="transition-all duration-700 ease-out dark:stroke-white"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={cn("font-black tracking-tight text-[#141414] dark:text-white leading-none", dimensions.text)}>
          {safePercentage}%
        </span>
        {label && (
          <span className={cn("uppercase font-bold tracking-wider text-neutral-400 mt-0.5", dimensions.labelText)}>
            {label}
          </span>
        )}
      </div>
    </div>
  );
}

