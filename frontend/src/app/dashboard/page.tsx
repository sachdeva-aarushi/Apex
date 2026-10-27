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
import { ShieldCheck, FileSearch, Sparkles, Bot, Loader2 } from "lucide-react";

export default function DashboardPage() {
  const { candidateId } = useAuth();
  const { data: rankings, isLoading } = useBestFit(candidateId);

  return (
    <PageWrapper
      title="Candidate Command Center"
      subtitle="Comprehensive overview of organizational readiness, profile health, and benchmark standings."
      actions={
        <Link href="/talent-check">
          <Button className="gap-2 bg-indigo-600 hover:bg-indigo-700 text-white">
            <ShieldCheck className="h-4 w-4" /> Run Company Check
          </Button>
        </Link>
      }
    >
      {/* Profile Completion Status */}
      <ProfileCompletionWidget
        percentage={80}
        completedTasks={["Profile Builder v1 configured", "12 Competencies self-evaluated"]}
        pendingTasks={["Upload latest resume PDF", "Extract JD culture hints"]}
      />

      {/* Quick Access Modules */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link href="/jd-analytics">
          <Card className="bg-slate-900/50 hover:bg-slate-900 border-slate-800 transition-all cursor-pointer group">
            <CardContent className="p-5 flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 group-hover:scale-105 transition-transform">
                <FileSearch className="h-5 w-5" />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-white">Analyze Job Posting</h4>
                <p className="text-xs text-slate-400">Extract skills & culture signals</p>
              </div>
            </CardContent>
          </Card>
        </Link>

        <Link href="/skill-match">
          <Card className="bg-slate-900/50 hover:bg-slate-900 border-slate-800 transition-all cursor-pointer group">
            <CardContent className="p-5 flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-400 group-hover:scale-105 transition-transform">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-white">Run Semantic Match</h4>
                <p className="text-xs text-slate-400">Two-pass vector alignment</p>
              </div>
            </CardContent>
          </Card>
        </Link>

        <Link href="/chat">
          <Card className="bg-slate-900/50 hover:bg-slate-900 border-slate-800 transition-all cursor-pointer group">
            <CardContent className="p-5 flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-cyan-500/10 flex items-center justify-center text-cyan-400 group-hover:scale-105 transition-transform">
                <Bot className="h-5 w-5" />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-white">Consult AI Advisor</h4>
                <p className="text-xs text-slate-400">Live RAG career mentoring</p>
              </div>
            </CardContent>
          </Card>
        </Link>
      </div>

      {/* Best Fit Rankings */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-white">Top Organizational Fits</h3>
            <p className="text-xs text-slate-400">
              Evaluated across 163 parameters, weighted competencies, and cultural alignment.
            </p>
          </div>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center p-12 text-slate-500 text-sm gap-2">
            <Loader2 className="h-5 w-5 animate-spin text-indigo-400" /> Computing organizational fit rankings...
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
