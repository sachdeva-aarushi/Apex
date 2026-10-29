"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { PageShell } from "@/components/layout/PageShell";
import { CompactStepper } from "@/components/skill-match/CompactStepper";
import { SemanticSimilarityBar } from "@/components/skill-match/SemanticSimilarityBar";
import { RemediationRoadmapCards } from "@/components/skill-match/RemediationRoadmapCards";
import { SkillMatchSkeleton } from "@/components/skill-match/SkillMatchSkeleton";
import { ProfileReadinessRing } from "@/components/dashboard/ProfileReadinessRing";
import { MATCHING_CONFIG } from "@/config/matching";
import { api } from "@/lib/api";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Skill, SkillMatchResult, CompanyOption } from "@/types/apex";
import {
  Sparkles,
  Loader2,
  AlertCircle,
  Building2,
  Briefcase,
  Layers,
  CheckCircle2,
  Lock,
  ArrowRight,
  RefreshCw,
  Cpu,
} from "lucide-react";

const BENCHMARK_COMPANY_SKILLS: Record<string, Skill[]> = {
  google: [
    { name: "Python", category: "COD", confidence: 1.0 },
    { name: "Distributed Systems", category: "SYSD", confidence: 1.0 },
    { name: "Kubernetes", category: "CLOUD", confidence: 1.0 },
    { name: "Algorithms", category: "DSA", confidence: 1.0 },
    { name: "System Design", category: "SYSD", confidence: 1.0 },
    { name: "Go", category: "COD", confidence: 1.0 },
    { name: "Computer Networking", category: "NETW", confidence: 1.0 },
    { name: "Operating Systems", category: "OS", confidence: 1.0 },
  ],
  microsoft: [
    { name: "C#", category: "COD", confidence: 1.0 },
    { name: "Azure", category: "CLOUD", confidence: 1.0 },
    { name: "REST APIs", category: "SWE", confidence: 1.0 },
    { name: "SQL", category: "SQL", confidence: 1.0 },
    { name: "Object-Oriented Design", category: "OOD", confidence: 1.0 },
    { name: "CI/CD", category: "SWE", confidence: 1.0 },
    { name: "Algorithms", category: "DSA", confidence: 1.0 },
  ],
  oracle: [
    { name: "Java", category: "COD", confidence: 1.0 },
    { name: "SQL", category: "SQL", confidence: 1.0 },
    { name: "OCI", category: "CLOUD", confidence: 1.0 },
    { name: "REST APIs", category: "SWE", confidence: 1.0 },
    { name: "Linux", category: "OS", confidence: 1.0 },
    { name: "Computer Networking", category: "NETW", confidence: 1.0 },
    { name: "Object-Oriented Design", category: "OOD", confidence: 1.0 },
  ],
  amazon: [
    { name: "Java", category: "COD", confidence: 1.0 },
    { name: "AWS", category: "CLOUD", confidence: 1.0 },
    { name: "Distributed Systems", category: "SYSD", confidence: 1.0 },
    { name: "DynamoDB", category: "SQL", confidence: 1.0 },
    { name: "Algorithms", category: "DSA", confidence: 1.0 },
    { name: "System Design", category: "SYSD", confidence: 1.0 },
    { name: "Object-Oriented Design", category: "OOD", confidence: 1.0 },
  ],
  meta: [
    { name: "Python", category: "COD", confidence: 1.0 },
    { name: "C++", category: "COD", confidence: 1.0 },
    { name: "Distributed Systems", category: "SYSD", confidence: 1.0 },
    { name: "Algorithms", category: "DSA", confidence: 1.0 },
    { name: "System Design", category: "SYSD", confidence: 1.0 },
    { name: "GraphQL", category: "SWE", confidence: 1.0 },
    { name: "Machine Learning", category: "AI", confidence: 1.0 },
  ],
};

