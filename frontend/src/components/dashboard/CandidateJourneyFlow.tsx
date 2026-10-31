"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import {
  FileText,
  Cpu,
  ShieldCheck,
  Sparkles,
  Bot,
  Check,
  ArrowRight,
  Compass,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface CandidateJourneyFlowProps {
  hasResume: boolean;
  hasProfile: boolean;
  hasCalibratedSkills: boolean;
  profileScore?: number;
  candidateName?: string;
  className?: string;
}

interface JourneyStep {
  id: number;
  title: string;
  shortLabel: string;
  description: string;
  nextActionPrompt: string;
  route: string;
  actionText: string;
  icon: React.ElementType;
  timeEstimate: string;
}

export function CandidateJourneyFlow({
  hasResume,
  hasProfile,
  hasCalibratedSkills,
  profileScore = 0,
  candidateName,
  className,
}: CandidateJourneyFlowProps) {
  const [hasDoneTalentCheck, setHasDoneTalentCheck] = useState(false);
  const [hasDoneSkillMatch, setHasDoneSkillMatch] = useState(false);
  const [hasDoneAdvisor, setHasDoneAdvisor] = useState(false);

  // Read real client telemetry dynamically
  useEffect(() => {
    try {
      const tc =
        localStorage.getItem("apex_talent_check_done") === "true" ||
        Boolean(localStorage.getItem("apex_talent_check_results"));
      setHasDoneTalentCheck(tc);

      const sm =
        localStorage.getItem("apex_skill_match_done") === "true" ||
        Boolean(localStorage.getItem("apex_last_match_result"));
      setHasDoneSkillMatch(sm);

      const adv =
        localStorage.getItem("apex_advisor_engaged") === "true" ||
        Boolean(localStorage.getItem("apex_learning_plan"));
      setHasDoneAdvisor(adv);
    } catch {
      // ignore
    }
  }, []);

  // ── STRICT SEQUENTIAL PIPELINE LOGIC ──
  const isStep1Done = Boolean(hasResume);
  const isStep2Done = isStep1Done && Boolean(hasProfile && hasCalibratedSkills);
  const isStep3Done = isStep2Done && Boolean(hasDoneTalentCheck);
  const isStep4Done = isStep3Done && Boolean(hasDoneSkillMatch);
  const isStep5Done = isStep4Done && Boolean(hasDoneAdvisor);

  // Active step ("YOU ARE HERE") is strictly the first incomplete step
  const currentStepIndex = useMemo(() => {
    if (!isStep1Done) return 0;
    if (!isStep2Done) return 1;
    if (!isStep3Done) return 2;
    if (!isStep4Done) return 3;
    if (!isStep5Done) return 4;
    return 4;
  }, [isStep1Done, isStep2Done, isStep3Done, isStep4Done, isStep5Done]);

  const steps: JourneyStep[] = useMemo(() => {
    return [
      {
        id: 1,
        title: "Resume Ingestion",
        shortLabel: "Upload CV",
        description: "Parse structured skills and signals",
        nextActionPrompt: "Upload your resume or paste CV text to automatically extract your technical skills, work history, and verifiable competency vector.",
        route: "/resume-parser",
        actionText: "Upload Resume",
        icon: FileText,
        timeEstimate: "~1 min",
      },
      {
        id: 2,
        title: "Calibrate Profile",
        shortLabel: "12-Axis RADIX",
        description: "Tune technical depth & culture vectors",
        nextActionPrompt: "Review and calibrate your 12-axis engineering competencies and work culture preferences to establish an accurate talent vector.",
        route: "/profile",
        actionText: "Calibrate Profile",
        icon: Cpu,
        timeEstimate: "~2 mins",
      },
      {
        id: 3,
        title: "Company Readiness",
        shortLabel: "Talent Check",
        description: "Simulate tier-1 benchmark bars",
        nextActionPrompt: "Simulate your profile readiness against tier-1 benchmark bars at Google, Microsoft, Meta, and Amazon.",
        route: "/talent-check",
        actionText: "Run Benchmark Check",
        icon: ShieldCheck,
        timeEstimate: "~2 mins",
      },
      {
        id: 4,
        title: "Match Target JDs",
        shortLabel: "JD Gap Match",
        description: "Two-pass semantic vector alignment",
        nextActionPrompt: "Compare your calibrated profile against target job postings to uncover exact technical requirement coverage and priority skill gaps.",
        route: "/skill-match",
        actionText: "Match Against JD",
        icon: Sparkles,
        timeEstimate: "~3 mins",
      },
      {
        id: 5,
        title: "AI Mentorship",
        shortLabel: "Career Advisor",
        description: "Strategic interview & skill gap prep",
        nextActionPrompt: "Engage with your dedicated AI Career Advisor to plan interview positioning and formulate an accelerated roadmap to bridge gaps.",
        route: "/chat",
        actionText: "Consult AI Advisor",
        icon: Bot,
        timeEstimate: "Interactive",
      },
    ];
  }, []);

  const currentStep = steps[currentStepIndex];
  const completedCount = currentStepIndex;
  const progressPercent = Math.round((completedCount / steps.length) * 100);

  // Stepper track fill percentage: from center of step 1 to center of active step
  const trackFillPercent = Math.min(100, Math.max(0, (currentStepIndex / (steps.length - 1)) * 100));

  return (
    <div
      className={cn(
        "rounded-2xl border border-neutral-200/90 bg-white p-5 sm:p-6 shadow-xs space-y-6 transition-all",
        className
      )}
    >
      {/* ── 1. HEADER: JOURNEY STATUS & REFINED PROGRESS BAR ── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-pink-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-pink-500" />
            </span>
            <h2 className="text-sm sm:text-base font-bold text-[#111827] tracking-tight">
              Candidate Career Roadmap
            </h2>
            <span className="text-[10px] font-semibold text-neutral-500 bg-neutral-100 px-2 py-0.5 rounded-full border border-neutral-200">
              Live Flow
            </span>
          </div>
          <p className="text-xs text-neutral-500 mt-0.5">
            Where you stand in your evaluation lifecycle and what to execute next.
          </p>
        </div>

        {/* Minimalist Progress Meter */}
        <div className="flex items-center gap-3">
          <div className="text-right">
            <span className="text-xs font-bold text-neutral-900">
              Step {currentStepIndex + 1} of {steps.length}
            </span>
            <span className="text-[11px] text-neutral-400 block font-normal">
              {completedCount} of {steps.length} milestones completed
            </span>
          </div>
          <div className="w-20 sm:w-28 h-2 bg-neutral-100 rounded-full overflow-hidden border border-neutral-200/70">
            <div
              className="h-full bg-[#111827] transition-all duration-700 ease-out rounded-full"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* ── 2. SEAMLESS CONNECTED STEPPER PIPELINE ── */}
      <div className="relative pt-6 pb-2">
        {/* Continuous Connecting Line Behind Nodes */}
        <div className="absolute top-10 left-[10%] right-[10%] h-[2px] bg-neutral-200 -translate-y-1/2 z-0 hidden sm:block">
          {/* Active Filled Progress Line */}
          <div
            className="h-full bg-pink-500 transition-all duration-700 ease-out"
            style={{ width: `${trackFillPercent}%` }}
          />
        </div>

        {/* 5 Stepper Milestone Nodes */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 sm:gap-2 relative z-10">
          {steps.map((step, idx) => {
            const Icon = step.icon;
            const isDone = idx < currentStepIndex;
            const isCurrent = idx === currentStepIndex;
            const isUpcoming = idx > currentStepIndex;

            return (
              <Link
                key={step.id}
                href={step.route}
                className="group flex flex-col items-center text-center focus:outline-none"
              >
                {/* Milestone Node Circle */}
                <div className="relative mb-2.5">
                  {/* Floating "YOU ARE HERE" Tooltip Badge */}
                  {isCurrent && (
                    <div className="absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap z-20">
                      <span className="inline-flex items-center gap-1 text-[9px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-neutral-900 text-white shadow-sm ring-2 ring-white">
                        <span className="w-1.5 h-1.5 rounded-full bg-pink-400 animate-pulse" />
                        You Are Here
                      </span>
                    </div>
                  )}

                  <div
                    className={cn(
                      "w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 font-bold text-xs select-none",
                      // Completed State
                      isDone &&
                        "bg-pink-500 text-white shadow-xs ring-4 ring-white group-hover:scale-105 group-hover:bg-pink-600",
                      // Current Active State
                      isCurrent &&
                        "bg-neutral-950 text-white shadow-md ring-4 ring-neutral-900/10 scale-110",
                      // Upcoming Inactive State
                      isUpcoming &&
                        "bg-neutral-100 text-neutral-400 border border-neutral-200/90 ring-4 ring-white group-hover:bg-neutral-200 group-hover:text-neutral-700"
                    )}
                  >
                    {isDone ? (
                      <Check className="w-4 h-4 text-white stroke-[2.5]" />
                    ) : (
                      <Icon className="w-4 h-4" />
                    )}
                  </div>
                </div>

                {/* Step Titles & Status Description */}
                <div className="space-y-0.5 px-1">
                  <div
                    className={cn(
                      "text-xs font-bold leading-tight transition-colors",
                      isCurrent && "text-neutral-950 font-extrabold",
                      isDone && "text-neutral-800",
                      isUpcoming && "text-neutral-400 group-hover:text-neutral-700"
                    )}
                  >
                    {step.title}
                  </div>

                  <div className="text-[10px]">
                    {isDone ? (
                      <span className="font-semibold text-pink-600 flex items-center justify-center gap-0.5">
                        <Check className="w-2.5 h-2.5 stroke-[3]" />
                        <span>Completed</span>
                      </span>
                    ) : isCurrent ? (
                      <span className="font-bold text-neutral-900 uppercase tracking-wider text-[9px] bg-neutral-100 px-1.5 py-0.2 rounded">
                        Active Step
                      </span>
                    ) : (
                      <span className="text-neutral-400 font-medium">
                        Stage {step.id}
                      </span>
                    )}
                  </div>

                  <div className="text-[10px] text-neutral-400 line-clamp-1 hidden md:block pt-0.5 font-normal">
                    {step.description}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* ── 3. REFINED "WHAT TO DO NEXT" ACTION STRIP ── */}
      <div className="rounded-xl border border-neutral-200/90 bg-neutral-50/70 p-4 sm:p-4.5 transition-all">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3.5">
          {/* Action Details */}
          <div className="flex items-start sm:items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-neutral-900 text-white flex items-center justify-center shrink-0 shadow-xs">
              <Zap className="w-4 h-4 text-pink-400" />
            </div>
            <div className="space-y-0.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-pink-700 bg-pink-100/70 px-2 py-0.5 rounded-md border border-pink-200/80">
                  What to do next
                </span>
                <span className="text-xs font-bold text-neutral-900">
                  Stage {currentStep.id}: {currentStep.title}
                </span>
                <span className="text-[10px] text-neutral-400 font-mono hidden sm:inline">
                  • {currentStep.timeEstimate}
                </span>
              </div>
              <p className="text-xs text-neutral-600 leading-relaxed font-normal truncate sm:whitespace-normal">
                {currentStep.nextActionPrompt}
              </p>
            </div>
          </div>

          {/* Action Button */}
          <div className="shrink-0 self-end md:self-auto">
            <Link href={currentStep.route}>
              <Button
                size="sm"
                className="bg-neutral-900 hover:bg-black text-white font-semibold text-xs rounded-xl px-4 h-9 gap-1.5 shadow-xs transition-transform active:scale-95"
              >
                <span>{currentStep.actionText}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
