"use client";

import React, { useMemo } from "react";
import { Target, Layers, Compass, Clock, FileCheck2 } from "lucide-react";
import { JDExtraction } from "@/types/apex";
import { RecentAnalysisItem } from "./JDRecentAnalyses";

interface JDStatsBarProps {
  result: JDExtraction | null;
  recentAnalyses?: RecentAnalysisItem[];
}

export function JDStatsBar({ result, recentAnalyses = [] }: JDStatsBarProps) {
  // Compute purely dynamic statistics from live analysis state & history
  const stats = useMemo(() => {
    const list = recentAnalyses || [];
    const totalAnalyses = list.length;

    // Total skills in current active result, or across all history
    const activeSkillsCount = result?.skills?.length ?? 0;
    const historySkillsCount = list.reduce(
      (acc, item) => acc + (item.data?.skills?.length || 0),
      0
    );

    // Unique discipline categories in current active result, or across history
    const activeCategories = new Set(result?.skills?.map((s) => s.category) ?? []);
    const historyCategories = new Set(
      list.flatMap((item) => item.data?.skills?.map((s) => s.category) ?? [])
    );

    // Culture hints count
    const activeCultureCount = result?.culture_hints?.length ?? 0;
    const historyCultureCount = list.reduce(
      (acc, item) => acc + (item.data?.culture_hints?.length || 0),
      0
    );

    if (result) {
      return [
        {
          label: "Active Extracted Skills",
          value: `${activeSkillsCount}`,
          detail: "Competencies identified in this posting",
          icon: Target,
        },
        {
          label: "Discipline Categories",
          value: `${activeCategories.size}`,
          detail: "RADIX domain classifications",
          icon: Layers,
        },
        {
          label: "Culture DNA Signals",
          value: `${activeCultureCount}`,
          detail: "Vectorized workplace attributes",
          icon: Compass,
        },
        {
          label: "Required Experience",
          value:
            result.experience_years_required !== undefined
              ? `${result.experience_years_required}+ Yrs`
              : "Not Specified",
          detail: result.company_name ? `Calibrated for ${result.company_name}` : "Role prerequisite",
          icon: Clock,
        },
      ];
    }

    // Default view when no JD is currently open (computed from user's actual history)
    return [
      {
        label: "Cached Analyses",
        value: `${totalAnalyses}`,
        detail: totalAnalyses === 1 ? "1 posting scanned" : `${totalAnalyses} postings in history`,
        icon: FileCheck2,
      },
      {
        label: "Total Skills Extracted",
        value: `${historySkillsCount}`,
        detail: totalAnalyses > 0 ? `Across ${totalAnalyses} historical JDs` : "Upload a JD to begin",
        icon: Target,
      },
      {
        label: "Unique Disciplines",
        value: `${historyCategories.size}`,
        detail: totalAnalyses > 0 ? "Standardized categories" : "Awaiting document scan",
        icon: Layers,
      },
      {
        label: "Culture Signals Indexed",
        value: `${historyCultureCount}`,
        detail: totalAnalyses > 0 ? "Captured from parsed postings" : "Ready for extraction",
        icon: Compass,
      },
    ];
  }, [result, recentAnalyses]);

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
      {stats.map((stat, idx) => {
        const Icon = stat.icon;

        return (
          <div
            key={idx}
            className="group relative rounded-2xl border border-pink-300 hover:border-pink-400 bg-white p-4 sm:p-5 flex items-start gap-3.5 shadow-xs hover:shadow-md transition-all duration-200"
          >
            {/* Clean, minimalist Icon Container */}
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-neutral-100 border border-neutral-200/80 flex items-center justify-center text-neutral-800 shrink-0 group-hover:bg-neutral-900 group-hover:text-white transition-colors duration-200">
              <Icon className="h-5 w-5" />
            </div>

            <div className="min-w-0">
              <div className="text-xl sm:text-2xl font-black tracking-tight text-[#141414]">
                {stat.value}
              </div>
              <div className="text-[11px] sm:text-xs font-semibold text-neutral-800 truncate mt-0.5">
                {stat.label}
              </div>
              <div className="text-[10px] text-neutral-400 truncate mt-0.5 font-normal">
                {stat.detail}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
