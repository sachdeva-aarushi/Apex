"use client";

import React from "react";
import { SlidersHorizontal, Users, Building2, Sparkles } from "lucide-react";

export interface FeatureItem {
  icon: React.ElementType;
  title: string;
  badge: string;
  description: string;
}

export const FEATURES: FeatureItem[] = [
  {
    icon: SlidersHorizontal,
    title: "12-Axis RADIX Extraction",
    badge: "Disciplines",
    description:
      "Automatically recognizes languages, cloud systems, concurrency patterns, and microservice stacks.",
  },
  {
    icon: Users,
    title: "Experience & Seniority",
    badge: "Leveling",
    description:
      "Detects minimum experience years, seniority expectations, and leadership requirements from the posting.",
  },
  {
    icon: Building2,
    title: "Culture & Team Cadence",
    badge: "Signals",
    description:
      "Extracts subtle workplace signals regarding work pace, autonomy, remote posture, and team dynamics.",
  },
  {
    icon: Sparkles,
    title: "Direct Benchmark Handoff",
    badge: "Connected",
    description:
      "Feed extracted specifications directly into Candidate Skill Match and Company Talent-Check benchmarks.",
  },
];

export function JDFeatures() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4 mt-2">
      {FEATURES.map((feat, index) => {
        const IconComponent = feat.icon;
        return (
          <div
            key={index}
            className="group rounded-2xl border border-neutral-200/90 bg-white p-4 sm:p-5 flex flex-col justify-between shadow-2xs hover:shadow-xs hover:border-neutral-300 transition-all duration-200"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="w-10 h-10 rounded-xl bg-neutral-100 border border-neutral-200/80 flex items-center justify-center text-[#141414] shadow-2xs group-hover:scale-105 transition-transform duration-200">
                  <IconComponent className="h-5 w-5" />
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-neutral-100 text-neutral-600 border border-neutral-200">
                  {feat.badge}
                </span>
              </div>

              <h4 className="text-xs sm:text-sm font-bold text-[#141414] tracking-tight group-hover:text-black transition-colors">
                {feat.title}
              </h4>
              <p className="text-xs text-neutral-500 mt-1.5 leading-relaxed font-normal">
                {feat.description}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
