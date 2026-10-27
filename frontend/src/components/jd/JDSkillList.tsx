import React from "react";
import { Skill } from "@/types/apex";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface JDSkillListProps {
  skills: Skill[];
}

export function JDSkillList({ skills }: JDSkillListProps) {
  if (!skills || skills.length === 0) {
    return (
      <div className="text-center py-8 text-slate-500 text-sm">
        No skills extracted yet. Upload a job description to inspect required competencies.
      </div>
    );
  }

  // Group by category
  const grouped = skills.reduce<Record<string, Skill[]>>((acc, skill) => {
    const cat = skill.category || "General";
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(skill);
    return acc;
  }, {});

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-semibold text-white">
          Extracted Skills ({skills.length})
        </h3>
        <span className="text-xs text-slate-400">Classified across 12 categories</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {Object.entries(grouped).map(([category, catSkills]) => (
          <Card key={category} className="bg-slate-900/60 border-slate-800">
            <CardHeader className="py-3 px-4 border-b border-slate-800/60 flex-row items-center justify-between">
              <CardTitle className="text-sm font-semibold capitalize text-indigo-300">
                {category.replace("_", " ")}
              </CardTitle>
              <span className="text-xs text-slate-400">{catSkills.length} skills</span>
            </CardHeader>
            <CardContent className="p-4 flex flex-wrap gap-2">
              {catSkills.map((s, idx) => (
                <Badge
                  key={`${s.name}-${idx}`}
                  variant="secondary"
                  className="bg-slate-800/80 hover:bg-slate-800 text-slate-200 border-slate-700/80 flex items-center gap-1.5 py-1 px-2.5"
                >
                  <span>{s.name}</span>
                  {s.level && (
                    <span className="text-[10px] bg-slate-900 px-1.5 py-0.2 rounded text-indigo-400 font-bold">
                      L{s.level}
                    </span>
                  )}
                </Badge>
              ))}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
