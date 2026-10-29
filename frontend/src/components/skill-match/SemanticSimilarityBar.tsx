"use client";

import React from "react";
import { MATCHING_CONFIG } from "@/config/matching";
import { Skill } from "@/types/apex";
import { cn } from "@/lib/utils";

interface SemanticSimilarityBarProps {
  matchedSkills: Skill[];
  threshold?: number;
  className?: string;
}

export function SemanticSimilarityBar({
  matchedSkills,
  threshold = MATCHING_CONFIG.SEMANTIC_SIMILARITY_THRESHOLD,
  className,
}: SemanticSimilarityBarProps) {
  // Extract skills that have a confidence or similarity score
  const semanticSkills = matchedSkills.filter((s) => typeof s.confidence === "number");
  const thresholdPercent = Math.round(threshold * 100);

  return (
    <div
      className={cn(
        "rounded-2xl border border-[#E4E4E7] bg-white p-5 shadow-xs space-y-4 dark:border-neutral-800 dark:bg-neutral-900",
        className
      )}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 dark:text-neutral-500">
            Vector Similarity Calibration
          </span>
          <h4 className="text-sm font-bold text-[#141414] dark:text-white tracking-tight">
            Dense Embedding Alignment Spectrum
          </h4>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-neutral-100 text-neutral-800 font-semibold border border-neutral-200 dark:bg-neutral-800 dark:text-neutral-200 dark:border-neutral-700">
            Cutoff: {threshold.toFixed(2)}
          </span>
        </div>
      </div>

      {/* Threshold Visual Track */}
      <div className="space-y-2 pt-1">
        <div className="relative h-6 w-full rounded-full bg-neutral-100 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 overflow-hidden">
          {/* Sub-threshold zone */}
          <div
            className="absolute inset-y-0 left-0 bg-neutral-200/50 dark:bg-neutral-800/80"
            style={{ width: `${thresholdPercent}%` }}
          />

          {/* Qualified alignment zone */}
          <div
            className="absolute inset-y-0 right-0 bg-emerald-500/15 dark:bg-emerald-500/20"
            style={{ left: `${thresholdPercent}%` }}
          />

          {/* Threshold Marker Line */}
          <div
            className="absolute inset-y-0 w-0.5 bg-[#141414] dark:bg-white z-10 shadow-sm"
            style={{ left: `${thresholdPercent}%` }}
          />
        </div>

        {/* Axis Labels */}
        <div className="relative text-[10px] text-neutral-400 font-semibold flex justify-between px-1">
          <span>0.00 (Orthogonal)</span>
          <span
            className="absolute -translate-x-1/2 text-neutral-800 dark:text-neutral-200 font-bold"
            style={{ left: `${thresholdPercent}%` }}
          >
            ▲ Threshold ({threshold.toFixed(2)})
          </span>
          <span>1.00 (Identical)</span>
        </div>
      </div>

      {/* Semantic Matches List */}
      {semanticSkills.length > 0 ? (
        <div className="space-y-2 pt-2 border-t border-neutral-100 dark:border-neutral-800">
          <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 block">
            Evaluated Concept Alignments
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {semanticSkills.map((skill, i) => {
              const score = skill.confidence || 0.72;
              const pct = Math.round(score * 100);
              const isAbove = score >= threshold;

              return (
                <div
                  key={i}
                  className="flex items-center justify-between p-2.5 rounded-xl border border-neutral-200/80 bg-neutral-50/70 dark:border-neutral-800 dark:bg-neutral-800/50 text-xs"
                >
                  <span className="font-semibold text-neutral-900 dark:text-neutral-100 truncate pr-2">
                    {skill.name}
                  </span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span
                      className={cn(
                        "px-2 py-0.5 rounded-md font-mono text-[10px] font-bold",
                        isAbove
                          ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                          : "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
                      )}
                    >
                      {score.toFixed(2)} ({pct}%)
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <p className="text-xs text-neutral-500 pt-1">
          Exact lexical matches bypass vector projection. Run alignment to evaluate semantic synonyms.
        </p>
      )}
    </div>
  );
}

