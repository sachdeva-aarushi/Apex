import React from "react";
import { Progress } from "@/components/ui/progress";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { Sparkles, CheckCircle2 } from "lucide-react";

interface MatchScoreBarProps {
  score: number;
  totalSkillsCount?: number;
  matchedCount?: number;
}

export function MatchScoreBar({
  score,
  totalSkillsCount,
  matchedCount,
}: MatchScoreBarProps) {
  const roundedScore = Math.round(score);
  const statusLabel =
    roundedScore >= 75
      ? "Strong Alignment"
      : roundedScore >= 50
      ? "Moderate Alignment"
      : "Developing Alignment";

  return (
    <SpotlightCard className="p-6 rounded-2xl bg-white border border-[#E4E4E7] shadow-xs space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div>
          <span className="text-[10px] uppercase font-bold tracking-wider text-neutral-400 flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-[#141414]" />
            Two-Pass Semantic Alignment Index
          </span>
          <div className="flex items-baseline gap-3 mt-1">
            <h2 className="text-3xl sm:text-4xl font-black text-[#141414] tracking-tight">
              {roundedScore}%
            </h2>
            <span className="text-xs font-bold uppercase tracking-wider text-neutral-700 bg-neutral-100 px-3 py-1 rounded-full border border-neutral-200">
              {statusLabel}
            </span>
          </div>
          <p className="text-xs text-neutral-500 mt-1 font-normal">
            Calculated across canonical tokens &amp; Sentence-Transformers dense vector representations
          </p>
        </div>

        {totalSkillsCount !== undefined && matchedCount !== undefined && (
          <div className="flex items-center gap-2 self-start sm:self-auto shrink-0 bg-neutral-50 px-3 py-1.5 rounded-full border border-neutral-200/90 text-xs font-semibold text-[#141414]">
            <CheckCircle2 className="h-3.5 w-3.5 text-neutral-800" />
            <span>{matchedCount} of {totalSkillsCount} Skills Aligned</span>
          </div>
        )}
      </div>

      <div className="space-y-1.5">
        <Progress
          value={roundedScore}
          className="h-2.5 bg-neutral-100 rounded-full"
          indicatorClassName="bg-[#141414] rounded-full transition-all duration-700"
        />
        <div className="flex justify-between text-[10px] font-medium text-neutral-400 px-0.5">
          <span>0% Baseline</span>
          <span>50% Minimum Bar</span>
          <span>100% Target Met</span>
        </div>
      </div>
    </SpotlightCard>
  );
}
