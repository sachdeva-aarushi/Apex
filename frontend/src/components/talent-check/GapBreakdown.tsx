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
      <div className="p-8 text-center rounded-2xl bg-neutral-50 border border-[#E4E4E7] text-[#141414] text-sm font-semibold shadow-xs flex items-center justify-center gap-2">
        <CheckCircle2 className="h-5 w-5 text-neutral-800" />
        <span>Outstanding! No technical competency deficits detected against this organization benchmark.</span>
      </div>
    );
  }

  return (
    <div className="space-y-3.5">
      <div className="flex items-center gap-2 text-[#141414] text-sm font-bold">
        <AlertTriangle className="h-4 w-4 text-neutral-500" />
        <span>Identified Competency Gaps ({gaps.length})</span>
      </div>

      <div className="overflow-hidden rounded-2xl border border-[#E4E4E7] bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-[#141414]">
            <thead className="bg-[#F4F4F5] text-[10px] font-semibold text-neutral-500 uppercase tracking-wider border-b border-[#E4E4E7]">
              <tr>
                <th className="py-3 px-4 font-semibold">Competency Category</th>
                <th className="py-3 px-4 font-semibold">Your Rating</th>
                <th className="py-3 px-4 font-semibold">Target Benchmark</th>
                <th className="py-3 px-4 font-semibold">Deficit</th>
                <th className="py-3 px-4 font-semibold">Curated Remediation Topics</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E4E7] text-xs">
              {gaps.map((item, index) => (
                <tr key={index} className="hover:bg-neutral-50/80 transition-colors">
                  <td className="py-3.5 px-4 font-bold text-[#141414] capitalize">
                    {item.category.replace("_", " ")}
                  </td>
                  <td className="py-3.5 px-4 text-neutral-600 font-semibold">{item.current_level}/10</td>
                  <td className="py-3.5 px-4 text-[#141414] font-bold">{item.required_level}/10</td>
                  <td className="py-3.5 px-4">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-neutral-100 text-[#141414] border border-neutral-300 font-bold">
                      -{item.gap_delta} pts
                    </span>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex flex-wrap gap-1.5 items-center">
                      <BookOpen className="h-3.5 w-3.5 text-neutral-400 shrink-0" />
                      {item.study_topics.map((topic, tIdx) => (
                        <Badge
                          key={tIdx}
                          variant="secondary"
                          className="bg-neutral-100 text-neutral-800 text-[11px] font-medium border-neutral-200"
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
