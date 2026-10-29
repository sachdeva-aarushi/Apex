"use client";

import React from "react";
import { MATCHING_CONFIG } from "@/config/matching";
import { Check, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface CompactStepperProps {
  currentStage?: "idle" | "exact" | "semantic" | "completed";
  className?: string;
}

export function CompactStepper({ currentStage = "completed", className }: CompactStepperProps) {
  const stages = MATCHING_CONFIG.PIPELINE_STAGES;

  return (
    <div
      className={cn(
        "rounded-2xl border border-[#E4E4E7] bg-white p-4 sm:p-5 shadow-xs dark:border-neutral-800 dark:bg-neutral-900",
        className
      )}
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        {stages.map((stage, idx) => {
          const isLast = idx === stages.length - 1;

          return (
            <React.Fragment key={stage.id}>
              <div className="flex items-start gap-3 flex-1 min-w-0">
                <div className="w-7 h-7 rounded-full bg-neutral-100 text-[#141414] dark:bg-neutral-800 dark:text-white flex items-center justify-center shrink-0 font-bold text-xs border border-neutral-200 dark:border-neutral-700">
                  {stage.number}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-[#141414] dark:text-white tracking-tight">
                      {stage.title}
                    </span>
                    {stage.id === "semantic" && (
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300 border border-neutral-200 dark:border-neutral-700">
                        ≥ {MATCHING_CONFIG.SEMANTIC_SIMILARITY_THRESHOLD}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-0.5 leading-relaxed truncate">
                    {stage.description}
                  </p>
                </div>
              </div>

              {!isLast && (
                <div className="hidden md:flex items-center text-neutral-300 dark:text-neutral-700 px-1" aria-hidden="true">
                  <ArrowRight className="h-4 w-4" />
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}
