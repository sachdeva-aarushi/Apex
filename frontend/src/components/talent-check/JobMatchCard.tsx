"use client";

import React, { useState } from "react";
import { Skill } from "@/types/apex";
import { JobMatchEvaluation } from "@/lib/job-discovery-api";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { Button } from "@/components/ui/button";
import {
  ExternalLink,
  Building2,
  MapPin,
  Briefcase,
  DollarSign,
  CheckCircle2,
  AlertCircle,
  Sliders,
  TrendingUp,
  Lightbulb,
  Globe,
  Sparkles,
} from "lucide-react";
import { CompanyLogo } from "./CompanyLogo";
import { WhatIfSimulatorModal } from "./WhatIfSimulatorModal";
import { ImprovementPlanModal } from "./ImprovementPlanModal";

interface JobMatchCardProps {
  evaluation: JobMatchEvaluation;
  rank: number;
  candidateSkills: Skill[];
}

export function JobMatchCard({ evaluation, rank, candidateSkills }: JobMatchCardProps) {
  const { job, match_score, match_label, matched_skills, missing_skills, potential_score_if_improved } =
    evaluation;

  const [isSimulatorOpen, setIsSimulatorOpen] = useState(false);
  const [isPlanOpen, setIsPlanOpen] = useState(false);

  // Score color helper - Clean high-end APEX palette (NO PINK, NO PURPLE)
  const getScoreTheme = (score: number) => {
    if (score >= 70) {
      return {
        text: "text-emerald-700",
        badge: "bg-emerald-50 text-emerald-800 border-emerald-200/90",
        border: "border-emerald-200/90",
        rankBg: "bg-[#141414] text-white",
        barBg: "bg-[#141414]",
      };
    }
    if (score >= 45) {
      return {
        text: "text-amber-700",
        badge: "bg-amber-50 text-amber-800 border-amber-200/90",
        border: "border-amber-200/90",
        rankBg: "bg-neutral-800 text-white",
        barBg: "bg-neutral-800",
      };
    }
    return {
      text: "text-[#141414]",
      badge: "bg-neutral-100 text-neutral-700 border-neutral-300",
      border: "border-neutral-200/90",
      rankBg: "bg-[#141414] text-white",
      barBg: "bg-[#141414]",
    };
  };

  const theme = getScoreTheme(match_score);
  const roundedScore = Math.round(match_score);
  const roundedPotential = Math.round(potential_score_if_improved);

  return (
    <>
      <SpotlightCard
        className={`p-6 rounded-3xl bg-white border ${theme.border} shadow-xs hover:shadow-md transition-all flex flex-col justify-between relative overflow-hidden group`}
      >
        <div>
          {/* Header Row: Rank, Company Vector Logo, Badges, Match Score */}
          <div className="flex items-start justify-between gap-3 mb-3.5">
            <div className="flex items-start gap-3">
              {/* Rank Badge */}
              <span
                className={`w-8 h-8 rounded-xl ${theme.rankBg} flex items-center justify-center text-xs font-black shadow-xs shrink-0 mt-0.5`}
              >
                #{rank}
              </span>

              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  {/* Company Header with Logo */}
                  <div className="flex items-center gap-1.5 font-bold text-sm text-[#141414]">
                    <div className="w-5 h-5 rounded-md bg-neutral-50 border border-neutral-200/80 p-0.5 flex items-center justify-center shrink-0">
                      <CompanyLogo companyId={job.company_id || job.company} className="w-3.5 h-3.5 object-contain" />
                    </div>
                    <span>{job.company}</span>
                  </div>

                  {/* Crawled vs Official Portal Badge */}
                  {job.is_live_crawled ? (
                    <span className="text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200/80 flex items-center gap-1">
                      <Globe className="h-2.5 w-2.5" />
                      <span>Live Crawled · {job.source_website || "Web"}</span>
                    </span>
                  ) : (
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-neutral-100 text-neutral-600 border border-neutral-200/60">
                      Official Portal
                    </span>
                  )}

                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-neutral-100 text-neutral-600 border border-neutral-200/60">
                    {job.experience_level}
                  </span>
                </div>

                <h4 className="text-base font-bold text-[#141414] mt-1.5 leading-snug">
                  {job.title}
                </h4>
              </div>
            </div>

            {/* Match Score Badge (Clean high-contrast) */}
            <div className="text-right shrink-0">
              <div className="flex items-baseline justify-end gap-0.5">
                <span className={`text-2xl font-black tracking-tight ${theme.text}`}>
                  {roundedScore}%
                </span>
              </div>
              <span
                className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border mt-0.5 ${theme.badge}`}
              >
                {match_label}
              </span>
            </div>
          </div>

          {/* Role Metadata: Location, Employment Type, Salary, External Apply */}
          <div className="flex flex-wrap items-center gap-3 text-xs text-neutral-500 mb-3.5 pb-3 border-b border-neutral-100">
            <span className="flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 text-neutral-400" />
              <span>{job.location}</span>
            </span>
            <span className="flex items-center gap-1">
              <Briefcase className="h-3.5 w-3.5 text-neutral-400" />
              <span>{job.employment_type}</span>
            </span>
            <span className="flex items-center gap-1 font-semibold text-neutral-800">
              <DollarSign className="h-3.5 w-3.5 text-emerald-600" />
              <span>{job.salary_range}</span>
            </span>
            <a
              href={job.apply_url}
              target="_blank"
              rel="noopener noreferrer"
              className="ml-auto text-xs font-semibold text-neutral-900 hover:text-black hover:bg-neutral-100 flex items-center gap-1 px-2.5 py-1 rounded-full border border-neutral-200/90 bg-neutral-50 transition-colors shadow-2xs"
            >
              <span>{job.is_live_crawled ? `Apply on ${job.source_website || "Source"}` : `Apply on ${job.company}`}</span>
              <ExternalLink className="h-3 w-3 text-neutral-500" />
            </a>
          </div>

          {/* Description snippet */}
          <p className="text-xs text-neutral-600 leading-relaxed line-clamp-2 mb-4">
            {job.description}
          </p>

          {/* Match Score Progress Bar & Potential Banner */}
          <div className="mb-4 p-3.5 rounded-2xl bg-neutral-50/70 border border-neutral-200/70 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-neutral-500 font-semibold">Profile Skill Match</span>
              <span className="font-bold text-[#141414]">
                {matched_skills.length} of {job.required_skills.length} skills matched
              </span>
            </div>

            <div className="w-full bg-neutral-200/80 h-2 rounded-full overflow-hidden flex">
              <div
                className={`h-full ${theme.barBg} rounded-full transition-all duration-500`}
                style={{ width: `${Math.min(100, Math.max(5, roundedScore))}%` }}
              />
            </div>

            {roundedPotential > roundedScore && (
              <div className="flex items-center justify-between text-[11px] pt-1">
                <span className="text-neutral-500 flex items-center gap-1 font-medium">
                  <TrendingUp className="h-3 w-3 text-emerald-600" />
                  <span>Improvement potential:</span>
                </span>
                <span className="font-bold text-emerald-700">
                  Up to {roundedPotential}% (+{roundedPotential - roundedScore}%)
                </span>
              </div>
            )}
          </div>

          {/* Matched Skills */}
          {matched_skills.length > 0 && (
            <div className="mb-3">
              <p className="text-[10px] uppercase font-bold text-neutral-400 tracking-wider mb-1.5 flex items-center gap-1">
                <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                <span>Matched Skills ({matched_skills.length})</span>
              </p>
              <div className="flex flex-wrap gap-1.5">
                {matched_skills.map((s) => (
                  <span
                    key={s.name}
                    className="inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200/70"
                  >
                    <span>{s.name}</span>
                    <span className="text-[9px] text-emerald-600 font-bold">
                      Lvl {s.candidate_level || 6}
                    </span>
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Missing Skills with Impact Badges (Zero Pink) */}
          {missing_skills.length > 0 && (
            <div className="mb-4">
              <p className="text-[10px] uppercase font-bold text-neutral-400 tracking-wider mb-1.5 flex items-center gap-1">
                <AlertCircle className="h-3 w-3 text-amber-600" />
                <span>Missing Skills to Cover ({missing_skills.length})</span>
              </p>
              <div className="flex flex-wrap gap-1.5">
                {missing_skills.slice(0, 4).map((s) => (
                  <span
                    key={s.name}
                    className="inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-0.5 rounded-md bg-neutral-100 text-neutral-800 border border-neutral-200"
                  >
                    <span>{s.name}</span>
                    <span className="text-[9px] font-bold text-neutral-900 bg-white px-1 rounded shadow-2xs">
                      +{s.impact_score}%
                    </span>
                  </span>
                ))}
                {missing_skills.length > 4 && (
                  <span className="text-[11px] text-neutral-400 font-medium self-center">
                    +{missing_skills.length - 4} more
                  </span>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Action Buttons: Simulator & Roadmap */}
        <div className="pt-3 border-t border-neutral-100 flex items-center gap-2.5">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsSimulatorOpen(true)}
            className="flex-1 rounded-full border-neutral-200 hover:bg-neutral-100 text-xs font-semibold gap-1.5 h-9 text-[#141414] cursor-pointer shadow-2xs active:scale-98"
          >
            <Sliders className="h-3.5 w-3.5 text-[#141414]" />
            <span>Simulate Improvements</span>
          </Button>

          <Button
            size="sm"
            onClick={() => setIsPlanOpen(true)}
            className="flex-1 rounded-full bg-[#141414] hover:bg-black text-white text-xs font-semibold gap-1.5 h-9 shadow-xs cursor-pointer active:scale-98"
          >
            <Lightbulb className="h-3.5 w-3.5 text-amber-400" />
            <span>Action Roadmap</span>
          </Button>
        </div>
      </SpotlightCard>

      {/* What-If Simulator Modal (Mounted via Portal) */}
      <WhatIfSimulatorModal
        isOpen={isSimulatorOpen}
        onClose={() => setIsSimulatorOpen(false)}
        job={job}
        initialScore={match_score}
        initialMatchedCount={matched_skills.length}
        totalRequired={job.required_skills.length}
        candidateSkills={candidateSkills}
        missingSkills={missing_skills}
      />

      {/* Actionable Improvement Roadmap Modal (Mounted via Portal) */}
      <ImprovementPlanModal
        isOpen={isPlanOpen}
        onClose={() => setIsPlanOpen(false)}
        job={job}
        candidateSkills={candidateSkills}
        currentScore={match_score}
      />
    </>
  );
}
