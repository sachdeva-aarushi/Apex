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
          <Layers className="h-4 w-4 text-[#141414]" />
          <h3 className="text-sm font-bold text-[#141414]">
            Extracted Technical Competencies ({skills.length})
          </h3>
        </div>
        <span className="text-xs text-neutral-500 font-medium">Classified across 12 disciplines</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {Object.entries(grouped).map(([category, catSkills]) => (
          <Card key={category} className="bg-white border-[#E4E4E7] shadow-xs hover:border-neutral-300 transition-all">
            <CardHeader className="py-3 px-4 border-b border-[#E4E4E7] flex-row items-center justify-between bg-neutral-50/70 rounded-t-2xl">
              <CardTitle className="text-xs font-bold uppercase tracking-wider text-neutral-800">
                {category.replace("_", " ")}
              </CardTitle>
              <span className="text-[10px] font-semibold text-neutral-600 px-2.5 py-0.5 rounded-full bg-neutral-100 border border-neutral-200">
                {catSkills.length} {catSkills.length === 1 ? "skill" : "skills"}
              </span>
            </CardHeader>
            <CardContent className="p-4 flex flex-wrap gap-2">
              {catSkills.map((s, idx) => (
                <div
                  key={`${s.name}-${idx}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-neutral-100 border border-neutral-200/90 text-neutral-900 text-xs font-medium hover:border-neutral-400 hover:bg-neutral-200/50 transition-colors"
                >
                  <span>{s.name}</span>
                  {s.level && (
                    <span className="text-[10px] bg-[#141414] px-1.5 py-0.2 rounded-full text-white font-semibold">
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
