"use client";

import React from "react";
import Link from "next/link";
import { PageWrapper } from "@/components/layout/PageWrapper";
import { ProfileCompletionWidget } from "@/components/dashboard/ProfileCompletionWidget";
import { BestFitRankingTable } from "@/components/dashboard/BestFitRankingTable";
import { useBestFit } from "@/hooks/useBestFit";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
            <Button className="gap-2 bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm text-xs">
              <ShieldCheck className="h-4 w-4" /> Run Company Check
            </Button>
          </Link>
        </div>
      }
    >
      {/* Profile Completion Status */}
      <ProfileCompletionWidget
        percentage={85}
        completedTasks={["Profile Builder v2 configured", "12 Competencies self-evaluated", "Resume vector signals ingested"]}
        pendingTasks={["Extract JD culture hints", "Add GitHub repositories"]}
      />

      {/* Intelligence Stat Highlights */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-xs flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 shrink-0">
            <Layers className="h-5 w-5" />
          </div>
          <div>
            <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
              Competencies
            </span>
            <span className="text-xl font-extrabold text-slate-900">12 Axes</span>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-xs flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-violet-50 border border-violet-100 flex items-center justify-center text-violet-600 shrink-0">
            <Target className="h-5 w-5" />
          </div>
          <div>
            <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
              Evaluated Signals
            </span>
            <span className="text-xl font-extrabold text-slate-900">163 Points</span>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-xs flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 shrink-0">
            <Award className="h-5 w-5" />
          </div>
          <div>
            <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
              Top Readiness
            </span>
            <span className="text-xl font-extrabold text-emerald-700">84.5%</span>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-xs flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center text-amber-600 shrink-0">
            <TrendingUp className="h-5 w-5" />
          </div>
          <div>
            <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
              Match Engine
            </span>
            <span className="text-xl font-extrabold text-slate-900">Two-Pass</span>
          </div>
        </div>
      </div>

      {/* Quick Access Intelligence Modules */}
      <div>
        <div className="flex items-center justify-between mb-3.5">
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
            Quick Analysis Workflows
          </h3>
          <span className="text-xs text-slate-500">Instant AI diagnostics</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Link href="/jd-analytics" className="group">
            <Card className="h-full bg-white hover:border-violet-300 hover:shadow-card-hover transition-all duration-300">
              <CardContent className="p-5 flex flex-col justify-between h-full space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-violet-50 border border-violet-100 flex items-center justify-center text-violet-600 group-hover:scale-105 transition-transform">
                    <FileSearch className="h-5 w-5" />
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-violet-50 text-violet-700">
                    Extractor
                  </span>
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900 group-hover:text-violet-700 transition-colors">
                    Analyze Job Posting
                  </h4>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                    Parse requirements into 12 skill taxonomies & workplace culture hints.
                  </p>
                </div>
                <div className="flex items-center text-xs font-semibold text-violet-600 gap-1 pt-1 group-hover:translate-x-1 transition-transform">
                  <span>Open Module</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </div>
              </CardContent>
            </Card>
          </Link>

          <Link href="/resume-parser" className="group">
            <Card className="h-full bg-white hover:border-blue-300 hover:shadow-card-hover transition-all duration-300">
              <CardContent className="p-5 flex flex-col justify-between h-full space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 group-hover:scale-105 transition-transform">
                    <FileText className="h-5 w-5" />
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-blue-50 text-blue-700">
                    PyMuPDF
                  </span>
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900 group-hover:text-blue-700 transition-colors">
                    Resume Parsing
                  </h4>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                    Extract structured skills, experience, and contact data with confidence metrics.
                  </p>
                </div>
                <div className="flex items-center text-xs font-semibold text-blue-600 gap-1 pt-1 group-hover:translate-x-1 transition-transform">
                  <span>Upload Resume</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </div>
              </CardContent>
            </Card>
          </Link>

          <Link href="/skill-match" className="group">
            <Card className="h-full bg-white hover:border-amber-300 hover:shadow-card-hover transition-all duration-300">
              <CardContent className="p-5 flex flex-col justify-between h-full space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center text-amber-600 group-hover:scale-105 transition-transform">
                    <Sparkles className="h-5 w-5" />
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-50 text-amber-700">
                    Semantic
                  </span>
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900 group-hover:text-amber-700 transition-colors">
                    Semantic Skill Match
                  </h4>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                    Execute two-pass vector alignment against target benchmark job roles.
                  </p>
                </div>
                <div className="flex items-center text-xs font-semibold text-amber-600 gap-1 pt-1 group-hover:translate-x-1 transition-transform">
                  <span>Match Skills</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </div>
              </CardContent>
            </Card>
          </Link>

          <Link href="/chat" className="group">
            <Card className="h-full bg-white hover:border-cyan-300 hover:shadow-card-hover transition-all duration-300">
              <CardContent className="p-5 flex flex-col justify-between h-full space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-cyan-50 border border-cyan-100 flex items-center justify-center text-cyan-600 group-hover:scale-105 transition-transform">
                    <Bot className="h-5 w-5" />
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-cyan-50 text-cyan-700">
                    RAG Mentor
                  </span>
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900 group-hover:text-cyan-700 transition-colors">
                    AI Career Advisor
                  </h4>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                    Live streaming mentorship grounded in your profile and company bars.
                  </p>
                </div>
                <div className="flex items-center text-xs font-semibold text-cyan-600 gap-1 pt-1 group-hover:translate-x-1 transition-transform">
                  <span>Ask Advisor</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </div>
              </CardContent>
            </Card>
          </Link>
        </div>
      </div>

      {/* Best Fit Rankings */}
      <div className="space-y-3.5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Top Organizational Readiness Rankings</h3>
            <p className="text-xs text-slate-500">
              Multi-axis fit scores calculated by comparing your profile with enterprise role specifications.
            </p>
          </div>
          <Link href="/talent-check" className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 flex items-center gap-1">
            <span>Explore all benchmark bars</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center p-12 bg-white rounded-2xl border border-slate-200 text-slate-500 text-sm gap-3 shadow-xs">
            <Loader2 className="h-5 w-5 animate-spin text-indigo-600" /> Computing organizational fit rankings...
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
