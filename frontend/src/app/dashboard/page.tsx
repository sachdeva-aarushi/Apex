"use client";

import React from "react";
import Link from "next/link";
import { PageWrapper } from "@/components/layout/PageWrapper";
import { ProfileCompletionWidget } from "@/components/dashboard/ProfileCompletionWidget";
import { BestFitRankingTable } from "@/components/dashboard/BestFitRankingTable";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { useBestFit } from "@/hooks/useBestFit";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import {
  ShieldCheck,
  FileSearch,
  FileText,
  Sparkles,
  Bot,
  Loader2,
  TrendingUp,
  Target,
  ArrowRight,
  Layers,
  Award,
} from "lucide-react";

export default function DashboardPage() {
  const { candidateId } = useAuth();
  const { data: rankings, isLoading } = useBestFit(candidateId);

  return (
    <PageWrapper
      title="Candidate Command Center"
      subtitle="Holistic intelligence on technical benchmark readiness, competency health, and organizational matches."
      actions={
        <div className="flex items-center gap-2.5">
          <Link href="/profile">
            <Button variant="outline" className="text-xs">
              Calibrate Skills
            </Button>
          </Link>
          <Link href="/talent-check">
            <Button variant="default" className="gap-2 text-xs shadow-xs">
              <ShieldCheck className="h-4 w-4" />
              <span>Run Company Check</span>
            </Button>
          </Link>
        </div>
      }
    >
      {/* Career Profile Calibration & Intelligence Highlights: Balanced Two-Column Section */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 lg:gap-5 items-stretch">
        {/* Left column — Career Profile Calibration (approx 58% width on desktop) */}
        <div className="md:col-span-7 flex flex-col">
          <ProfileCompletionWidget
            percentage={85}
            completedTasks={[
              "Profile Builder v2 configured",
              "12 Competencies self-evaluated",
              "Resume vector signals ingested",
            ]}
            pendingTasks={["Extract JD culture hints", "Add GitHub repositories"]}
            className="h-full"
          />
        </div>

        {/* Right column — Four vertically stacked metric cards (approx 42% width on desktop) */}
        <div className="md:col-span-5 flex flex-col justify-between gap-3 sm:gap-3.5">
          <SpotlightCard className="p-3.5 sm:p-4 rounded-2xl bg-white border border-[#E4E4E7] shadow-xs transition-all hover:-translate-y-0.5">
            <div className="flex items-center justify-between gap-4 w-full h-full">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-neutral-100 border border-neutral-200/80 flex items-center justify-center text-[#141414] shrink-0">
                  <Layers className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <span className="text-[10px] font-semibold text-neutral-400 uppercase tracking-wider block truncate">
                    Competencies
                  </span>
                  <span className="text-xs text-neutral-500 font-normal hidden sm:block truncate">
                    RADIX calibrated taxonomy
                  </span>
                </div>
              </div>
              <span className="text-lg sm:text-xl font-bold tracking-tight text-[#141414] shrink-0">
                12 Axes
              </span>
            </div>
          </SpotlightCard>

          <SpotlightCard className="p-3.5 sm:p-4 rounded-2xl bg-white border border-[#E4E4E7] shadow-xs transition-all hover:-translate-y-0.5">
            <div className="flex items-center justify-between gap-4 w-full h-full">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-neutral-100 border border-neutral-200/80 flex items-center justify-center text-[#141414] shrink-0">
                  <Target className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <span className="text-[10px] font-semibold text-neutral-400 uppercase tracking-wider block truncate">
                    Evaluated Signals
                  </span>
                  <span className="text-xs text-neutral-500 font-normal hidden sm:block truncate">
                    Resume & self-assessment
                  </span>
                </div>
              </div>
              <span className="text-lg sm:text-xl font-bold tracking-tight text-[#141414] shrink-0">
                163 Points
              </span>
            </div>
          </SpotlightCard>

          <SpotlightCard className="p-3.5 sm:p-4 rounded-2xl bg-white border border-[#E4E4E7] shadow-xs transition-all hover:-translate-y-0.5">
            <div className="flex items-center justify-between gap-4 w-full h-full">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-neutral-100 border border-neutral-200/80 flex items-center justify-center text-[#141414] shrink-0">
                  <Award className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <span className="text-[10px] font-semibold text-neutral-400 uppercase tracking-wider block truncate">
                    Top Readiness
                  </span>
                  <span className="text-xs text-neutral-500 font-normal hidden sm:block truncate">
                    Peak organizational match
                  </span>
                </div>
              </div>
              <span className="text-lg sm:text-xl font-bold tracking-tight text-[#141414] shrink-0">
                84.5%
              </span>
            </div>
          </SpotlightCard>

          <SpotlightCard className="p-3.5 sm:p-4 rounded-2xl bg-white border border-[#E4E4E7] shadow-xs transition-all hover:-translate-y-0.5">
            <div className="flex items-center justify-between gap-4 w-full h-full">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-neutral-100 border border-neutral-200/80 flex items-center justify-center text-[#141414] shrink-0">
                  <TrendingUp className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <span className="text-[10px] font-semibold text-neutral-400 uppercase tracking-wider block truncate">
                    Match Engine
                  </span>
                  <span className="text-xs text-neutral-500 font-normal hidden sm:block truncate">
                    Hybrid semantic alignment
                  </span>
                </div>
              </div>
              <span className="text-lg sm:text-xl font-bold tracking-tight text-[#141414] shrink-0">
                Two-Pass
              </span>
            </div>
          </SpotlightCard>
        </div>
      </div>

      {/* Quick Access Intelligence Modules — Magic Bento Workflows */}
      <div className="space-y-3.5">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold text-neutral-400 uppercase tracking-wider">
            Quick Analysis Workflows
          </h3>
          <span className="text-xs text-neutral-400 font-medium">Instant AI Diagnostics</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Link href="/jd-analytics" className="group block h-full">
            <SpotlightCard className="h-full p-5 bg-white border border-[#E4E4E7] shadow-xs flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-neutral-100 border border-neutral-200/80 flex items-center justify-center text-[#141414] group-hover:bg-[#141414] group-hover:text-white transition-all duration-200">
                    <FileSearch className="h-4 w-4" />
                  </div>
                  <span className="text-[10px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-neutral-100 text-neutral-700 border border-neutral-200">
                    Extractor
                  </span>
                </div>
                <div>
                  <h4 className="text-sm font-bold text-[#141414] group-hover:text-black transition-colors">
                    Analyze Job Posting
                  </h4>
                  <p className="text-xs text-neutral-500 mt-1 leading-relaxed line-clamp-2">
                    Parse requirements into 12 skill taxonomies & workplace culture hints.
                  </p>
                </div>
              </div>
              <div className="flex items-center text-xs font-semibold text-neutral-800 gap-1 pt-1 group-hover:translate-x-1 transition-transform">
                <span>Open Module</span>
                <ArrowRight className="h-3 w-3" />
              </div>
            </SpotlightCard>
          </Link>

          <Link href="/resume-parser" className="group block h-full">
            <SpotlightCard className="h-full p-5 bg-white border border-[#E4E4E7] shadow-xs flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-neutral-100 border border-neutral-200/80 flex items-center justify-center text-[#141414] group-hover:bg-[#141414] group-hover:text-white transition-all duration-200">
                    <FileText className="h-4 w-4" />
                  </div>
                  <span className="text-[10px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-neutral-100 text-neutral-700 border border-neutral-200">
                    PyMuPDF
                  </span>
                </div>
                <div>
                  <h4 className="text-sm font-bold text-[#141414] group-hover:text-black transition-colors">
                    Resume Parsing
                  </h4>
                  <p className="text-xs text-neutral-500 mt-1 leading-relaxed line-clamp-2">
                    Extract structured skills, experience, and contact data with confidence metrics.
                  </p>
                </div>
              </div>
              <div className="flex items-center text-xs font-semibold text-neutral-800 gap-1 pt-1 group-hover:translate-x-1 transition-transform">
                <span>Upload Resume</span>
                <ArrowRight className="h-3 w-3" />
              </div>
            </SpotlightCard>
          </Link>

          <Link href="/skill-match" className="group block h-full">
            <SpotlightCard className="h-full p-5 bg-white border border-[#E4E4E7] shadow-xs flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-neutral-100 border border-neutral-200/80 flex items-center justify-center text-[#141414] group-hover:bg-[#141414] group-hover:text-white transition-all duration-200">
                    <Sparkles className="h-4 w-4" />
                  </div>
                  <span className="text-[10px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-neutral-100 text-neutral-700 border border-neutral-200">
                    Semantic
                  </span>
                </div>
                <div>
                  <h4 className="text-sm font-bold text-[#141414] group-hover:text-black transition-colors">
                    Semantic Skill Match
                  </h4>
                  <p className="text-xs text-neutral-500 mt-1 leading-relaxed line-clamp-2">
                    Execute two-pass vector alignment against target benchmark job roles.
                  </p>
                </div>
              </div>
              <div className="flex items-center text-xs font-semibold text-neutral-800 gap-1 pt-1 group-hover:translate-x-1 transition-transform">
                <span>Match Skills</span>
                <ArrowRight className="h-3 w-3" />
              </div>
            </SpotlightCard>
          </Link>

          <Link href="/chat" className="group block h-full">
            <SpotlightCard className="h-full p-5 bg-white border border-[#E4E4E7] shadow-xs flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-neutral-100 border border-neutral-200/80 flex items-center justify-center text-[#141414] group-hover:bg-[#141414] group-hover:text-white transition-all duration-200">
                    <Bot className="h-4 w-4" />
                  </div>
                  <span className="text-[10px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-neutral-100 text-neutral-700 border border-neutral-200">
                    RAG Mentor
                  </span>
                </div>
                <div>
                  <h4 className="text-sm font-bold text-[#141414] group-hover:text-black transition-colors">
                    AI Career Advisor
                  </h4>
                  <p className="text-xs text-neutral-500 mt-1 leading-relaxed line-clamp-2">
                    Live streaming mentorship grounded in your profile and company bars.
                  </p>
                </div>
              </div>
              <div className="flex items-center text-xs font-semibold text-neutral-800 gap-1 pt-1 group-hover:translate-x-1 transition-transform">
                <span>Ask Advisor</span>
                <ArrowRight className="h-3 w-3" />
              </div>
            </SpotlightCard>
          </Link>
        </div>
      </div>

      {/* Best Fit Rankings */}
      <div className="space-y-3.5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
          <div>
            <h3 className="text-base font-bold text-[#141414]">Top Organizational Readiness Rankings</h3>
            <p className="text-xs text-neutral-500 mt-0.5">
              Multi-axis fit scores calculated by comparing your profile with enterprise role specifications.
            </p>
          </div>
          <Link
            href="/talent-check"
            className="text-xs font-semibold text-neutral-800 hover:text-black flex items-center gap-1 transition-colors"
          >
            <span>Explore all benchmark bars</span>
            <ArrowRight className="h-3 w-3" />
          </Link>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center p-12 bg-white rounded-2xl border border-[#E4E4E7] text-neutral-500 text-xs gap-3 shadow-xs">
            <Loader2 className="h-4 w-4 animate-spin text-[#141414]" /> Computing organizational fit rankings...
          </div>
        ) : (
          <BestFitRankingTable
            rankings={
              rankings && rankings.length > 0
                ? rankings
                : [
                    {
                      company_id: "google",
                      company_name: "Google",
                      rank: 1,
                      overall_fit_score: 84.5,
                      skill_score: 86.0,
                      culture_score: 81.0,
                      top_strengths: ["Backend Architecture", "Algorithms", "System Design"],
                      top_gaps: ["Testing & QA"],
                    },
                    {
                      company_id: "microsoft",
                      company_name: "Microsoft",
                      rank: 2,
                      overall_fit_score: 82.0,
                      skill_score: 83.5,
                      culture_score: 78.5,
                      top_strengths: ["Cloud & DevOps", "Backend Architecture"],
                      top_gaps: ["Security & Auth"],
                    },
                    {
                      company_id: "oracle",
                      company_name: "Oracle",
                      rank: 3,
                      overall_fit_score: 79.0,
                      skill_score: 80.0,
                      culture_score: 76.5,
                      top_strengths: ["Database Systems", "Backend Architecture"],
                      top_gaps: ["Frontend Development"],
                    },
                  ]
            }
          />
        )}
      </div>
    </PageWrapper>
  );
}
