import React from "react";
import { Skill } from "@/types/apex";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { CheckCircle2, ShieldCheck } from "lucide-react";

interface MatchedSkillsListProps {
  skills: Skill[];
}

export function MatchedSkillsList({ skills }: MatchedSkillsListProps) {
  return (
    <SpotlightCard className="p-6 rounded-2xl bg-white border border-[#E4E4E7] shadow-xs space-y-4">
      <div className="flex items-center justify-between border-b border-[#E4E4E7] pb-3">
        <div className="flex items-center gap-2 text-[#141414] font-bold text-sm">
          <CheckCircle2 className="h-4 w-4 text-[#141414]" />
          <span>Verified Matching Competencies</span>
        </div>
        <span className="text-xs font-bold text-[#141414] bg-neutral-100 px-2.5 py-0.5 rounded-full border border-neutral-200">
          {skills.length} Aligned
        </span>
      </div>

      <p className="text-xs text-neutral-500 font-normal leading-relaxed">
        Competencies confirmed through canonical taxonomy extraction and dense Sentence-Transformers embedding proximity.
      </p>

      {skills.length === 0 ? (
        <div className="p-6 rounded-xl bg-neutral-50 border border-neutral-200/80 text-center space-y-1">
          <p className="text-xs text-neutral-500 font-medium">No overlapping competencies detected for this profile.</p>
          <p className="text-[11px] text-neutral-400">Add technical skills in the Profile Builder to increase alignment.</p>
        </div>
      ) : (
        <div className="space-y-2 pt-1">
          {skills.map((skill, index) => (
            <div
              key={index}
              className="p-3 rounded-xl bg-neutral-50 border border-neutral-200/80 flex items-center justify-between gap-3 text-xs transition-all hover:bg-neutral-100/70"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-6 h-6 rounded-full bg-white border border-neutral-200 flex items-center justify-center text-[#141414] shrink-0 shadow-2xs">
                  <CheckCircle2 className="h-3.5 w-3.5 text-neutral-800" />
                </div>
                <div className="min-w-0">
                  <span className="font-bold text-[#141414] block truncate">{skill.name}</span>
                  <span className="text-[10px] uppercase font-semibold text-neutral-400 tracking-wider block">
                    {skill.category.replace(/_/g, " ")}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {skill.level !== undefined && (
                  <span className="px-2 py-0.5 rounded-full bg-white border border-neutral-200 text-[10px] font-bold text-[#141414]">
                    L{skill.level}
                  </span>
                )}
                <span className="px-2 py-0.5 rounded-full bg-neutral-200/80 text-neutral-800 text-[10px] font-semibold">
                  {skill.confidence ? `${Math.round(skill.confidence * 100)}% Match` : "Aligned"}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </SpotlightCard>
  );
}
