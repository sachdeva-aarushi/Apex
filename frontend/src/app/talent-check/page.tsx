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
import {
  ShieldCheck,
  Loader2,
  Sparkles,
  CheckCircle2,
  Target,
  Activity,
  ArrowUpRight,
  Building2,
  Lightbulb,
} from "lucide-react";

export default function TalentCheckPage() {
  const { candidateId } = useAuth();
  const { companies, runTalentCheck, result, isEvaluating } =
    useTalentCheck();

  const [selectedCompanyId, setSelectedCompanyId] = useState("google");

  const handleEvaluate = async () => {
    let candidateSkills = [];
    let culturePreferences = {};
    try {
      const stored = localStorage.getItem("apex_profile");
      const storedProfile = stored ? JSON.parse(stored) : null;
      candidateSkills = storedProfile?.skills ?? [];
      culturePreferences = storedProfile?.culture_preferences ?? {};
    } catch {
      // ignore
    }

    await runTalentCheck({
      profileId: candidateId ?? localStorage.getItem("apex_candidate_id") ?? "demo-candidate-123e4567-e89b",
      companyId: selectedCompanyId,
      candidateSkills,
      culturePreferences: culturePreferences as any,
    });
  };

  const companyList =
    companies.length > 0
      ? companies
      : [
        { company_id: "google", company_name: "Google", id: "google", name: "Google" },
        { company_id: "microsoft", company_name: "Microsoft", id: "microsoft", name: "Microsoft" },
        { company_id: "oracle", company_name: "Oracle", id: "oracle", name: "Oracle" },
        { company_id: "amazon", company_name: "Amazon", id: "amazon", name: "Amazon" },
        { company_id: "meta", company_name: "Meta", id: "meta", name: "Meta" },
      ];

  return (
    <div className="flex min-h-screen bg-[#FAFAFA] text-[#141414] selection:bg-neutral-200 selection:text-black">
      <Sidebar />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header />

        <PageWrapper
          title="Talent Check Engine"
          subtitle="Simulate candidate readiness against target engineering bars with 12-axis radar visualization and gap topic remediation."
        >
          {/* Controls Bar */}
          <SpotlightCard className="bg-white border-[#E4E4E7] shadow-xs p-6 rounded-2xl">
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
              {/* Score summary cards */}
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

              {/* Gap remediation */}
              <GapBreakdown gaps={result.gaps} />
            </div>
          ) : (
            /* Empty State */
            <SpotlightCard className="p-10 rounded-2xl bg-white border border-[#E4E4E7] text-center space-y-6 shadow-xs">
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

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-lg mx-auto text-left">
                <div className="rounded-xl border border-[#E4E4E7] bg-neutral-50/50 p-3.5">
                  <Target className="mb-2 h-4 w-4 text-[#141414]" />
                  <p className="text-xs font-bold text-[#141414]">Measure</p>
                  <p className="text-[11px] text-neutral-500 mt-0.5">Review readiness score</p>
                </div>
                <div className="rounded-xl border border-[#E4E4E7] bg-neutral-50/50 p-3.5">
                  <Activity className="mb-2 h-4 w-4 text-[#141414]" />
                  <p className="text-xs font-bold text-[#141414]">Compare</p>
                  <p className="text-[11px] text-neutral-500 mt-0.5">Explore 12 axes radar</p>
                </div>
                <div className="rounded-xl border border-[#E4E4E7] bg-neutral-50/50 p-3.5">
                  <Lightbulb className="mb-2 h-4 w-4 text-[#141414]" />
                  <p className="text-xs font-bold text-[#141414]">Remediate</p>
                  <p className="text-[11px] text-neutral-500 mt-0.5">Targeted learning paths</p>
                </div>
              </div>

              <Button
                onClick={handleEvaluate}
                variant="outline"
                className="gap-2 text-xs font-semibold rounded-full border-[#E4E4E7] hover:bg-neutral-50 cursor-pointer"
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
