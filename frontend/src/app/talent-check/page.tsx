"use client";

import React, { useState } from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { PageWrapper } from "@/components/layout/PageWrapper";
import { CompanySelector } from "@/components/talent-check/CompanySelector";
import { ScoreCards } from "@/components/talent-check/ScoreCards";
import { ReadinessRadar } from "@/components/talent-check/ReadinessRadar";
import { GapBreakdown } from "@/components/talent-check/GapBreakdown";
import { useTalentCheck } from "@/hooks/useTalentCheck";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ShieldCheck, Loader2 } from "lucide-react";

export default function TalentCheckPage() {
  const { candidateId } = useAuth();
  const { companies, runTalentCheck, result, isEvaluating } = useTalentCheck();
  const [selectedCompanyId, setSelectedCompanyId] = useState("google");

  const handleEvaluate = async () => {
    await runTalentCheck({
      profileId: candidateId,
      companyId: selectedCompanyId,
    });
  };

  const companyList =
    companies.length > 0
      ? companies
      : [
          { id: "google", name: "Google" },
          { id: "microsoft", name: "Microsoft" },
          { id: "oracle", name: "Oracle" },
          { id: "amazon", name: "Amazon" },
          { id: "meta", name: "Meta" },
        ];

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Header />
        <PageWrapper
          title="Talent Check Engine"
          subtitle="Simulate candidate readiness against target engineering bars with 12-axis radar visualization and gap topic remediation."
        >
          {/* Controls Bar */}
          <Card className="bg-slate-900/60 border-slate-800">
            <CardContent className="p-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="w-full sm:max-w-xs">
                <CompanySelector
                  companies={companyList}
                  selectedCompanyId={selectedCompanyId}
                  onSelect={setSelectedCompanyId}
                  isLoading={isEvaluating}
                />
              </div>

              <Button
                onClick={handleEvaluate}
                disabled={isEvaluating}
                className="gap-2 bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-600/20"
              >
                {isEvaluating ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Evaluating Benchmarks...
                  </>
                ) : (
                  <>
                    <ShieldCheck className="h-4 w-4" /> Run Talent Check
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          {/* Evaluation Results */}
          {result ? (
            <div className="space-y-6 animate-fadeIn">
              {/* Score Cards */}
              <ScoreCards
                overallScore={result.overall_readiness_score}
                skillScore={result.skill_readiness_score}
                cultureScore={result.culture_fit_score}
              />

              {/* 12-axis Radar Chart */}
              <Card className="bg-slate-900/60 border-slate-800">
                <CardHeader>
                  <CardTitle className="text-base font-bold text-white">
                    12-Category Competency Radar ({result.company_name})
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <ReadinessRadar
                    radarData={result.radar_data}
                    companyName={result.company_name}
                  />
                </CardContent>
              </Card>

              {/* Identified Gaps */}
              <GapBreakdown gaps={result.gaps} />
            </div>
          ) : (
            <div className="p-12 text-center rounded-2xl border border-dashed border-slate-800 bg-slate-900/20 text-slate-500 text-sm">
              Select an organization above and click "Run Talent Check" to view your readiness analysis.
            </div>
          )}
        </PageWrapper>
      </div>
    </div>
  );
}
