"use client";

import React, { useMemo } from "react";
import { FileCheck, Target, Layers, Clock, Award, GraduationCap } from "lucide-react";
import { ResumeExtraction } from "@/types/apex";
import { RecentResumeItem } from "./ResumeRecentList";

interface ResumeStatsProps {
  result?: ResumeExtraction | null;
  recentAnalyses?: RecentResumeItem[];
}

export function ResumeStats({ result, recentAnalyses = [] }: ResumeStatsProps) {
  const stats = useMemo(() => {
    const list = recentAnalyses || [];
    const totalAnalyses = list.length;

    const activeSkillsCount = result?.skills?.length ?? 0;
    const historySkillsCount = list.reduce(
      (acc, item) => acc + (item.data?.skills?.length || 0),
      0
    );

    const activeCategories = new Set(result?.skills?.map((s) => s.category) ?? []);
    const historyCategories = new Set(
      list.flatMap((item) => item.data?.skills?.map((s) => s.category) ?? [])
    );

    const experienceYears = result?.experience_years ?? 0;
    const educationCount = result?.education?.length ?? 0;

    if (result) {
      return [
        {
          label: "Parsed Skills",
          value: `${activeSkillsCount}`,
          detail: "Identified competency entities",
          icon: Target,
        },
        {
          label: "Domain Categories",
          value: `${activeCategories.size}`,
          detail: "Classified engineering pillars",
          icon: Layers,
        },
        {
          label: "Industry Experience",
          value: `${experienceYears} Yrs`,
          detail: "Chronology-verified tenure",
          icon: Award,
        },
        {
          label: "Education Credentials",
          value: `${educationCount} Verified`,
          detail: "Academic qualification degrees",
          icon: GraduationCap,
        },
      ];
    }

    return [
      {
        label: "Resumes Analyzed",
        value: `${totalAnalyses}`,
        detail: totalAnalyses === 1 ? "1 profile stored" : `${totalAnalyses} profiles in history`,
        icon: FileCheck,
      },
      {
        label: "Indexed Profile Skills",
        value: `${historySkillsCount}`,
        detail: totalAnalyses > 0 ? `Across ${totalAnalyses} resumes` : "Upload a resume to begin",
        icon: Target,
      },
      {
        label: "Skill Categories",
        value: `${historyCategories.size > 0 ? historyCategories.size : "12"}`,
        detail: totalAnalyses > 0 ? "Standardized disciplines" : "RADIX standard taxonomy",
        icon: Layers,
      },
      {
        label: "Processing Latency",
        value: "< 4s",
        detail: "Real-time zero-shot extraction",
        icon: Clock,
      },
    ];
  }, [result, recentAnalyses]);

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
      {stats.map((stat, idx) => {
        const IconComponent = stat.icon;

        return (
          <div
            key={idx}
            className="group relative rounded-2xl border border-pink-300 hover:border-pink-400 bg-white p-4 sm:p-5 flex items-start gap-3.5 shadow-xs hover:shadow-md transition-all duration-200"
          >
            {/* Clean, minimalist Icon Container */}
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-neutral-100 border border-neutral-200/80 flex items-center justify-center text-neutral-800 shrink-0 group-hover:bg-neutral-900 group-hover:text-white transition-colors duration-200">
              <IconComponent className="h-5 w-5" />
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
