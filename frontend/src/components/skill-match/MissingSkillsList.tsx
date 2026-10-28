import React, { useState } from "react";
import { Skill } from "@/types/apex";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { AlertCircle, ChevronDown, ChevronUp, BookOpen, Sparkles } from "lucide-react";

interface MissingSkillsListProps {
  skills: Skill[];
  studyTopics: Record<string, string[]>;
}

export function MissingSkillsList({
  skills,
  studyTopics,
}: MissingSkillsListProps) {
  const [expandedSkill, setExpandedSkill] = useState<string | null>(null);

  const toggleExpand = (skillName: string) => {
    setExpandedSkill((prev) => (prev === skillName ? null : skillName));
  };

  return (
    <SpotlightCard className="p-6 rounded-2xl bg-white border border-[#E4E4E7] shadow-xs space-y-4">
      <div className="flex items-center justify-between border-b border-[#E4E4E7] pb-3">
        <div className="flex items-center gap-2 text-[#141414] font-bold text-sm">
          <AlertCircle className="h-4 w-4 text-neutral-700" />
          <span>Identified Deficit Competencies</span>
        </div>
        <span className="text-xs font-bold text-neutral-700 bg-neutral-100 px-2.5 py-0.5 rounded-full border border-neutral-200">
          {skills.length} Gaps
        </span>
      </div>

      <p className="text-xs text-neutral-500 font-normal leading-relaxed">
        Required benchmark competencies not yet evidenced in your profile. Expand any item for targeted study modules.
      </p>

      {skills.length === 0 ? (
        <div className="p-6 rounded-xl bg-neutral-50 border border-neutral-200/80 text-center space-y-1">
          <p className="text-xs text-neutral-700 font-bold">Zero skill deficits detected!</p>
          <p className="text-[11px] text-neutral-400">Your profile demonstrates comprehensive coverage of all target requirements.</p>
        </div>
      ) : (
        <div className="space-y-2.5 pt-1">
          {skills.map((skill, index) => {
            const isExpanded = expandedSkill === skill.name;
            const topics = studyTopics[skill.name] || [
              `Fundamental architecture patterns of ${skill.name}`,
              `Production deployment and benchmarking with ${skill.name}`,
              `Hands-on project implementation demonstrating ${skill.name}`,
            ];

            return (
              <div
                key={index}
                className="rounded-xl border border-neutral-200/90 bg-neutral-50/50 overflow-hidden transition-all duration-200"
              >
                <div
                  onClick={() => toggleExpand(skill.name)}
                  className="flex items-center justify-between p-3.5 cursor-pointer hover:bg-neutral-100/70 transition-colors"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="px-2.5 py-0.5 rounded-full bg-white text-[#141414] border border-neutral-300 text-xs font-bold shadow-2xs">
                      {skill.name}
                    </span>
                    <span className="text-xs text-neutral-500 font-medium truncate">
                      {skill.category.replace(/_/g, " ")}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-neutral-700 hover:text-black text-xs font-semibold shrink-0">
                    <span className="hidden sm:inline">Remediation Roadmap</span>
                    {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                  </div>
                </div>

                {isExpanded && (
                  <div className="px-5 pb-4 pt-3 border-t border-neutral-200 bg-white space-y-2.5 animate-fadeIn">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-[#141414]">
                      <BookOpen className="h-3.5 w-3.5 text-neutral-600" />
                      <span>Curated Learning Curriculum for {skill.name}:</span>
                    </div>
                    <ul className="space-y-1.5 pl-1 text-xs text-neutral-600">
                      {topics.map((topic, tIdx) => (
                        <li key={tIdx} className="flex items-start gap-2 leading-relaxed">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#141414] mt-1.5 shrink-0" />
                          <span>{topic}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </SpotlightCard>
  );
}
