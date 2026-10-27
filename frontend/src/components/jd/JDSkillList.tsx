import React from "react";
import { Skill } from "@/types/apex";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle2, Layers } from "lucide-react";

interface JDSkillListProps {
  skills: Skill[];
}

export function JDSkillList({ skills }: JDSkillListProps) {
  if (!skills || skills.length === 0) {
    return (
      <div className="text-center py-10 rounded-2xl bg-white border border-slate-200 text-slate-500 text-sm">
        No skills extracted yet. Upload a job description above to inspect required competencies.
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
        <div className="flex items-center gap-2">
          <Layers className="h-4 w-4 text-violet-600" />
          <h3 className="text-base font-bold text-slate-900">
            Extracted Technical Competencies ({skills.length})
          </h3>
        </div>
        <span className="text-xs text-slate-500 font-medium">Classified across 12 disciplines</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {Object.entries(grouped).map(([category, catSkills]) => (
          <Card key={category} className="bg-white border-slate-200 shadow-xs hover:border-violet-200 transition-all">
            <CardHeader className="py-3 px-4 border-b border-slate-100 flex-row items-center justify-between bg-slate-50/50 rounded-t-2xl">
              <CardTitle className="text-xs font-bold uppercase tracking-wider text-violet-800">
                {category.replace("_", " ")}
              </CardTitle>
              <span className="text-[11px] font-semibold text-slate-500 px-2 py-0.5 rounded-full bg-slate-100">
                {catSkills.length} {catSkills.length === 1 ? "skill" : "skills"}
              </span>
            </CardHeader>
            <CardContent className="p-4 flex flex-wrap gap-2">
              {catSkills.map((s, idx) => (
                <div
                  key={`${s.name}-${idx}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-xs font-medium hover:border-violet-300 hover:bg-violet-50/30 transition-colors"
                >
                  <span>{s.name}</span>
                  {s.level && (
                    <span className="text-[10px] bg-violet-100 px-1.5 py-0.2 rounded-md text-violet-700 font-bold">
                      L{s.level}
                    </span>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
