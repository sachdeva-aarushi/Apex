"use client";

import React from "react";
import {
  BrainCircuit,
  Code2,
  Briefcase,
  TrendingUp,
  Target,
  FileCheck2,
} from "lucide-react";

export function ResumeExploreFeatures() {
  const exploreItems = [
    {
      icon: BrainCircuit,
      title: "AI-Powered Parsing",
      description: "Convert resume content into structured vector signals and standardized JSON contracts.",
    },
    {
      icon: Code2,
      title: "Skills & Technologies",
      description: "Explore technical and soft skills mapped directly to the RADIX 12-discipline taxonomy.",
    },
    {
      icon: Briefcase,
      title: "Experience Timeline",
      description: "Visualize career progression, tenure, and leadership trajectories across organizations.",
    },
    {
      icon: TrendingUp,
      title: "Career Benchmark",
      description: "Compare your qualifications against verified market standards and top company benchmarks.",
    },
    {
      icon: Target,
      title: "Job Match",
      description: "See how well your extracted profile matches open engineering job descriptions.",
    },
    {
      icon: FileCheck2,
      title: "Interview Preparation",
      description: "Get personalized question recommendations and domain study topics based on extracted gaps.",
    },
  ];

  return (
    <div className="rounded-2xl border border-[#E4E4E7] bg-white p-5 sm:p-6 shadow-xs space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#E4E4E7] pb-3">
        <div>
          <h3 className="text-sm sm:text-base font-bold text-[#141414] tracking-tight">
            What You Can Explore
          </h3>
          <p className="text-xs text-neutral-500 font-normal">
            Turn your resume into actionable intelligence across multiple dimensions.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 pt-1">
        {exploreItems.map((item, idx) => {
          const IconComponent = item.icon;
          return (
            <div
              key={idx}
              className="p-4 rounded-xl border border-neutral-200/90 bg-neutral-50/50 hover:bg-white hover:border-neutral-400 transition-all space-y-2 group"
            >
              <div className="w-8 h-8 rounded-lg bg-white border border-neutral-200 flex items-center justify-center text-[#141414] shadow-2xs group-hover:bg-neutral-100 transition-colors">
                <IconComponent className="h-4 w-4" />
              </div>
              <div>
                <h4 className="text-xs sm:text-sm font-bold text-[#141414] tracking-tight group-hover:text-black">
                  {item.title}
                </h4>
                <p className="text-[11px] text-neutral-500 leading-relaxed mt-1 font-normal">
                  {item.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

