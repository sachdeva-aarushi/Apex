import React from "react";
import { Skill } from "@/types/apex";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

interface ResumeSkillListProps {
  skills: Skill[];
}

export function ResumeSkillList({ skills }: ResumeSkillListProps) {
  if (!skills || skills.length === 0) {
    return <div className="text-slate-500 text-sm py-4">No skills parsed yet.</div>;
  }

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold text-white">Parsed Skills & Confidence</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {skills.map((skill, index) => {
          const confidencePct = Math.round((skill.confidence || 0.8) * 100);

          return (
            <div
              key={`${skill.name}-${index}`}
              className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-200">{skill.name}</span>
                <Badge variant="secondary" className="text-[10px] uppercase font-bold py-0.5">
                  {skill.category}
                </Badge>
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span>Confidence</span>
                  <span>{confidencePct}%</span>
                </div>
                <Progress value={confidencePct} className="h-1.5" />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
