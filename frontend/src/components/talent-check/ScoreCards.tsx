import React from "react";
import { SpotlightCard } from "@/components/ui/spotlight-card";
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
  const cards = [
    {
      title: "Overall Readiness",
      score: Math.round(overallScore),
      subtitle: "Weighted composite alignment",
      icon: Target,
    },
    {
      title: "Technical Readiness",
      score: Math.round(skillScore),
      subtitle: "Across 12 competency axes",
      icon: Award,
    },
    {
      title: "Culture Alignment",
      score: Math.round(cultureScore),
      subtitle: "Cosine vector similarity",
      icon: HeartHandshake,
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {cards.map((card, idx) => {
        const Icon = card.icon;
        return (
          <SpotlightCard
            key={idx}
            className="bg-white border-[#E4E4E7] shadow-xs p-5 transition-all"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] font-semibold text-neutral-400 uppercase tracking-wider">
                  {card.title}
                </p>
                <h2 className="text-3xl font-black tracking-tight text-[#141414] mt-1.5">
                  {card.score}%
                </h2>
                <p className="text-xs text-neutral-500 mt-1 font-medium">{card.subtitle}</p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-neutral-100 border border-neutral-200/80 flex items-center justify-center text-[#141414] shrink-0">
                <Icon className="h-5 w-5" />
              </div>
            </div>
          </SpotlightCard>
        );
      })}
    </div>
  );
}
