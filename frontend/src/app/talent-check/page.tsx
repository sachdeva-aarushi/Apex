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
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { ShieldCheck, Loader2, Sparkles, CheckCircle2 } from "lucide-react";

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
    <div className="flex min-h-screen bg-[#FAFAFA] text-[#141414] selection:bg-neutral-200 selection:text-black">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Header />
        <PageWrapper
          title="Talent Check Engine"
          subtitle="Simulate candidate readiness against target engineering bars with 12-axis radar visualization and gap topic remediation."
        >
          {/* Controls Bar */}
          <SpotlightCard className="bg-white border-[#E4E4E7] shadow-xs p-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="w-full sm:max-w-md">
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
                className="gap-2 bg-[#141414] hover:bg-neutral-800 text-white shadow-xs shrink-0 h-10 px-6 font-semibold rounded-full"
              >
                {isEvaluating ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin text-white" />
                    <span>Evaluating 12 Axes...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="h-4 w-4" />
                    <span>Run Readiness Assessment</span>
                  </>
                )}
              </Button>
            </div>
          </SpotlightCard>

          {/* Results View */}
          {result ? (
            <div className="space-y-6 pt-2 animate-fadeIn">
              {/* Score Cards */}
              <ScoreCards
                overallScore={result.overall_readiness_score}
                skillScore={result.skill_readiness_score}
                cultureScore={result.culture_fit_score}
              />

              {/* Radar Chart */}
              <Card className="bg-white border-[#E4E4E7] shadow-xs rounded-2xl overflow-hidden">
                <CardHeader className="border-b border-[#E4E4E7] pb-4 px-6 pt-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-base font-bold text-[#141414] tracking-tight">
                        12-Discipline Competency Radar
                      </CardTitle>
                      <p className="text-xs text-neutral-500 mt-0.5">
                        Direct comparison between candidate profile and {result.company_name} engineering expectations.
                      </p>
                    </div>
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-neutral-100 text-neutral-800 border border-neutral-200">
                      Calibrated
                    </span>
                  </div>
                </CardHeader>
                <CardContent className="p-4 sm:p-6">
                  <ReadinessRadar
                    radarData={result.radar_data}
                    companyName={result.company_name}
                  />
                </CardContent>
              </Card>

              {/* Gaps Breakdown */}
              <GapBreakdown gaps={result.gaps} />
            </div>
          ) : (
            /* Default Preview / Explainer State */
            <SpotlightCard className="p-10 rounded-2xl bg-white border border-[#E4E4E7] text-center space-y-4 shadow-xs">
              <div className="w-14 h-14 rounded-2xl bg-neutral-100 border border-neutral-200/80 flex items-center justify-center text-[#141414] mx-auto shadow-xs">
                <Sparkles className="h-6 w-6" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-[#141414] tracking-tight">
                  Ready to Benchmark Your Profile?
                </h3>
                <p className="text-xs text-neutral-500 max-w-md mx-auto leading-relaxed">
                  Select an enterprise organization above (Google, Microsoft, Meta, Amazon, Oracle) and click “Run Readiness Assessment” to generate your real-time 12-axis radar.
                </p>
              </div>
              <Button
                onClick={handleEvaluate}
                variant="outline"
                className="gap-2 text-xs font-semibold rounded-full border-[#E4E4E7] hover:bg-neutral-50"
              >
                <CheckCircle2 className="h-4 w-4 text-[#141414]" />
                <span>Simulate Google Benchmark</span>
              </Button>
            </SpotlightCard>
          )}
        </PageWrapper>
      </div>
    </div>
  );
}
