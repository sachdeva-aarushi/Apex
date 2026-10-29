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
      <div className="p-8 text-center rounded-2xl bg-white border border-[#E4E4E7] text-neutral-500 text-xs shadow-xs">
        No ranking data available. Complete your profile to generate best fit matches.
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-[#E4E4E7] bg-white shadow-xs">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs text-neutral-700">
          <thead className="bg-[#F8F8F8] text-[10px] font-bold text-neutral-500 uppercase tracking-wider border-b border-[#E4E4E7]">
            <tr>
              <th className="py-3 px-4 text-center w-14">Rank</th>
              <th className="py-3 px-4">Enterprise Organization</th>
              <th className="py-3 px-4">Composite Fit</th>
              <th className="py-3 px-4">Skill Index</th>
              <th className="py-3 px-4">Culture Fit</th>
              <th className="py-3 px-4">Top Strengths</th>
              <th className="py-3 px-4">Primary Deficits</th>
              <th className="py-3 px-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E4E4E7] text-xs">
            {rankings.map((comp) => {
              const isTop = comp.rank === 1;

              return (
                <tr
                  key={comp.company_id}
                  className="hover:bg-neutral-50/70 transition-colors group"
                >
                  <td className="py-3.5 px-4 font-bold text-center">
                    <div className="flex items-center justify-center">
                      {isTop ? (
                        <div className="w-6 h-6 rounded-full bg-[#141414] text-white flex items-center justify-center text-[11px] font-bold shadow-2xs">
                          1
                        </div>
                      ) : (
                        <span className="text-neutral-500 font-medium w-6 text-center text-xs">
                          #{comp.rank}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-neutral-100 border border-neutral-200/80 flex items-center justify-center text-[#141414] font-bold text-xs shrink-0">
                        {comp.company_name.charAt(0)}
                      </div>
                      <div>
                        <span className="font-semibold text-[#141414] text-xs block">
                          {comp.company_name}
                        </span>
                        <span className="text-[10px] text-neutral-400">Target Benchmark</span>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border border-neutral-300 font-bold text-xs bg-neutral-50 text-neutral-900 shadow-2xs">
                      <span>{Math.round(comp.overall_fit_score)}%</span>
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="space-y-1">
                      <span className="font-semibold text-neutral-900 text-xs">
                        {Math.round(comp.skill_score)}%
                      </span>
                      <div className="w-16 bg-neutral-100 h-1.5 rounded-full overflow-hidden">
                        <div
                          className="bg-[#141414] h-full rounded-full transition-all"
                          style={{ width: `${Math.min(100, comp.skill_score)}%` }}
                        />
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="space-y-1">
                      <span className="font-semibold text-neutral-800 text-xs">
                        {Math.round(comp.culture_score)}%
                      </span>
                      <div className="w-16 bg-neutral-100 h-1.5 rounded-full overflow-hidden">
                        <div
                          className="bg-neutral-500 h-full rounded-full transition-all"
                          style={{ width: `${Math.min(100, comp.culture_score)}%` }}
                        />
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex flex-wrap gap-1 max-w-xs">
                      {(comp.top_strengths || []).map((s, idx) => (
                        <span
                          key={idx}
                          className="inline-flex items-center gap-1 text-[10.5px] py-0.5 px-2.5 rounded-full bg-neutral-100 text-neutral-900 border border-neutral-200/80 font-medium"
                        >
                          <span className="font-bold text-neutral-900">+</span>
                          <span>{s}</span>
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex flex-wrap gap-1 max-w-xs">
                      {(comp.top_gaps || []).map((g, idx) => (
                        <span
                          key={idx}
                          className="inline-flex items-center gap-1 text-[10.5px] py-0.5 px-2.5 rounded-full bg-neutral-50 text-neutral-700 border border-neutral-200 font-normal"
                        >
                          <span className="text-neutral-500">Δ</span>
                          <span>{g}</span>
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <Link href={`/talent-check`}>
                      <button
                        type="button"
                        className="text-neutral-700 hover:text-black hover:bg-neutral-100 px-3 py-1 rounded-full text-xs font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer"
                      >
                        <span>Inspect Bar</span>
                        <ArrowRight className="h-3 w-3" />
                      </button>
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
