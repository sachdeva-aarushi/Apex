"use client";

import React from "react";
import { Skill } from "@/types/apex";
import { BookOpen, AlertCircle, Sparkles, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface RemediationRoadmapCardsProps {
  missingSkills: Skill[];
  studyTopics: Record<string, string[]>;
  className?: string;
}

const CATEGORY_IMPORTANCE: Record<string, string> = {
  COD: "Essential for robust production code quality, maintainability, and clean architecture.",
  DSA: "Critical for computational efficiency, algorithmic complexity, and scalable data operations.",
  SYSD: "Required for high-availability systems, distributed architecture, and latency reduction.",
  CLOUD: "Foundational for cloud infrastructure provisioning, container orchestration, and reliability.",
  SQL: "Crucial for relational schema modeling, data integrity, and performant query execution.",
  SWE: "Key for continuous delivery pipelines, comprehensive automated testing, and code review standards.",
  OOD: "Required for extensible domain modeling, modular abstractions, and design patterns.",
  AI: "Core for modern machine learning pipelines, embedding retrieval, and vector processing.",
  NETW: "Fundamental for distributed network protocols, security transport, and API communication.",
  OS: "Essential for concurrency control, thread synchronization, and systems programming.",
  APTI: "Important for analytical problem solving, edge-case evaluation, and logical deduction.",
  COMM: "Critical for technical design reviews, cross-team documentation, and stakeholder alignment.",
};

export function RemediationRoadmapCards({
  missingSkills,
  studyTopics,
  className,
}: RemediationRoadmapCardsProps) {
  if (missingSkills.length === 0) {
    return (
      <div
        className={cn(
          "rounded-2xl border border-emerald-200 bg-emerald-50/50 p-6 text-center space-y-2 dark:border-emerald-900/60 dark:bg-emerald-950/20",
          className
        )}
      >
        <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-300 flex items-center justify-center mx-auto">
          <CheckCircle2 className="h-5 w-5" />
        </div>
        <h4 className="text-sm font-bold text-emerald-950 dark:text-emerald-200">
          No Deficit Competencies Detected
        </h4>
        <p className="text-xs text-emerald-800/80 dark:text-emerald-300/80 max-w-md mx-auto">
          Your calibrated profile satisfies all benchmark requirements evaluated for this target role.
        </p>
      </div>
    );
  }

  return (
    <div className={cn("space-y-4", className)}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 dark:text-neutral-500">
            Actionable Guidance
          </span>
          <h3 className="text-base font-bold text-[#141414] dark:text-white tracking-tight">
            Remediation Roadmap
          </h3>
        </div>
        <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800 self-start sm:self-auto">
          {missingSkills.length} Priority Deficits
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {missingSkills.map((skill, index) => {
          const cat = skill.category ? skill.category.toUpperCase() : "SWE";
          const whyItMatters =
            CATEGORY_IMPORTANCE[cat] ||
            "Required technical benchmark competency for candidate evaluation in this engineering domain.";
          const topics = studyTopics[skill.name] || [
            `Core principles and implementation standards for ${skill.name}`,
            `Production deployment patterns and system trade-offs`,
            `Hands-on integration with standard industry toolchains`,
          ];

          return (
            <div
              key={index}
              className="rounded-2xl border border-[#E4E4E7] bg-white p-5 shadow-xs flex flex-col justify-between space-y-4 transition-all hover:border-neutral-400 dark:border-neutral-800 dark:bg-neutral-900"
            >
              <div className="space-y-3">
                {/* Header: Skill Name & Category Chip */}
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-amber-700 dark:text-amber-400 block">
                      Target Deficit
                    </span>
                    <h4 className="text-sm font-bold text-[#141414] dark:text-white truncate">
                      {skill.name}
                    </h4>
                  </div>
                  <span className="text-[10px] uppercase font-semibold px-2 py-0.5 rounded-md bg-neutral-100 text-neutral-600 border border-neutral-200 dark:bg-neutral-800 dark:text-neutral-300 dark:border-neutral-700 shrink-0">
                    {cat}
                  </span>
                </div>

                {/* Why It Matters */}
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 dark:text-neutral-500 block">
                    Why it matters
                  </span>
                  <p className="text-xs text-neutral-600 dark:text-neutral-300 mt-0.5 leading-relaxed">
                    {whyItMatters}
                  </p>
                </div>

                {/* Suggested Resources / Topics from API */}
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 dark:text-neutral-500 flex items-center gap-1">
                    <BookOpen className="h-3 w-3" />
                    <span>Curated Focus Topics</span>
                  </span>
                  <ul className="mt-1.5 space-y-1.5">
                    {topics.map((topic, tIdx) => (
                      <li
                        key={tIdx}
                        className="text-[11px] text-neutral-600 dark:text-neutral-400 flex items-start gap-1.5 leading-snug"
                      >
                        <span className="text-neutral-400 dark:text-neutral-600 mt-0.5 font-bold">•</span>
                        <span>{topic}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

