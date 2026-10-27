import React from "react";
import { SkillGapItem } from "@/types/apex";
import { Badge } from "@/components/ui/badge";
import { BookOpen, AlertTriangle, CheckCircle2 } from "lucide-react";

interface GapBreakdownProps {
  gaps: SkillGapItem[];
}

export function GapBreakdown({ gaps }: GapBreakdownProps) {
  if (!gaps || gaps.length === 0) {
    return (
      <div className="p-8 text-center rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-semibold shadow-xs flex items-center justify-center gap-2">
        <CheckCircle2 className="h-5 w-5 text-emerald-600" />
        <span>Outstanding! No technical competency deficits detected against this organization benchmark.</span>
      </div>
    );
  }

  return (
    <div className="space-y-3.5">
      <div className="flex items-center gap-2 text-rose-700 text-sm font-bold">
        <AlertTriangle className="h-4 w-4 text-rose-600" />
        <span>Identified Competency Gaps ({gaps.length})</span>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-700">
            <thead className="bg-slate-50 text-[11px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Competency Category</th>
                <th className="py-3 px-4">Your Rating</th>
                <th className="py-3 px-4">Target Benchmark</th>
                <th className="py-3 px-4">Deficit</th>
                <th className="py-3 px-4">Curated Remediation Topics</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {gaps.map((item, index) => (
                <tr key={index} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-3.5 px-4 font-bold text-slate-900 capitalize">
                    {item.category.replace("_", " ")}
                  </td>
                  <td className="py-3.5 px-4 text-slate-600 font-semibold">{item.current_level}/10</td>
                  <td className="py-3.5 px-4 text-slate-900 font-bold">{item.required_level}/10</td>
                  <td className="py-3.5 px-4">
                    <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-rose-50 text-rose-700 border border-rose-200 font-bold">
                      -{item.gap_delta} pts
                    </span>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex flex-wrap gap-1.5 items-center">
                      <BookOpen className="h-3.5 w-3.5 text-indigo-600 shrink-0" />
                      {item.study_topics.map((topic, tIdx) => (
                        <Badge
                          key={tIdx}
                          variant="secondary"
                          className="bg-slate-100 text-slate-700 text-[11px] font-normal border-slate-200"
                        >
                          {topic}
                        </Badge>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
