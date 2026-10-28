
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
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ShieldCheck,
  Loader2,
  Sparkles,
  CheckCircle2,
  Target,
  Activity,
  ArrowUpRight,
  Building2,
  ChartNoAxesCombined,
  Lightbulb,
} from "lucide-react";

export default function TalentCheckPage() {
  const { candidateId } = useAuth();
  const { companies, runTalentCheck, result, isEvaluating } =
    useTalentCheck();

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
    <div className="flex min-h-screen bg-[#F7F8FC] text-slate-900 selection:bg-indigo-100 selection:text-indigo-950">
      <Sidebar />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header />

        <main className="min-w-0 flex-1">
          <PageWrapper
            title="Career Readiness Lab"
            subtitle="Discover your strengths, benchmark your skills, and turn career gaps into your next opportunity."
          >
            <div className="mx-auto w-full max-w-7xl space-y-7 pb-10">
              {/* Assessment controls */}
              <section>
                <div className="mb-4 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-100 text-indigo-700">
                    <Building2 className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-slate-900">
                      Configure your assessment
                    </h2>
                    <p className="text-xs text-slate-500 sm:text-sm">
                      Choose the organization you want to benchmark against.
                    </p>
                  </div>
                </div>

                <Card className="overflow-hidden rounded-2xl border-slate-200/80 bg-white shadow-sm transition-shadow duration-300 hover:shadow-md">
                  <CardContent className="p-5 sm:p-7">
                    <div className="grid grid-cols-1 items-end gap-5 lg:grid-cols-[minmax(0,1fr)_auto]">
                      <div className="min-w-0">
                        <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500">
                          Target organization
                        </label>

                        <CompanySelector
                          companies={companyList}
                          selectedCompanyId={selectedCompanyId}
                          onSelect={setSelectedCompanyId}
                          isLoading={isEvaluating}
                        />

                        <p className="mt-2 text-xs leading-5 text-slate-400">
                          Your assessment will use the selected company and
                          your existing candidate profile.
                        </p>
                      </div>

                      <Button
                        onClick={handleEvaluate}
                        disabled={isEvaluating}
                        className="h-12 w-full gap-2 rounded-xl bg-indigo-600 px-6 font-semibold text-white shadow-md shadow-indigo-600/15 transition-all duration-200 hover:-translate-y-0.5 hover:bg-indigo-700 hover:shadow-lg disabled:translate-y-0 disabled:opacity-60 lg:w-auto"
                      >
                        {isEvaluating ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            <span>Evaluating 12 axes...</span>
                          </>
                        ) : (
                          <>
                            <ShieldCheck className="h-4 w-4" />
                            <span>Run assessment</span>
                            <ArrowUpRight className="h-4 w-4" />
                          </>
                        )}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </section>

              {/* Assessment results */}
              {result ? (
                <section className="space-y-6 animate-fadeIn">
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                    <div>
                      <div className="mb-2 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-700">
                        <CheckCircle2 className="h-4 w-4" />
                        Assessment results
                      </div>

                      <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                        Your readiness breakdown
                      </h2>

                      <p className="mt-1 text-sm text-slate-500">
                        Analysis for {result.company_name}
                      </p>
                    </div>

                    <span className="inline-flex w-fit items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
                      <span className="h-2 w-2 rounded-full bg-emerald-500" />
                      Assessment complete
                    </span>
                  </div>

                  {/* Existing score component */}
                  <ScoreCards
                    overallScore={result.overall_readiness_score}
                    skillScore={result.skill_readiness_score}
                    cultureScore={result.culture_fit_score}
                  />

                  {/* Radar chart */}
                  <Card className="overflow-hidden rounded-2xl border-slate-200/80 bg-white shadow-sm">
                    <CardHeader className="border-b border-slate-100 bg-gradient-to-r from-white to-indigo-50/50 px-5 py-5 sm:px-7">
                      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                        <div className="flex items-start gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-100 text-indigo-700">
                            <ChartNoAxesCombined className="h-5 w-5" />
                          </div>

                          <div>
                            <CardTitle className="text-base font-bold text-slate-900 sm:text-lg">
                              Competency radar
                            </CardTitle>
                            <p className="mt-1 max-w-xl text-xs leading-5 text-slate-500 sm:text-sm">
                              Explore the comparison between your candidate
                              profile and {result.company_name} expectations.
                            </p>
                          </div>
                        </div>

                        <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-indigo-100 bg-white px-3 py-1.5 text-xs font-semibold text-indigo-700">
                          <Sparkles className="h-3.5 w-3.5" />
                          12 disciplines
                        </span>
                      </div>
                    </CardHeader>

                    <CardContent className="p-4 sm:p-7">
                      <ReadinessRadar
                        radarData={result.radar_data}
                        companyName={result.company_name}
                      />
                    </CardContent>
                  </Card>

                  {/* Existing gap breakdown component */}
                  <div className="overflow-hidden rounded-2xl">
                    <GapBreakdown gaps={result.gaps} />
                  </div>

                  <div className="flex items-start gap-3 rounded-2xl border border-indigo-100 bg-indigo-50/70 p-4 sm:p-5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-indigo-600 shadow-sm">
                      <Lightbulb className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">
                        Turn insights into action
                      </h3>
                      <p className="mt-1 text-xs leading-5 text-slate-600 sm:text-sm">
                        Use the gaps identified above to prioritize what you
                        want to improve before your next career milestone.
                      </p>
                    </div>
                  </div>
                </section>
              ) : (
                /* Empty state */
                <section className="relative overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm">
                  <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-violet-100/60 blur-3xl" />
                  <div className="pointer-events-none absolute -bottom-20 -left-16 h-48 w-48 rounded-full bg-indigo-100/60 blur-3xl" />

                  <div className="relative mx-auto flex max-w-2xl flex-col items-center px-5 py-12 text-center sm:px-10 sm:py-16">
                    <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-500/20">
                      <Target className="h-8 w-8" />
                    </div>

                    <span className="mb-3 rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-indigo-700">
                      Your next step starts here
                    </span>

                    <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                      Discover your career readiness
                    </h2>

                    <p className="mt-3 max-w-lg text-sm leading-6 text-slate-500">
                      Select a target organization above to evaluate your
                      profile, explore your competency radar, and uncover
                      areas where you can improve.
                    </p>

                    <div className="mt-7 grid w-full max-w-lg grid-cols-1 gap-3 text-left sm:grid-cols-3">
                      <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3">
                        <Target className="mb-2 h-5 w-5 text-indigo-600" />
                        <p className="text-xs font-bold text-slate-800">
                          Measure
                        </p>
                        <p className="mt-1 text-[11px] leading-4 text-slate-500">
                          Review readiness scores
                        </p>
                      </div>

                      <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3">
                        <Activity className="mb-2 h-5 w-5 text-violet-600" />
                        <p className="text-xs font-bold text-slate-800">
                          Compare
                        </p>
                        <p className="mt-1 text-[11px] leading-4 text-slate-500">
                          Explore skill benchmarks
                        </p>
                      </div>

                      <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3">
                        <Lightbulb className="mb-2 h-5 w-5 text-amber-600" />
                        <p className="text-xs font-bold text-slate-800">
                          Improve
                        </p>
                        <p className="mt-1 text-[11px] leading-4 text-slate-500">
                          Identify priority gaps
                        </p>
                      </div>
                    </div>

                    <Button
                      onClick={handleEvaluate}
                      disabled={isEvaluating}
                      className="mt-7 h-11 gap-2 rounded-xl bg-indigo-600 px-6 font-semibold text-white shadow-md shadow-indigo-600/15 transition hover:bg-indigo-700 disabled:opacity-60"
                    >
                      {isEvaluating ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Evaluating your profile...
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="h-4 w-4" />
                          Start readiness assessment
                        </>
                      )}
                    </Button>

                    <p className="mt-3 text-[11px] text-slate-400">
                      Your existing APEX assessment engine powers the results.
                    </p>
                  </div>
                </section>
              )}
            </div>
          </PageWrapper>
        </main>
      </div>
    </div>
  );
}
