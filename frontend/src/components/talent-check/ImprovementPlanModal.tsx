"use client";

import React, { useState, useEffect } from "react";
import { Skill } from "@/types/apex";
import {
  JobListing,
  ActionableImprovementPlan,
  getJobImprovementPlan,
} from "@/lib/job-discovery-api";
import {
  X,
  Sparkles,
  BookOpen,
  Calendar,
  Layers,
  Code2,
  CheckCircle2,
  ArrowUpRight,
  Loader2,
  AlertCircle,
  Lightbulb,
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface ImprovementPlanModalProps {
  isOpen: boolean;
  onClose: () => void;
  job: JobListing;
  candidateSkills: Skill[];
  currentScore: number;
}

export function ImprovementPlanModal({
  isOpen,
  onClose,
  job,
  candidateSkills,
  currentScore,
}: ImprovementPlanModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [plan, setPlan] = useState<ActionableImprovementPlan | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setIsLoading(true);
      setError(null);
      getJobImprovementPlan(job.id, candidateSkills)
        .then((res) => setPlan(res))
        .catch((err) => {
          console.error("Failed to load plan:", err);
          setError(err instanceof Error ? err.message : "Failed to load improvement plan");
        })
        .finally(() => setIsLoading(false));
    }
  }, [isOpen, job.id, candidateSkills]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="relative w-full max-w-3xl max-h-[90vh] bg-white rounded-2xl border border-neutral-200 shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="p-5 border-b border-neutral-100 flex items-center justify-between bg-neutral-50/50">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 border border-indigo-200/60 flex items-center justify-center text-indigo-600">
              <Lightbulb className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#141414] leading-tight">
                Actionable Match Improvement Roadmap
              </h2>
              <p className="text-xs text-neutral-500">
                Tailored engineering gap roadmap for{" "}
                <span className="font-semibold text-neutral-800">{job.title}</span> at{" "}
                <span className="font-semibold text-indigo-700">{job.company}</span>
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Loading / Error States */}
        {isLoading && (
          <div className="flex-1 p-12 flex flex-col items-center justify-center text-center space-y-3">
            <Loader2 className="h-8 w-8 animate-spin text-[#BE185D]" />
            <p className="text-sm font-semibold text-neutral-700">
              Synthesizing evidence-based roadmap...
            </p>
            <p className="text-xs text-neutral-400 max-w-xs">
              Analyzing missing RADIX competencies, study topics, and targeted engineering projects.
            </p>
          </div>
        )}

        {error && (
          <div className="p-6 m-5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {plan && !isLoading && (
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {/* Top Stat Summary */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-200/80">
                <p className="text-[10px] uppercase font-bold text-neutral-400 tracking-wider">
                  Current Match
                </p>
                <p className="text-2xl font-black text-neutral-900 mt-1">
                  {Math.round(plan.current_match_score)}%
                </p>
                <p className="text-[11px] text-neutral-500 mt-0.5">Based on active profile</p>
              </div>

              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200/80">
                <p className="text-[10px] uppercase font-bold text-emerald-700 tracking-wider">
                  Projected Potential
                </p>
                <p className="text-2xl font-black text-emerald-800 mt-1">
                  {Math.round(plan.projected_max_score)}%
                </p>
                <p className="text-[11px] text-emerald-600 mt-0.5">
                  +{Math.round(plan.projected_max_score - plan.current_match_score)}% score boost
                </p>
              </div>

              <div className="p-4 rounded-xl bg-indigo-50 border border-indigo-200/80">
                <p className="text-[10px] uppercase font-bold text-indigo-700 tracking-wider">
                  Fast-Track Timeline
                </p>
                <p className="text-2xl font-black text-indigo-950 mt-1">
                  ~{plan.estimated_weeks} Weeks
                </p>
                <p className="text-[11px] text-indigo-600 mt-0.5">At 8-10 hrs/week study</p>
              </div>
            </div>

            {/* Priority Skill Gaps */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Layers className="h-4 w-4 text-[#BE185D]" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#141414]">
                  Priority Skill Deficits (Ranked by Match Impact)
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {plan.priority_gaps.map((gap) => (
                  <div
                    key={gap.name}
                    className="p-3.5 rounded-xl border border-neutral-200 bg-white hover:border-neutral-300 transition-colors"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-bold text-[#141414]">{gap.name}</span>
                          <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-sm bg-neutral-100 text-neutral-600">
                            {gap.category}
                          </span>
                        </div>
                        <p className="text-[11px] text-neutral-500 mt-1">
                          Required Level: {gap.required_level}/10 ·{" "}
                          <span className="font-semibold text-emerald-700">
                            +{gap.impact_score}% match impact
                          </span>
                        </p>
                      </div>
                      {gap.is_required && (
                        <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-sm bg-rose-100 text-rose-800">
                          Mandatory
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Targeted Recommended Projects */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Code2 className="h-4 w-4 text-[#BE185D]" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#141414]">
                  Targeted Portfolio Projects to Demonstrate Mastery
                </h3>
              </div>

              <div className="space-y-3">
                {plan.recommended_projects.map((proj, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl border border-neutral-200/90 bg-neutral-50/50 space-y-2"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                      <h4 className="text-sm font-bold text-[#141414]">{proj.title}</h4>
                      <span className="text-[11px] font-semibold text-neutral-500 bg-white px-2 py-0.5 rounded-md border border-neutral-200">
                        {proj.tech}
                      </span>
                    </div>
                    <p className="text-xs text-neutral-600 leading-relaxed">{proj.description}</p>
                    <p className="text-[11px] text-[#BE185D] font-medium">
                      Demonstrates: <span className="font-semibold">{proj.target_skills}</span>
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Curated RADIX Study Modules */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-[#BE185D]" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#141414]">
                  Curated RADIX Study Topics
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {Object.entries(plan.study_modules).map(([category, topics]) => (
                  <div key={category} className="p-3.5 rounded-xl border border-neutral-200 bg-white">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#BE185D] block mb-2">
                      {category} Competency Module
                    </span>
                    <ul className="space-y-1.5">
                      {topics.map((t, i) => (
                        <li key={i} className="text-xs text-neutral-700 flex items-start gap-1.5">
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                          <span>{t}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="p-4 border-t border-neutral-100 flex items-center justify-between bg-neutral-50/50">
          <a
            href={job.apply_url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-[#BE185D] hover:underline font-semibold flex items-center gap-1"
          >
            <span>View verified role on {job.company} Careers</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
          <Button
            size="sm"
            onClick={onClose}
            className="rounded-xl bg-[#141414] hover:bg-neutral-800 text-white text-xs font-semibold px-4"
          >
            Close Roadmap
          </Button>
        </div>
      </div>
    </div>
  );
}

