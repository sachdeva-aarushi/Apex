import React from "react";
import { Skill } from "@/types/apex";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Layers } from "lucide-react";

interface ResumeSkillListProps {
  skills: Skill[];
}

export function ResumeSkillList({ skills }: ResumeSkillListProps) {
  if (!skills || skills.length === 0) {
    return (
      <div className="text-slate-500 text-sm py-8 text-center bg-white rounded-2xl border border-slate-200">
        No skills parsed yet.
      </div>
    );
  }

  return (
    <div className="space-y-3.5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Layers className="h-4 w-4 text-blue-600" />
          <h3 className="text-sm font-bold text-slate-900">Parsed Skills & Model Confidence</h3>
        </div>
        <span className="text-xs text-slate-500">{skills.length} skills detected</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {skills.map((skill, index) => {
          const confidencePct = Math.round((skill.confidence || 0.8) * 100);

          return (
            <div
              key={`${skill.name}-${index}`}
              className="p-3.5 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-2.5 hover:border-blue-200 transition-colors"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-slate-900">{skill.name}</span>
                <Badge variant="secondary" className="text-[10px] uppercase font-bold py-0.5 bg-slate-100 text-slate-600">
                  {skill.category}
                </Badge>
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span>Confidence Level</span>
                  <span className="font-bold text-slate-700">{confidencePct}%</span>
                </div>
                <Progress
                  value={confidencePct}
                  className="h-1.5 bg-slate-100"
                  indicatorClassName="bg-gradient-to-r from-blue-500 to-indigo-600"
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
