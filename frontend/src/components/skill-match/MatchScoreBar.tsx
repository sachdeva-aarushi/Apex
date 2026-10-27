import React from "react";
import { Progress } from "@/components/ui/progress";
import { getScoreColor } from "@/lib/utils";
import { Sparkles } from "lucide-react";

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
  const colors = getScoreColor(score);

  return (
    <div className="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-sm space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <span className="text-[11px] uppercase font-bold tracking-wider text-slate-400 flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-amber-500" />
            Overall Two-Pass Semantic Match Index
          </span>
          <h2 className={`text-3xl font-black mt-1 ${colors.text}`}>
            {Math.round(score)}% Alignment
          </h2>
        </div>
        {totalSkillsCount !== undefined && matchedCount !== undefined && (
          <span className="text-xs font-semibold px-3 py-1.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200 self-start sm:self-auto">
            {matchedCount} of {totalSkillsCount} Skills Aligned
          </span>
        )}
      </div>

      <Progress
        value={score}
        className="h-3 bg-slate-100"
        indicatorClassName="bg-gradient-to-r from-amber-500 via-orange-500 to-indigo-600"
      />
    </div>
  );
}
