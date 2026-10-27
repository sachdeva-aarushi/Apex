import React, { useState } from "react";
import { Skill } from "@/types/apex";
import { Badge } from "@/components/ui/badge";
import { AlertCircle, ChevronDown, ChevronUp, BookOpen } from "lucide-react";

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
    <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-4">
      <div className="flex items-center gap-2 text-rose-400 font-semibold text-sm">
        <AlertCircle className="h-4 w-4" />
        <span>Missing or Deficit Skills ({skills.length})</span>
      </div>

      {skills.length === 0 ? (
        <p className="text-xs text-slate-500">No missing skills detected! Ready for target role.</p>
      ) : (
        <div className="space-y-2">
          {skills.map((skill, index) => {
            const isExpanded = expandedSkill === skill.name;
            const topics = studyTopics[skill.name] || [
              `Fundamental principles of ${skill.name}`,
              `Hands-on production projects with ${skill.name}`,
            ];

            return (
              <div
                key={index}
                className="rounded-xl border border-slate-800 bg-slate-900/80 overflow-hidden"
              >
                <div
                  onClick={() => toggleExpand(skill.name)}
                  className="flex items-center justify-between p-3 cursor-pointer hover:bg-slate-800/40 transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <Badge variant="destructive" className="py-0.5 px-2 text-xs">
                      {skill.name}
                    </Badge>
                    <span className="text-xs text-slate-400">Category: {skill.category}</span>
                  </div>
                  <div className="flex items-center gap-1 text-slate-500 text-xs">
                    <span>Study Plan</span>
                    {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                  </div>
                </div>

                {isExpanded && (
                  <div className="px-4 pb-3 pt-1 border-t border-slate-800/60 bg-slate-950/40 space-y-2">
                    <span className="text-[11px] font-semibold text-indigo-400 flex items-center gap-1.5">
                      <BookOpen className="h-3.5 w-3.5" /> Curated Learning Roadmap:
                    </span>
                    <ul className="list-disc list-inside text-xs text-slate-300 space-y-1">
                      {topics.map((topic, tIdx) => (
                        <li key={tIdx}>{topic}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
