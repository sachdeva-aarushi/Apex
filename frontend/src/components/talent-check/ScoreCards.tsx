import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { getScoreColor } from "@/lib/utils";
import { Target, Award, HeartHandshake } from "lucide-react";

interface ScoreCardsProps {
  overallScore: number;
  skillScore: number;
  cultureScore: number;
}

export function ScoreCards({
  overallScore,
  skillScore,
  cultureScore,
}: ScoreCardsProps) {
  const overallColors = getScoreColor(overallScore);
  const skillColors = getScoreColor(skillScore);
  const cultureColors = getScoreColor(cultureScore);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {/* Overall Score */}
      <Card className="bg-slate-900/60 border-slate-800">
        <CardContent className="p-6 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Overall Readiness
            </p>
            <h2 className={`text-3xl font-extrabold mt-1 ${overallColors.text}`}>
              {Math.round(overallScore)}%
            </h2>
            <p className="text-[11px] text-slate-500 mt-1">Weighted composite match</p>
          </div>
          <div className={`w-12 h-12 rounded-2xl ${overallColors.bg} flex items-center justify-center ${overallColors.text}`}>
            <Target className="h-6 w-6" />
          </div>
        </CardContent>
      </Card>

      {/* Skill Readiness */}
      <Card className="bg-slate-900/60 border-slate-800">
        <CardContent className="p-6 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Technical Readiness
            </p>
            <h2 className={`text-3xl font-extrabold mt-1 ${skillColors.text}`}>
              {Math.round(skillScore)}%
            </h2>
            <p className="text-[11px] text-slate-500 mt-1">Across 12 competency axes</p>
          </div>
          <div className={`w-12 h-12 rounded-2xl ${skillColors.bg} flex items-center justify-center ${skillColors.text}`}>
            <Award className="h-6 w-6" />
          </div>
        </CardContent>
      </Card>

      {/* Culture Fit */}
      <Card className="bg-slate-900/60 border-slate-800">
        <CardContent className="p-6 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Culture Fit
            </p>
            <h2 className={`text-3xl font-extrabold mt-1 ${cultureColors.text}`}>
              {Math.round(cultureScore)}%
            </h2>
            <p className="text-[11px] text-slate-500 mt-1">Cosine vector similarity</p>
          </div>
          <div className={`w-12 h-12 rounded-2xl ${cultureColors.bg} flex items-center justify-center ${cultureColors.text}`}>
            <HeartHandshake className="h-6 w-6" />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
