import React from "react";
import { SkillGapItem } from "@/types/apex";
import { Badge } from "@/components/ui/badge";
import { BookOpen, AlertTriangle } from "lucide-react";

interface GapBreakdownProps {
  gaps: SkillGapItem[];
}

export function GapBreakdown({ gaps }: GapBreakdownProps) {
  if (!gaps || gaps.length === 0) {
    return (
      <div className="p-8 text-center rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm font-medium">
        🎉 Outstanding! No technical skill deficits detected against this company benchmark.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-rose-400 text-sm font-semibold">
        <AlertTriangle className="h-4 w-4" />
        <span>Identified Competency Gaps ({gaps.length})</span>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900/60">
        <table className="w-full text-left text-sm text-slate-200">
          <thead className="bg-slate-900/90 text-xs text-slate-400 uppercase tracking-wider border-b border-slate-800">
            <tr>
              <th className="py-3 px-4">Competency Category</th>
              <th className="py-3 px-4">Your Level</th>
              <th className="py-3 px-4">Benchmark</th>
              <th className="py-3 px-4">Gap</th>
              <th className="py-3 px-4">Recommended Study Topics</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800 text-xs">
            {gaps.map((item, index) => (
              <tr key={index} className="hover:bg-slate-800/40 transition-colors">
                <td className="py-3.5 px-4 font-semibold text-slate-100">{item.category}</td>
                <td className="py-3.5 px-4 text-slate-300">{item.current_level}/10</td>
                <td className="py-3.5 px-4 text-slate-300 font-semibold">{item.required_level}/10</td>
                <td className="py-3.5 px-4 font-bold text-rose-400">-{item.gap_delta} pts</td>
                <td className="py-3.5 px-4">
                  <div className="flex flex-wrap gap-1.5 items-center">
                    <BookOpen className="h-3.5 w-3.5 text-indigo-400 shrink-0" />
                    {item.study_topics.map((topic, tIdx) => (
                      <Badge
                        key={tIdx}
                        variant="secondary"
                        className="bg-slate-800 text-slate-300 text-[11px] font-normal"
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
  );
}
