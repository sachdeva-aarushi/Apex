"use client";

import React from "react";
import { FileCheck, Target, Layers, Clock } from "lucide-react";

export function ResumeStats() {
  const stats = [
    {
      label: "Resumes analyzed",
      value: "10K+",
      icon: FileCheck,
    },
    {
      label: "Extraction accuracy",
      value: "95%",
      icon: Target,
    },
    {
      label: "Skill categories",
      value: "20+",
      icon: Layers,
    },
    {
      label: "Average processing time",
      value: "< 10s",
      icon: Clock,
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
      {stats.map((stat, idx) => {
        const IconComponent = stat.icon;
        return (
          <div
            key={idx}
            className="rounded-2xl border border-[#E4E4E7] bg-white p-4 sm:p-5 flex items-center gap-3.5 shadow-xs hover:border-neutral-300 transition-colors"
          >
            <div className="w-10 h-10 rounded-xl bg-neutral-100 border border-neutral-200/90 flex items-center justify-center text-[#141414] shadow-2xs shrink-0">
              <IconComponent className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="text-lg sm:text-xl font-bold tracking-tight text-[#141414]">
                {stat.value}
              </div>
              <div className="text-[11px] sm:text-xs text-neutral-500 font-medium truncate">
                {stat.label}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

