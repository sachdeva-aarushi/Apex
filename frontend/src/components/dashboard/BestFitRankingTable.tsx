import React from "react";
import Link from "next/link";
import { BestFitRanking } from "@/types/apex";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getScoreColor } from "@/lib/utils";
import { Trophy, TrendingUp, ArrowRight, ShieldCheck, Building2 } from "lucide-react";

interface BestFitRankingTableProps {
  rankings: BestFitRanking[];
}

export function BestFitRankingTable({ rankings }: BestFitRankingTableProps) {
  if (!rankings || rankings.length === 0) {
    return (
      <div className="p-8 text-center rounded-2xl bg-white border border-slate-200 text-slate-500 text-sm shadow-xs">
        No ranking data available. Complete your profile to generate best fit matches.
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm text-slate-700">
          <thead className="bg-slate-50/80 text-[11px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200">
            <tr>
              <th className="py-3.5 px-4 text-center">Rank</th>
              <th className="py-3.5 px-4">Enterprise Organization</th>
              <th className="py-3.5 px-4">Composite Fit</th>
              <th className="py-3.5 px-4">Skill Index</th>
              <th className="py-3.5 px-4">Culture Fit</th>
              <th className="py-3.5 px-4">Top Strengths</th>
              <th className="py-3.5 px-4">Primary Deficits</th>
              <th className="py-3.5 px-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs">
            {rankings.map((comp) => {
              const fitColors = getScoreColor(comp.overall_fit_score);

              return (
                <tr
                  key={comp.company_id}
                  className="hover:bg-slate-50/70 transition-colors group"
                >
                  <td className="py-4 px-4 font-bold text-center">
                    <div className="flex items-center justify-center">
                      {comp.rank === 1 ? (
                        <div className="w-7 h-7 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center shadow-xs">
                          <Trophy className="h-4 w-4" />
                        </div>
                      ) : (
                        <span className="text-slate-500 font-semibold w-6 text-center">
                          #{comp.rank}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 font-bold shrink-0">
                        {comp.company_name.charAt(0)}
                      </div>
                      <div>
                        <span className="font-semibold text-slate-900 text-sm block">
                          {comp.company_name}
                        </span>
                        <span className="text-[10px] text-slate-400">Target Benchmark</span>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border font-bold text-sm bg-white shadow-xs" style={{ borderColor: fitColors.border }}>
                      <span className={fitColors.text}>
                        {Math.round(comp.overall_fit_score)}%
                      </span>
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <div className="space-y-1">
                      <span className="font-semibold text-slate-800">
                        {Math.round(comp.skill_score)}%
                      </span>
                      <div className="w-16 bg-slate-100 h-1 rounded-full overflow-hidden">
                        <div
                          className="bg-indigo-600 h-full rounded-full"
                          style={{ width: `${Math.min(100, comp.skill_score)}%` }}
                        />
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <div className="space-y-1">
                      <span className="font-semibold text-slate-800">
                        {Math.round(comp.culture_score)}%
                      </span>
                      <div className="w-16 bg-slate-100 h-1 rounded-full overflow-hidden">
                        <div
                          className="bg-emerald-500 h-full rounded-full"
                          style={{ width: `${Math.min(100, comp.culture_score)}%` }}
                        />
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex flex-wrap gap-1 max-w-xs">
                      {comp.top_strengths.map((s, idx) => (
                        <Badge
                          key={idx}
                          variant="success"
                          className="text-[10.5px] py-0.5 px-2 font-normal"
                        >
                          {s}
                        </Badge>
                      ))}
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex flex-wrap gap-1 max-w-xs">
                      {comp.top_gaps.map((g, idx) => (
                        <Badge
                          key={idx}
                          variant="destructive"
                          className="text-[10.5px] py-0.5 px-2 font-normal"
                        >
                          {g}
                        </Badge>
                      ))}
                    </div>
                  </td>
                  <td className="py-4 px-4 text-right">
                    <Link href={`/talent-check`}>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 gap-1 text-xs"
                      >
                        <span>Inspect Bar</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Button>
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