export default function SkillMatchPage() {
  const { candidateId: authCandidateId } = useAuth();
  const [candidateId, setCandidateId] = useState(authCandidateId || "demo-candidate-123e4567-e89b");

  // Profile Calibration State (Loaded from localStorage/state with real values)
  const [storedProfile, setStoredProfile] = useState<Record<string, unknown> | null>(null);
  const [customJd, setCustomJd] = useState<{ job_title?: string; company_name?: string; skills?: Skill[] } | null>(null);

  // Target Role Selection
  const [selectedTargetId, setSelectedTargetId] = useState<string>("google");

  // Matching Execution State (Only set after explicit user action)
  const [result, setResult] = useState<SkillMatchResult | null>(null);
  const [isMatching, setIsMatching] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  // Fetch target benchmark companies from API
  const { data: companiesData, isLoading: isLoadingCompanies } = useQuery<CompanyOption[], Error>({
    queryKey: ["companies"],
    queryFn: () => api.getCompanies(),
  });

  const companiesList = companiesData && companiesData.length > 0
    ? companiesData
    : [
        { company_id: "google", company_name: "Google LLC" },
        { company_id: "microsoft", company_name: "Microsoft Corporation" },
        { company_id: "oracle", company_name: "Oracle Corporation" },
        { company_id: "amazon", company_name: "Amazon.com Inc" },
        { company_id: "meta", company_name: "Meta Platforms Inc" },
      ];

  useEffect(() => {
    const cid = localStorage.getItem("apex_candidate_id");
    if (cid) setCandidateId(cid);

    try {
      const raw = localStorage.getItem("apex_profile");
      if (raw) setStoredProfile(JSON.parse(raw));

      const rawJd = localStorage.getItem("apex_last_jd");
      if (rawJd) setCustomJd(JSON.parse(rawJd));
    } catch {
      // ignore JSON parse error
    }
  }, []);

  // Compute real profile calibration percentage
  const profileObj = storedProfile as any;
  const candidateSkills: Skill[] = Array.isArray(profileObj?.skills) ? profileObj.skills : [];
  const hasSkills = candidateSkills.length > 0;
  const hasName = Boolean(profileObj?.name || profileObj?.contact_info?.name);
  const hasSummary = Boolean(profileObj?.summary);
  const hasExp =
    (Array.isArray(profileObj?.work_experience) && profileObj.work_experience.length > 0) ||
    (typeof profileObj?.experience_years === "number" && profileObj.experience_years > 0);

  const completedPillarsCount = [hasSkills, hasName, hasSummary, hasExp].filter(Boolean).length;
  const profileCalibration = Math.round((completedPillarsCount / 4) * 100);

  // Gated condition: profile calibration is 0% or candidate skills are missing
  const isGated = profileCalibration === 0 || !hasSkills;

  // Resolve target company name and role title
  const isCustomSelected = selectedTargetId === "custom" && Boolean(customJd);
  const currentCompanyObj = companiesList.find((c) => c.company_id === selectedTargetId) || companiesList[0];
  const companyDisplayName = isCustomSelected
    ? customJd?.company_name || "Custom Upload"
    : currentCompanyObj.company_name;
  const roleDisplayName = isCustomSelected
    ? customJd?.job_title || "Target Software Engineer"
    : "Software Engineer Benchmark";

  const handleRunMatch = async () => {
    if (isGated) return;

    setIsMatching(true);
    setActionError(null);

    try {
      // Determine JD skills from custom upload or benchmark company mapping
      let targetJdSkills: Skill[] = [];
      if (isCustomSelected && customJd?.skills && customJd.skills.length > 0) {
        targetJdSkills = customJd.skills;
      } else {
        targetJdSkills = BENCHMARK_COMPANY_SKILLS[selectedTargetId] || BENCHMARK_COMPANY_SKILLS.google;
      }

      const matchRes = await api.runSkillMatch(candidateSkills, targetJdSkills, candidateId);
      setResult(matchRes);
    } catch (err: any) {
      console.error("Skill Match API call failed:", err);
      setActionError("Couldn't reach the matching service. Verify that the backend is active at http://localhost:8000.");
    } finally {
      setIsMatching(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-[var(--page-shell-bg)] text-[#141414] dark:text-neutral-100 selection:bg-neutral-200 selection:text-black">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <Header />

        <PageShell
          title="Skill Match"
          subtitle="Evaluate candidate competency alignment against target benchmark requirements via two-pass canonical and semantic vector projection."
          actions={
            !isGated ? (
              <Button
                onClick={handleRunMatch}
                disabled={isMatching}
                className="gap-2 bg-[#141414] hover:bg-neutral-800 text-white shadow-xs h-10 px-5 font-semibold rounded-full text-xs sm:text-sm transition-all active:scale-95 disabled:opacity-50 dark:bg-white dark:text-[#141414] dark:hover:bg-neutral-200"
                aria-label="Run Semantic Alignment"
              >
                {isMatching ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin text-current" />
                    <span>Computing Alignment...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    <span>Run Semantic Alignment</span>
                  </>
                )}
              </Button>
            ) : (
              <Link href="/profile">
                <Button
                  variant="outline"
                  className="gap-2 text-xs font-semibold rounded-full border-neutral-300 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800"
                >
                  <Lock className="h-3.5 w-3.5" />
                  <span>Complete Profile to Run</span>
                </Button>
              </Link>
            )
          }
        >
          <div className="space-y-6">
            {/* ── 1. COMPACT TARGET ROLE CONTROL CARD ───────────────────────── */}
            <div className="rounded-2xl border border-[#E4E4E7] bg-white p-5 sm:p-6 shadow-xs space-y-4 dark:border-neutral-800 dark:bg-neutral-900">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                <div className="space-y-2 flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 dark:text-neutral-500">
                      Target Benchmark Role
                    </span>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300 border border-neutral-200 dark:border-neutral-700">
                      API Sourced
                    </span>
                  </div>

                  {/* Accessible Keyboard-Navigable Dropdown populated from API */}
                  <div className="w-full max-w-xl">
                    <label htmlFor="target-role-select" className="sr-only">
                      Select Target Role
                    </label>
                    <select
                      id="target-role-select"
                      value={selectedTargetId}
                      onChange={(e) => {
                        setSelectedTargetId(e.target.value);
                        setResult(null); // Reset result view on role change
                      }}
                      disabled={isMatching}
                      className="bg-[#F4F4F5] dark:bg-neutral-800 border border-[#E4E4E7] dark:border-neutral-700 text-[#141414] dark:text-white font-medium rounded-xl px-4 h-11 text-xs sm:text-sm w-full transition-all focus:border-neutral-900 focus:ring-1 focus:ring-black dark:focus:border-white dark:focus:ring-white outline-none cursor-pointer"
                    >
                      {customJd && (
                        <option value="custom" className="bg-white dark:bg-neutral-900 text-[#141414] dark:text-white">
                          Custom Upload: {customJd.job_title || "Analyzed JD"} ({customJd.company_name || "Enterprise"})
                        </option>
                      )}
                      {companiesList.map((company) => (
                        <option
                          key={company.company_id}
                          value={company.company_id}
                          className="bg-white dark:bg-neutral-900 text-[#141414] dark:text-white"
                        >
                          {company.company_name} — Software Engineer Benchmark
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Factual Info Chips for Company, Role, and Pipeline */}
                  <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-neutral-100 text-[#141414] border border-neutral-200 dark:bg-neutral-800 dark:text-neutral-200 dark:border-neutral-700 font-medium">
                      <Building2 className="h-3.5 w-3.5 text-neutral-500" />
                      <span>
                        Company: <strong>{companyDisplayName}</strong>
                      </span>
                    </span>

                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-neutral-100 text-[#141414] border border-neutral-200 dark:bg-neutral-800 dark:text-neutral-200 dark:border-neutral-700 font-medium">
                      <Briefcase className="h-3.5 w-3.5 text-neutral-500" />
                      <span>
                        Role: <strong>{roleDisplayName}</strong>
                      </span>
                    </span>

                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-neutral-100 text-neutral-700 border border-neutral-200 dark:bg-neutral-800 dark:text-neutral-300 dark:border-neutral-700">
                      <Layers className="h-3.5 w-3.5 text-neutral-400" />
                      <span>Two-Pass Pipeline (Exact + Vector)</span>
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* ── 2. COMPACT STEPPER ────────────────────────────────────────── */}
            <CompactStepper />

            {/* ── 3. STATE HANDLING: GATED, LOADING, ERROR, EMPTY, SUCCESS ──── */}

            {/* GATED STATE: Profile Calibration is 0% or Skills Missing */}
            {isGated && (
              <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-6 sm:p-8 dark:border-amber-900/60 dark:bg-amber-950/20 text-center space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-800 dark:bg-amber-900/60 dark:text-amber-300 flex items-center justify-center mx-auto shadow-xs">
                  <Lock className="h-6 w-6" />
                </div>
                <div className="space-y-1.5 max-w-md mx-auto">
                  <h3 className="text-base font-bold text-amber-950 dark:text-amber-200">
                    Complete your profile to run matching
                  </h3>
                  <p className="text-xs text-amber-800/90 dark:text-amber-300/80 leading-relaxed font-normal">
                    Your candidate profile has 0% readiness signals. Upload a resume or configure self-assessed technical skills to evaluate alignment against enterprise benchmarks.
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                  <Link href="/profile">
                    <Button className="gap-2 bg-[#141414] text-white hover:bg-neutral-800 dark:bg-white dark:text-[#141414] rounded-full text-xs px-5 h-9 font-semibold">
                      <span>Calibrate Profile</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Button>
                  </Link>
                  <Link href="/resume-parser">
                    <Button variant="outline" className="text-xs rounded-full border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-200 hover:bg-amber-100/70 h-9">
                      Upload Resume
                    </Button>
                  </Link>
                </div>
              </div>
            )}

            {/* LOADING STATE: Skeleton Shimmer Placeholders */}
            {!isGated && isMatching && <SkillMatchSkeleton />}

            {/* ERROR STATE: Displayed strictly inside results area after user action */}
            {!isGated && !isMatching && actionError && (
              <div className="rounded-2xl border border-red-200 bg-red-50/60 p-5 dark:border-red-900/60 dark:bg-red-950/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-fadeIn">
                <div className="flex items-start gap-3">
                  <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-xs font-bold text-red-950 dark:text-red-200">
                      Alignment Service Notice
                    </h4>
                    <p className="text-xs text-red-800 dark:text-red-300 mt-0.5">
                      {actionError}
                    </p>
                  </div>
                </div>
                <Button
                  onClick={handleRunMatch}
                  variant="outline"
                  size="sm"
                  className="gap-2 rounded-full border-red-200 dark:border-red-800 text-xs font-semibold hover:bg-red-100/50 self-start sm:self-auto shrink-0"
                >
                  <RefreshCw className="h-3 w-3" />
                  <span>Retry</span>
                </Button>
              </div>
            )}

            {/* EMPTY STATE: Before the first run, clean CTA (no duplicate button) */}
            {!isGated && !isMatching && !actionError && !result && (
              <div className="rounded-2xl border border-[#E4E4E7] bg-white p-8 sm:p-12 text-center space-y-4 dark:border-neutral-800 dark:bg-neutral-900 shadow-xs">
                <div className="w-14 h-14 rounded-2xl bg-neutral-100 text-[#141414] dark:bg-neutral-800 dark:text-white flex items-center justify-center mx-auto shadow-xs border border-neutral-200 dark:border-neutral-700">
                  <Cpu className="h-6 w-6" />
                </div>
                <div className="space-y-1.5 max-w-lg mx-auto">
                  <h3 className="text-base font-bold text-[#141414] dark:text-white tracking-tight">
                    Ready to Run Two-Pass Semantic Alignment
                  </h3>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed font-normal">
                    Select a target benchmark role above and click <strong>&quot;Run Semantic Alignment&quot;</strong> in the top header to project your calibrated skills against requirements.
                  </p>
                </div>
                <div className="pt-2 text-[11px] text-neutral-400 dark:text-neutral-500 flex items-center justify-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-neutral-600 dark:text-neutral-400" />
                  <span>{candidateSkills.length} Candidate Skills Ready in Profile</span>
                </div>
              </div>
            )}

            {/* SUCCESS STATE: Results Area */}
            {!isGated && !isMatching && result && (
              <div className="space-y-6 animate-fadeIn">
                {/* ── TWO-COLUMN RESULTS COMPOSITION ──────────────────────── */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  {/* Left Column: Role Summary + Profile Readiness */}
                  <div className="lg:col-span-5 space-y-4">
                    {/* Role Benchmark Summary Card */}
                    <div className="rounded-2xl border border-[#E4E4E7] bg-white p-5 shadow-xs space-y-4 dark:border-neutral-800 dark:bg-neutral-900">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 dark:text-neutral-500">
                          Selected Benchmark
                        </span>
                        <h3 className="text-base font-bold text-[#141414] dark:text-white truncate mt-0.5">
                          {companyDisplayName}
                        </h3>
                        <p className="text-xs text-neutral-500 dark:text-neutral-400">
                          {roleDisplayName}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-neutral-100 dark:border-neutral-800 space-y-2 text-xs">
                        <div className="flex justify-between py-1 border-b border-neutral-100 dark:border-neutral-800">
                          <span className="text-neutral-500">Required Skills Evaluated</span>
                          <span className="font-semibold text-[#141414] dark:text-white">
                            {result.total_jd_skills}
                          </span>
                        </div>
                        <div className="flex justify-between py-1 border-b border-neutral-100 dark:border-neutral-800">
                          <span className="text-neutral-500">Skills Aligned</span>
                          <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                            {result.total_matched}
                          </span>
                        </div>
                        <div className="flex justify-between py-1">
                          <span className="text-neutral-500">Competency Deficits</span>
                          <span className="font-semibold text-amber-700 dark:text-amber-400">
                            {result.missing_skills.length}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Profile Readiness (Reusing Dashboard Score Ring) */}
                    <div className="rounded-2xl border border-[#E4E4E7] bg-white p-5 shadow-xs space-y-4 dark:border-neutral-800 dark:bg-neutral-900">
                      <div className="flex items-center gap-4">
                        {/* Real score ring fed by actual profile calibration */}
                        <ProfileReadinessRing percentage={profileCalibration} size="md" />

                        <div className="min-w-0 flex-1 space-y-1">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 dark:text-neutral-500 block">
                            Candidate Profile
                          </span>
                          <h4 className="text-sm font-bold text-[#141414] dark:text-white">
                            Readiness Calibration
                          </h4>
                          <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-snug">
                            {completedPillarsCount} of 4 profile pillars calibrated with active signals.
                          </p>
                        </div>
                      </div>

                      <div className="pt-3 border-t border-neutral-100 dark:border-neutral-800 flex justify-between items-center text-xs">
                        <span className="text-neutral-500">Calibrated Skills</span>
                        <span className="font-semibold text-[#141414] dark:text-white">
                          {candidateSkills.length} Ingested
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Overall Match Result, Chips, Semantic Similarity Bar */}
                  <div className="lg:col-span-7 space-y-5">
                    {/* Overall Match Result Card */}
                    <div className="rounded-2xl border border-[#E4E4E7] bg-white p-6 shadow-xs space-y-4 dark:border-neutral-800 dark:bg-neutral-900">
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                        <div>
                          <span className="text-[10px] uppercase font-bold tracking-wider text-neutral-400 dark:text-neutral-500 block">
                            Overall Match Result
                          </span>
                          <div className="flex items-baseline gap-3 mt-1">
                            <h2 className="text-3xl sm:text-4xl font-black text-[#141414] dark:text-white tracking-tight">
                              {Math.round(result.overall_match_score)}%
                            </h2>
                            <span className="text-xs font-bold uppercase tracking-wider text-neutral-800 dark:text-neutral-200 bg-neutral-100 dark:bg-neutral-800 px-3 py-1 rounded-full border border-neutral-200 dark:border-neutral-700">
                              {result.match_label || "Calculated"}
                            </span>
                          </div>
                        </div>

                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-xs font-semibold text-[#141414] dark:text-neutral-200 self-start sm:self-auto">
                          <CheckCircle2 className="h-3.5 w-3.5 text-neutral-800 dark:text-neutral-200" />
                          <span>
                            {result.total_matched} of {result.total_jd_skills} Skills Aligned
                          </span>
                        </span>
                      </div>

                      {/* Matched Skills as Green Chips */}
                      <div className="space-y-2 pt-2 border-t border-neutral-100 dark:border-neutral-800">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 dark:text-neutral-500 block">
                          Verified Matches ({result.matched_skills.length})
                        </span>
                        {result.matched_skills.length > 0 ? (
                          <div className="flex flex-wrap gap-2">
                            {result.matched_skills.map((skill, i) => (
                              <span
                                key={i}
                                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200"
                              >
                                <CheckCircle2 className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                                <span>{skill.name}</span>
                                {skill.confidence !== undefined && (
                                  <span className="text-[10px] opacity-75 font-mono">
                                    {Math.round(skill.confidence * 100)}%
                                  </span>
                                )}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <p className="text-xs text-neutral-500">No overlapping competencies detected.</p>
                        )}
                      </div>

                      {/* Gaps as Amber Chips */}
                      <div className="space-y-2 pt-2 border-t border-neutral-100 dark:border-neutral-800">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 dark:text-neutral-500 block">
                          Identified Deficits ({result.missing_skills.length})
                        </span>
                        {result.missing_skills.length > 0 ? (
                          <div className="flex flex-wrap gap-2">
                            {result.missing_skills.map((skill, i) => (
                              <span
                                key={i}
                                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200"
                              >
                                <AlertCircle className="h-3 w-3 text-amber-600 dark:text-amber-400" />
                                <span>{skill.name}</span>
                              </span>
                            ))}
                          </div>
                        ) : (
                          <p className="text-xs text-neutral-500">Zero deficit gaps detected.</p>
                        )}
                      </div>
                    </div>

                    {/* Semantic Matches with Similarity Bar & Marker at 0.72 */}
                    <SemanticSimilarityBar
                      matchedSkills={result.matched_skills}
                      threshold={MATCHING_CONFIG.SEMANTIC_SIMILARITY_THRESHOLD}
                    />
                  </div>
                </div>

                {/* ── BELOW: REMEDIATION ROADMAP AS SMALL CARDS ───────────── */}
                <RemediationRoadmapCards
                  missingSkills={result.missing_skills}
                  studyTopics={result.study_topics}
                />
              </div>
            )}
          </div>
        </PageShell>
      </div>
    </div>
  );
}
