"use client";

import React from "react";
import { SlidersHorizontal, Users, Building2, FileCheck2 } from "lucide-react";

export interface FeatureItem {
  icon: React.ElementType;
  title: string;
  description: string;
}

export const FEATURES: FeatureItem[] = [
  {
    icon: SlidersHorizontal,
    title: "Extract Technical Skills",
    description:
      "Identify programming languages, tools, and technologies mentioned in the job description.",
  },
  {
    icon: Users,
    title: "Experience & Seniority",
    description:
      "Detect years of experience, seniority level, and role requirements.",
  },
  {
    icon: Building2,
    title: "Workplace Culture Insights",
    description:
      "Analyze subtle signals about company values, work style, and team dynamics.",
  },
  {
    icon: FileCheck2,
    title: "Structured Output",
    description:
      "Get clean, organized results with visualizations and downloadable reports.",
  },
];

export function JDFeatures() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
      {FEATURES.map((feat, index) => {
        const IconComponent = feat.icon;
        return (
          <div
            key={index}
            className="rounded-2xl border border-[#E4E4E7] bg-white p-4 sm:p-5 flex items-start gap-3.5 shadow-xs hover:border-neutral-300 transition-colors"
          >
            <div className="w-10 h-10 rounded-xl bg-neutral-100 border border-neutral-200/90 flex items-center justify-center text-[#141414] shadow-2xs shrink-0">
              <IconComponent className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h4 className="text-xs sm:text-sm font-bold text-[#141414] tracking-tight">
                {feat.title}
              </h4>
              <p className="text-xs text-neutral-500 mt-1 leading-relaxed font-normal">
                {feat.description}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
