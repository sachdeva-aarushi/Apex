"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { PageShell } from "@/components/layout/PageShell";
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
  Lightbulb,
  Building2,
  RefreshCw,
  ArrowRight,
  User,
  Zap,
} from "lucide-react";

export default function TalentCheckPage() {
  const { user, candidateId } = useAuth();
  const { companies, runTalentCheck, result, isEvaluating } = useTalentCheck();

  const [selectedCompanyId, setSelectedCompanyId] = useState("google");
  const [candidateName, setCandidateName] = useState<string>("Candidate");
  const [skillsCount, setSkillsCount] = useState<number>(0);

  // Load candidate info from saved profile
  useEffect(() => {
    try {
      const stored = localStorage.getItem("apex_profile");
      if (stored) {
        const parsed = JSON.parse(stored);
        const name = parsed.contact_info?.name || parsed.name;
        if (name) {
          setCandidateName(name.trim().split(/\s+/)[0]);
        }
        if (Array.isArray(parsed.skills)) {
          setSkillsCount(parsed.skills.length);
        }
      } else if (user?.user_metadata?.full_name) {
        setCandidateName(user.user_metadata.full_name.trim().split(/\s+/)[0]);
      } else if (user?.email) {
        const prefix = user.email.split("@")[0];
        setCandidateName(prefix.charAt(0).toUpperCase() + prefix.slice(1));
      }
    } catch {
      // ignore
    }
  }, [user]);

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
          { company_id: "meta", company_name: "Meta", id: "meta", name: "Meta" },
          { company_id: "amazon", company_name: "Amazon", id: "amazon", name: "Amazon" },
          { company_id: "oracle", company_name: "Oracle", id: "oracle", name: "Oracle" },
        ];

  return (
    <div className="flex min-h-screen bg-[var(--page-shell-bg)] text-[#141414] selection:bg-rose-200 selection:text-black">
      <Sidebar />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header />

        <PageShell
          title="Talent Check Engine"
          subtitle="Simulate candidate readiness against target engineering bars with 12-axis radar visualization and gap topic remediation."
          actions={
            <div className="flex items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white border border-neutral-200/90 text-neutral-700 shadow-2xs">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>12-Axis RADIX Calibration</span>
              </span>

              {result && (
                <button
                  type="button"
                  onClick={handleEvaluate}
                  disabled={isEvaluating}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-neutral-100 hover:bg-neutral-200 text-neutral-800 transition cursor-pointer"
                >
                  <RefreshCw size={12} className={isEvaluating ? "animate-spin" : ""} />
                  <span>Re-evaluate</span>
                </button>
              )}
            </div>
          }
        >
          {/* Controls Bar */}
          <SpotlightCard className="relative bg-white/95 backdrop-blur-md border border-[#E4E4E7] shadow-sm p-6 sm:p-7 rounded-2xl">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div className="w-full lg:max-w-2xl">
                <CompanySelector
                  companies={companyList}
                  selectedCompanyId={selectedCompanyId}
                  onSelect={setSelectedCompanyId}
                  isLoading={isEvaluating}
                />
              </div>

              <div className="shrink-0 flex items-center gap-3">
                <Button
                  onClick={handleEvaluate}
                  disabled={isEvaluating}
                  className="w-full sm:w-auto gap-2 bg-[#BE185D] hover:bg-[#9D174D] text-white shadow-md shadow-pink-900/15 shrink-0 h-11 px-7 font-bold rounded-full transition-all duration-200 active:scale-95 cursor-pointer"
                >
                  {isEvaluating ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin text-white" />
                      <span>Calibrating 12 RADIX Axes...</span>
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="h-4 w-4" />
                      <span>Run Readiness Assessment</span>
                    </>
                  )}
                </Button>
              </div>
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
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <CardTitle className="text-base sm:text-lg font-bold text-[#141414] tracking-tight">
                        12-Discipline Competency Radar
                      </CardTitle>
                      <p className="text-xs text-neutral-500 mt-0.5">
                        Direct comparison between candidate profile and {result.company_name} engineering expectations.
                      </p>
                    </div>
                    <span className="self-start sm:self-auto text-xs font-semibold px-3 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200/80 shadow-2xs">
                      Calibrated vs {result.company_name}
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
            /* Enhanced Pre-Assessment Showcase Card with Mountain Landscape Background */
            <SpotlightCard className="relative overflow-hidden p-8 sm:p-12 rounded-3xl border border-white/15 text-center space-y-7 shadow-2xl shadow-black/25">
              {/* Background Image (Starry Night Mountain Landscape) */}
              <div
                className="absolute inset-0 bg-cover bg-center bg-no-repeat -z-0 transform-gpu scale-105"
                style={{
                  backgroundImage: "url('/images/talent-check-bg.jpg')",
                  backgroundPosition: "center 38%",
                }}
              />

              {/* Minimal Dark Gradient Film for Pure Contrast & White Typography */}
              <div className="absolute inset-0 bg-gradient-to-b from-[#0A111E]/75 via-[#070D18]/65 to-[#050912]/88 backdrop-blur-[1px] pointer-events-none -z-0" />

              {/* Headline & Description in Clean White Typography */}
              <div className="relative z-10 space-y-2.5 max-w-xl mx-auto pt-2">
                <h3 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
                  Ready to Benchmark Your Profile, {candidateName}?
                </h3>
                <p className="text-xs sm:text-sm text-neutral-200/90 leading-relaxed font-normal">
                  Select an enterprise organization above (Google, Microsoft, Meta, Amazon, Oracle) and click <span className="font-semibold text-white">“Run Readiness Assessment”</span> to generate your real-time 12-axis competency radar and gap remediation roadmap.
                </p>
              </div>

              {/* 3 Interactive Feature Tiles in Equal Sized Frosted Glass Boxes */}
              <div className="relative z-10 grid grid-cols-1 sm:grid-cols-3 gap-3.5 max-w-2xl mx-auto text-left pt-1 items-stretch">
                <div className="group rounded-2xl border border-white/15 bg-white/[0.07] hover:bg-white/[0.14] hover:border-white/30 backdrop-blur-md p-4 transition-all duration-200 hover:shadow-lg hover:shadow-black/30 h-full min-h-[148px] flex flex-col justify-start">
                  <div className="w-8 h-8 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center text-white mb-3 shadow-xs group-hover:scale-105 transition-transform shrink-0">
                    <Target className="h-4 w-4 text-white" />
                  </div>
                  <p className="text-xs font-bold text-white">12-Axis Calibration</p>
                  <p className="text-[11px] text-neutral-300 mt-1 leading-normal font-normal">
                    Evaluate COD, DSA, SYSD, CLOUD, SQL, AI, and OS proficiencies across verified benchmark levels.
                  </p>
                </div>

                <div className="group rounded-2xl border border-white/15 bg-white/[0.07] hover:bg-white/[0.14] hover:border-white/30 backdrop-blur-md p-4 transition-all duration-200 hover:shadow-lg hover:shadow-black/30 h-full min-h-[148px] flex flex-col justify-start">
                  <div className="w-8 h-8 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center text-white mb-3 shadow-xs group-hover:scale-105 transition-transform shrink-0">
                    <Activity className="h-4 w-4 text-white" />
                  </div>
                  <p className="text-xs font-bold text-white">Culture Vector Fit</p>
                  <p className="text-[11px] text-neutral-300 mt-1 leading-normal font-normal">
                    Cosine vector matching against company pace, remote cadence & team autonomy dynamics.
                  </p>
                </div>

                <div className="group rounded-2xl border border-white/15 bg-white/[0.07] hover:bg-white/[0.14] hover:border-white/30 backdrop-blur-md p-4 transition-all duration-200 hover:shadow-lg hover:shadow-black/30 h-full min-h-[148px] flex flex-col justify-start">
                  <div className="w-8 h-8 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center text-white mb-3 shadow-xs group-hover:scale-105 transition-transform shrink-0">
                    <Lightbulb className="h-4 w-4 text-white" />
                  </div>
                  <p className="text-xs font-bold text-white">Remediation Paths</p>
                  <p className="text-[11px] text-neutral-300 mt-1 leading-normal font-normal">
                    Targeted study topics curated to close your exact delta without LLM hallucinations.
                  </p>
                </div>
              </div>
            </SpotlightCard>
          )}
        </PageShell>
      </div>
    </div>
  );
}
