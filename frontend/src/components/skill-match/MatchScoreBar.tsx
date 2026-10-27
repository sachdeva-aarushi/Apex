import React from "react";
import { Progress } from "@/components/ui/progress";
import { getScoreColor } from "@/lib/utils";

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
    <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <span className="text-xs uppercase font-bold tracking-wider text-slate-400">
            Overall Skill Match Index
          </span>
          <h2 className={`text-3xl font-extrabold mt-0.5 ${colors.text}`}>
            {Math.round(score)}% Match
          </h2>
        </div>
        {totalSkillsCount !== undefined && matchedCount !== undefined && (
          <span className="text-xs font-semibold px-3 py-1 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
            {matchedCount} of {totalSkillsCount} Skills Verified
          </span>
        )}
      </div>

      <Progress value={score} className="h-3" />
    </div>
  );
}
