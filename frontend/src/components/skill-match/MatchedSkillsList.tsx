import React from "react";
import { Skill } from "@/types/apex";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2 } from "lucide-react";

interface MatchedSkillsListProps {
  skills: Skill[];
}

export function MatchedSkillsList({ skills }: MatchedSkillsListProps) {
  return (
    <div className="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-sm space-y-4">
      <div className="flex items-center gap-2 text-emerald-700 font-bold text-sm">
        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
        <span>Verified Matching Skills ({skills.length})</span>
      </div>

      {skills.length === 0 ? (
        <p className="text-xs text-slate-500 italic">No overlapping skills found for this profile.</p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {skills.map((skill, index) => (
            <div
              key={index}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-emerald-50 border border-emerald-200/80 text-emerald-800 text-xs font-medium shadow-xs"
            >
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
              <span>{skill.name}</span>
              <span className="text-[10px] text-emerald-600 font-normal">({skill.category})</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
