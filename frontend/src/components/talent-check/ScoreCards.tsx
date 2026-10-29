"use client";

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
  const roundOverall = Math.round(overallScore);
  const roundSkill = Math.round(skillScore);
  const roundCulture = Math.round(cultureScore);

  const getReadinessTier = (score: number) => {
    if (score >= 80) {
      return {
        label: "Strong Senior Alignment",
      };
    }
    if (score >= 65) {
      return {
        label: "Moderate Deficit Gap",
      };
    }
    return {
      label: "Significant Deficit Gap",
    };
  };

  const tier = getReadinessTier(roundOverall);

  const cards = [
    {
      title: "Overall Readiness",
      score: roundOverall,
      subtitle: "Weighted composite benchmark alignment",
      badge: tier.label,
      icon: Target,
      bgPosition: "object-[20%_center]",
    },
    {
      title: "Technical Competency",
      score: roundSkill,
      subtitle: "Mean score across 12 RADIX disciplines",
      badge: `${roundSkill}/100 Index`,
      icon: Award,
      bgPosition: "object-center",
    },
    {
      title: "Culture Vector Fit",
      score: roundCulture,
      subtitle: "Cosine similarity with engineering cadence",
      badge: `${roundCulture}% Cosine`,
      icon: HeartHandshake,
      bgPosition: "object-[80%_center]",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {cards.map((card, idx) => {
        const Icon = card.icon;
        return (
          <SpotlightCard
            key={idx}
            variant="dark"
            spotlightColor="rgba(255, 255, 255, 0.12)"
            borderColor="rgba(255, 255, 255, 0.3)"
            className="group relative border border-white/15 shadow-xl shadow-black/40 hover:border-white/30 p-6 rounded-2xl transition-all duration-300 overflow-hidden"
          >
            {/* Mountain Starry Night Background Image */}
            <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
              <img
                src="/images/scorecards-bg.jpg"
                alt="Benchmark background"
                className={`w-full h-full object-cover filter brightness-[0.6] contrast-[1.18] group-hover:scale-105 transition-transform duration-700 ease-out ${card.bgPosition}`}
              />
              {/* Dark film and gradient overlays for contrast and readability */}
              <div className="absolute inset-0 bg-gradient-to-b from-[#080D18]/80 via-[#080D18]/65 to-[#080D18]/90" />
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-white/10 via-transparent to-transparent opacity-60" />
            </div>

            <div className="relative z-1 flex items-start justify-between gap-4">
              <div className="space-y-1">
                <p className="text-[11px] font-bold text-neutral-300 uppercase tracking-wider">
                  {card.title}
                </p>
                <div className="flex items-baseline gap-1 pt-1">
                  <h2 className="text-4xl sm:text-5xl font-black tracking-tight text-white">
                    {card.score}%
                  </h2>
                </div>
              </div>

              {/* White Frosted Glass Icon Container (no pink, no purple) */}
              <div className="w-11 h-11 rounded-xl bg-white/10 border border-white/20 text-white flex items-center justify-center shrink-0 shadow-xs backdrop-blur-md transition-transform duration-200 group-hover:scale-105">
                <Icon className="h-5 w-5 text-white" />
              </div>
            </div>

            {/* Pure White Progress Bar */}
            <div className="relative z-1 mt-5 w-full h-2 rounded-full bg-white/15 overflow-hidden backdrop-blur-xs">
              <div
                className="h-full rounded-full bg-white shadow-xs shadow-white/50 transition-all duration-700"
                style={{ width: `${Math.min(100, Math.max(5, card.score))}%` }}
              />
            </div>

            <div className="relative z-1 mt-3.5 flex items-center justify-between gap-2 text-xs">
              <span className="text-neutral-300 font-medium truncate max-w-[65%]">
                {card.subtitle}
              </span>
              {/* Pure White Badge */}
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold text-white bg-white/15 border border-white/25 shrink-0 backdrop-blur-md shadow-2xs">
                {card.badge}
              </span>
            </div>
          </SpotlightCard>
        );
      })}
    </div>
  );
}
