import React, { useState } from "react";
import { Skill } from "@/types/apex";
import { Badge } from "@/components/ui/badge";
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
    <div className="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-sm space-y-4">
      <div className="flex items-center gap-2 text-rose-700 font-bold text-sm">
        <AlertCircle className="h-4 w-4 text-rose-600" />
        <span>Identified Deficit Competencies ({skills.length})</span>
      </div>

      {skills.length === 0 ? (
        <p className="text-xs text-slate-500 italic">No missing skills detected! Ready for target role.</p>
      ) : (
        <div className="space-y-2.5">
          {skills.map((skill, index) => {
            const isExpanded = expandedSkill === skill.name;
            const topics = studyTopics[skill.name] || [
              `Fundamental architecture patterns of ${skill.name}`,
              `Production deployment and benchmarking with ${skill.name}`,
            ];

            return (
              <div
                key={index}
                className="rounded-2xl border border-slate-200 bg-slate-50/50 overflow-hidden transition-all duration-200"
              >
                <div
                  onClick={() => toggleExpand(skill.name)}
                  className="flex items-center justify-between p-3.5 cursor-pointer hover:bg-slate-100/60 transition-colors"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="px-2.5 py-0.5 rounded-md bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold">
                      {skill.name}
                    </span>
                    <span className="text-xs text-slate-500 font-medium">Category: {skill.category}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-indigo-600 text-xs font-semibold">
                    <span>Study Roadmap</span>
                    {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                  </div>
                </div>

                {isExpanded && (
                  <div className="px-5 pb-4 pt-2 border-t border-slate-200 bg-white space-y-2.5 animate-fadeIn">
                    <span className="text-xs font-bold text-indigo-700 flex items-center gap-1.5">
                      <BookOpen className="h-4 w-4 text-indigo-600" /> Curated Learning Curriculum:
                    </span>
                    <ul className="list-disc list-inside text-xs text-slate-600 space-y-1.5 pl-1">
                      {topics.map((topic, tIdx) => (
                        <li key={tIdx} className="leading-relaxed">{topic}</li>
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
