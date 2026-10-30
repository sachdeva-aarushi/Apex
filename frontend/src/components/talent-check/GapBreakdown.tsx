"use client";

import React from "react";
import Link from "next/link";
import { SkillGapItem } from "@/types/apex";
import { Badge } from "@/components/ui/badge";
import { BookOpen, AlertTriangle, CheckCircle2, ArrowRight, Sparkles } from "lucide-react";

interface GapBreakdownProps {
  gaps: SkillGapItem[];
}

export function GapBreakdown({ gaps }: GapBreakdownProps) {
  if (!gaps || gaps.length === 0) {
    return (
      <div className="p-8 text-center rounded-2xl bg-emerald-50/70 border border-emerald-200 text-[#141414] text-sm font-semibold shadow-xs flex items-center justify-center gap-2">
        <CheckCircle2 className="h-5 w-5 text-emerald-600" />
        <span className="text-emerald-900 font-bold">
          Outstanding! No technical competency deficits detected against this organization benchmark.
        </span>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-[#141414] text-base font-bold">
          <AlertTriangle className="h-4 w-4 text-amber-500" />
          <span>Identified Competency Gaps ({gaps.length})</span>
        </div>

        <Link
          href="/chat"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-700 hover:text-neutral-900 transition-colors"
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>Ask Pathly to generate a roadmap for these gaps</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="overflow-hidden rounded-2xl border border-[#E4E4E7] bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-[#141414]">
            <thead className="bg-[#F8F8FA] text-[10px] font-bold text-neutral-500 uppercase tracking-wider border-b border-[#E4E4E7]">
              <tr>
                <th className="py-3 px-4 font-bold">Competency Category</th>
                <th className="py-3 px-4 font-bold">Your Rating</th>
                <th className="py-3 px-4 font-bold">Target Benchmark</th>
                <th className="py-3 px-4 font-bold">Deficit Severity</th>
                <th className="py-3 px-4 font-bold">Curated Remediation Topics</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E4E7] text-xs">
              {gaps.map((item, index) => {
                const delta = item.gap_delta || (item.required_level - item.current_level);
                const isHighSeverity = delta >= 2.5;
                const isMedSeverity = delta >= 1.5;

                const severityBadge = isHighSeverity
                  ? "bg-rose-50 text-rose-700 border-rose-200 font-bold"
                  : isMedSeverity
                  ? "bg-amber-50 text-amber-800 border-amber-200 font-semibold"
                  : "bg-blue-50 text-blue-700 border-blue-200 font-medium";

                return (
                  <tr key={index} className="hover:bg-neutral-50/70 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-[#141414] capitalize">
                      {item.category.replace("_", " ")}
                    </td>
                    <td className="py-3.5 px-4 text-neutral-600 font-semibold">
                      <span className="font-bold text-[#141414]">{item.current_level}</span> / 10
                    </td>
                    <td className="py-3.5 px-4 font-bold text-[#141414]">
                      {item.required_level} / 10
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] border shadow-2xs ${severityBadge}`}
                      >
                        -{delta} pts {isHighSeverity && "• Critical"}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex flex-wrap gap-1.5 items-center">
                        <BookOpen className="h-3.5 w-3.5 text-neutral-400 shrink-0" />
                        {item.study_topics && item.study_topics.length > 0 ? (
                          item.study_topics.map((topic, tIdx) => (
                            <Badge
                              key={tIdx}
                              variant="secondary"
                              className="bg-neutral-100 hover:bg-neutral-200 text-neutral-800 text-[11px] font-medium border-neutral-200 transition-colors"
                            >
                              {topic}
                            </Badge>
                          ))
                        ) : (
                          <span className="text-neutral-400 text-xs italic">Review standard syllabus</span>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
