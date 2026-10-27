import React from "react";
import { BestFitRanking } from "@/types/apex";
import { Badge } from "@/components/ui/badge";
import { getScoreColor } from "@/lib/utils";
import { Trophy, TrendingUp } from "lucide-react";

interface BestFitRankingTableProps {
  rankings: BestFitRanking[];
}

export function BestFitRankingTable({ rankings }: BestFitRankingTableProps) {
  if (!rankings || rankings.length === 0) {
    return (
      <div className="p-8 text-center text-slate-500 text-sm">
        No ranking data available. Complete your profile to generate best fit matches.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900/60 shadow-xl">
      <table className="w-full text-left text-sm text-slate-200">
        <thead className="bg-slate-900/90 text-xs text-slate-400 uppercase tracking-wider border-b border-slate-800">
          <tr>
            <th className="py-3.5 px-4">Rank</th>
            <th className="py-3.5 px-4">Organization</th>
            <th className="py-3.5 px-4">Overall Fit</th>
            <th className="py-3.5 px-4">Skill Score</th>
            <th className="py-3.5 px-4">Culture Score</th>
            <th className="py-3.5 px-4">Primary Strengths</th>
            <th className="py-3.5 px-4">Top Focus Gaps</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-800 text-xs">
          {rankings.map((comp) => {
            const fitColors = getScoreColor(comp.overall_fit_score);

            return (
              <tr key={comp.company_id} className="hover:bg-slate-800/40 transition-colors">
                <td className="py-4 px-4 font-bold">
                  <div className="flex items-center gap-1.5">
                    {comp.rank === 1 ? (
                      <Trophy className="h-4 w-4 text-amber-400" />
                    ) : (
                      <span className="text-slate-500 w-4 text-center">#{comp.rank}</span>
                    )}
                  </div>
                </td>
                <td className="py-4 px-4 font-semibold text-slate-100 text-sm">
                  {comp.company_name}
                </td>
                <td className="py-4 px-4">
                  <span className={`font-extrabold text-sm ${fitColors.text}`}>
                    {Math.round(comp.overall_fit_score)}%
                  </span>
                </td>
                <td className="py-4 px-4 font-medium text-slate-300">
                  {Math.round(comp.skill_score)}%
                </td>
                <td className="py-4 px-4 font-medium text-slate-300">
                  {Math.round(comp.culture_score)}%
                </td>
                <td className="py-4 px-4">
                  <div className="flex flex-wrap gap-1">
                    {comp.top_strengths.map((s, idx) => (
                      <Badge
                        key={idx}
                        variant="success"
                        className="text-[10px] py-0 px-2 font-normal"
                      >
                        {s}
                      </Badge>
                    ))}
                  </div>
                </td>
                <td className="py-4 px-4">
                  <div className="flex flex-wrap gap-1">
                    {comp.top_gaps.map((g, idx) => (
                      <Badge
                        key={idx}
                        variant="destructive"
                        className="text-[10px] py-0 px-2 font-normal"
                      >
                        {g}
                      </Badge>
                    ))}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
