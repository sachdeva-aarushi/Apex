import React from "react";
import { Skill } from "@/types/apex";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2 } from "lucide-react";

interface MatchedSkillsListProps {
  skills: Skill[];
}

export function MatchedSkillsList({ skills }: MatchedSkillsListProps) {
  return (
    <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-4">
      <div className="flex items-center gap-2 text-emerald-400 font-semibold text-sm">
        <CheckCircle2 className="h-4 w-4" />
        <span>Verified Matching Skills ({skills.length})</span>
      </div>

      {skills.length === 0 ? (
        <p className="text-xs text-slate-500">No overlapping skills found for this profile.</p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {skills.map((skill, index) => (
            <Badge
              key={index}
              variant="success"
              className="py-1 px-3 text-xs flex items-center gap-1.5"
            >
              <span>{skill.name}</span>
              <span className="text-[10px] opacity-75">({skill.category})</span>
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
}
