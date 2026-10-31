"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { PageWrapper } from "@/components/layout/PageWrapper";
import { JobDiscoveryAgent } from "@/components/talent-check/JobDiscoveryAgent";
import { ScoreCards } from "@/components/talent-check/ScoreCards";
import { CompanyLogo } from "@/components/talent-check/CompanyLogo";
import { Button } from "@/components/ui/button";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { CandidateProfile } from "@/types/apex";
import {
  Building2,
  Sparkles,
  Loader2,
  AlertCircle,
  ArrowRight,
  Target,
  ShieldCheck,
  TrendingUp,
  RefreshCw,
  User,
  HeartHandshake,
  BarChart3,
  Briefcase,
  CheckCircle2,
  Cpu,
  Layers,
  Compass,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

interface DiscoveryResult {
  rank: number;
  company_id: string;
  company_name: string;
  overall_readiness_score: number;
  skill_readiness_score: number;
  culture_fit_score: number;
  readiness_label: string;
  top_gap_categories: string[];
}

export default function TalentCheckPage() {
  const [profile, setProfile] = useState<CandidateProfile | null>(null);
  const [results, setResults] = useState<DiscoveryResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasRun, setHasRun] = useState(false);
  const [activeTab, setActiveTab] = useState<"benchmarks" | "job-discovery">("benchmarks");

  // Load candidate profile from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem("apex_profile");
      if (stored) {
        const parsed: CandidateProfile = JSON.parse(stored);
        setProfile(parsed);
      }
    } catch (err) {
      console.warn("Failed to read apex_profile from localStorage:", err);
    }
  }, []);

  const candidateName = profile?.name || "Candidate Profile";
  const skillsCount = Array.isArray(profile?.skills) ? profile.skills.length : 0;

  // Derive dynamic summary scorecard metrics
  const summaryScores = useMemo(() => {
    if (results.length > 0) {
      const top = results[0];
      const avgOverall = Math.round(
        results.reduce((sum, r) => sum + r.overall_readiness_score, 0) / results.length
      );
      const avgSkill = Math.round(
        results.reduce((sum, r) => sum + r.skill_readiness_score, 0) / results.length
      );
      const avgCulture = Math.round(
        results.reduce((sum, r) => sum + r.culture_fit_score, 0) / results.length
      );
      return {
        overall: top.overall_readiness_score || avgOverall,
        skill: top.skill_readiness_score || avgSkill,
        culture: top.culture_fit_score || avgCulture,
      };
    }

    // Default baseline derived from profile skills and experience
    const baseSkillScore = skillsCount > 0 ? Math.min(95, Math.max(45, skillsCount * 6 + 25)) : 72;
    const baseCultureScore = profile?.culture_preferences ? 91 : 88;
    const baseOverall = Math.round(baseSkillScore * 0.65 + baseCultureScore * 0.35);

    return {
      overall: baseOverall,
      skill: baseSkillScore,
      culture: baseCultureScore,
    };
  }, [results, profile, skillsCount]);

  // Score color helper using sleek neutral / emerald / amber palette (NO PINK, NO PURPLE)
  const getScoreColor = (score: number) => {
    if (score >= 75) {
      return {
        text: "text-emerald-700",
        badge: "bg-emerald-50 text-emerald-800 border-emerald-200/90",
        border: "border-emerald-200/90",
        rankBg: "bg-[#141414] text-white",
        barFill: "#10B981",
      };
    }
    if (score >= 55) {
      return {
        text: "text-amber-700",
        badge: "bg-amber-50 text-amber-800 border-amber-200/90",
        border: "border-amber-200/90",
        rankBg: "bg-neutral-800 text-white",
        barFill: "#F59E0B",
      };
    }
    return {
      text: "text-neutral-700",
      badge: "bg-neutral-100 text-neutral-800 border-neutral-300",
      border: "border-neutral-200/90",
      rankBg: "bg-neutral-700 text-white",
      barFill: "#71717A",
    };
  };

  const handleDiscover = async () => {
    if (!profile) return;
    setIsLoading(true);
    setError(null);

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
      const payload = {
        candidate_skills: profile.skills || [],
        culture_preferences: profile.culture_preferences || {},
      };

      const res = await fetch(`${apiUrl}/talent-check/discover`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errText = await res.text();
        throw new Error(errText || `Discovery failed with status ${res.status}`);
      }

      const data: DiscoveryResult[] = await res.json();
      const sorted = [...data].sort((a, b) => a.rank - b.rank);
      setResults(sorted);
      setHasRun(true);
      try {
        localStorage.setItem("apex_talent_check_done", "true");
        localStorage.setItem("apex_talent_check_results", JSON.stringify(sorted));
      } catch {
        // ignore storage errors
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to run company discovery");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-[var(--page-shell-bg)] text-[#141414] selection:bg-neutral-200 selection:text-black">
      {/* ── APEX GLOBAL SIDEBAR ── */}
      <Sidebar />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* ── APEX TOP HEADER BAR ── */}
        <Header />

        {/* ── APEX PAGE SHELL WRAPPER WITH PRECISE HEADING ── */}
        <PageWrapper
          title="Talent Benchmark & Company Match"
          subtitle="Evaluate candidate profile readiness against Tier-1 enterprise engineering bars, or deploy our live agent to discover matched roles."
          actions={
            hasRun && activeTab === "benchmarks" ? (
              <Button
                variant="outline"
                size="sm"
                onClick={handleDiscover}
                disabled={isLoading || !profile}
                className="gap-2 rounded-full border-neutral-200 text-xs font-semibold hover:bg-neutral-100 cursor-pointer shadow-2xs"
              >
                {isLoading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-[#141414]" />
                ) : (
                  <RefreshCw className="h-3.5 w-3.5 text-neutral-700" />
                )}
                <span>Re-run Discovery</span>
              </Button>
            ) : undefined
          }
        >
          <div className="space-y-6">
            {/* ── PLATFORM PILL & HIGHLIGHTS ROW ── */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-2 border-b border-[#E4E4E7]">
              <div className="inline-flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-neutral-100 border border-neutral-200/80 text-[10px] font-bold uppercase tracking-wider text-neutral-800">
                  TALENT INTELLIGENCE ENGINE
                </span>
                <span className="text-xs text-neutral-400">•</span>
                <span className="text-xs text-neutral-500 font-normal">
                  FAANG &amp; Enterprise Tier Evaluation
                </span>
              </div>

              {/* 3 Top-right capability pills */}
              <div className="flex flex-wrap items-center gap-3 text-xs text-neutral-600">
                <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-neutral-200 shadow-2xs">
                  <Cpu className="h-3.5 w-3.5 text-[#141414]" />
                  <span className="font-semibold text-[#141414]">RADIX Taxonomy:</span>
                  <span>12-Axis alignment</span>
                </div>
                <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-neutral-200 shadow-2xs">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#141414]" />
                  <span className="font-semibold text-[#141414]">Enterprise Bar:</span>
                  <span>FAANG standards</span>
                </div>
                <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-neutral-200 shadow-2xs">
                  <Compass className="h-3.5 w-3.5 text-[#141414]" />
                  <span className="font-semibold text-[#141414]">Live Crawler:</span>
                  <span>Active web openings</span>
                </div>
              </div>
            </div>

            {/* ── HERO CANDIDATE BENCHMARK SHOWCASE CARD ── */}
            {profile ? (
              <SpotlightCard
                variant="dark"
                spotlightColor="rgba(255, 255, 255, 0.12)"
                borderColor="rgba(255, 255, 255, 0.3)"
                className="relative overflow-hidden p-6 sm:p-8 rounded-3xl border border-white/15 text-white shadow-2xl shadow-black/35 group"
              >
                {/* Starry Night Mountain Background Film */}
                <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
                  <img
                    src="/images/scorecards-bg.jpg"
                    alt="Candidate Profile background"
                    className="w-full h-full object-cover filter brightness-[0.55] contrast-[1.2] group-hover:scale-102 transition-transform duration-700 ease-out"
                  />
                  <div className="absolute inset-0 bg-gradient-to-b from-[#080D18]/85 via-[#080D18]/70 to-[#080D18]/95" />
                  <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-white/10 via-transparent to-transparent opacity-60" />
                </div>

                {/* Card Content Wrapper */}
                <div className="relative z-1 space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-5">
                    <div className="flex items-start gap-4">
                      {/* Candidate Avatar / Initials Orb */}
                      <div className="w-14 h-14 rounded-2xl bg-white/10 border border-white/20 p-2.5 flex items-center justify-center shrink-0 backdrop-blur-md shadow-xs text-white font-black text-xl">
                        {candidateName
                          ? candidateName
                              .split(" ")
                              .map((n) => n[0])
                              .join("")
                              .slice(0, 2)
                              .toUpperCase()
                          : "CP"}
                      </div>

                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white">
                            {candidateName}
                          </h2>
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/10 border border-white/20 text-[10px] font-bold text-white backdrop-blur-md">
                            <ShieldCheck className="h-3 w-3 text-white" />
                            Verified Profile
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 mt-1.5 text-xs">
                          <span className="font-bold text-neutral-200 flex items-center gap-1.5">
                            <User className="h-3.5 w-3.5 text-neutral-300" />
                            <span>Active Talent Dossier</span>
                          </span>
                          <span className="text-neutral-400">·</span>
                          <span className="text-neutral-300 font-medium">
                            {skillsCount} competencies mapped to 12 RADIX disciplines
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Header Highlights Badges */}
                    <div className="flex flex-wrap items-center gap-2">
                      <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/15 border border-white/25 text-xs font-bold text-white shadow-2xs backdrop-blur-md">
                        <Layers className="h-3.5 w-3.5 text-white" />
                        <span>{skillsCount} Verified Skills</span>
                      </div>

                      {profile.experience_years !== undefined && (
                        <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/15 border border-white/25 text-xs font-bold text-white shadow-2xs backdrop-blur-md">
                          <Briefcase className="h-3.5 w-3.5 text-white" />
                          <span>{profile.experience_years} Years Experience</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Skills Tag Strip */}
                  {Array.isArray(profile.skills) && profile.skills.length > 0 && (
                    <div className="pt-2 border-t border-white/10">
                      <div className="flex items-center justify-between gap-2 mb-2.5">
                        <span className="text-[11px] font-semibold tracking-wider uppercase text-neutral-300">
                          Active Engineering Competencies ({profile.skills.length} Loaded)
                        </span>
                        <span className="text-[11px] text-neutral-400">
                          Calibrated for cross-company comparison
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {profile.skills.slice(0, 10).map((skill, idx) => (
                          <span
                            key={idx}
                            className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-medium text-white backdrop-blur-md transition"
                          >
                            <span>{skill.name}</span>
                            <span className="text-[10px] text-neutral-300 font-bold">
                              {Math.round((skill.confidence ?? 0.85) * 100)}%
                            </span>
                          </span>
                        ))}
                        {profile.skills.length > 10 && (
                          <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-xs text-neutral-300">
                            +{profile.skills.length - 10} more skills
                          </span>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Action bar inside the hero card */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/10">
                    <div className="flex items-center gap-2 text-xs text-neutral-300">
                      <Sparkles className="h-3.5 w-3.5 text-white" />
                      <span>Ready for cross-company benchmark comparison &amp; active discovery</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Link href="/resume-parser">
                        <button
                          type="button"
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-bold text-white transition cursor-pointer backdrop-blur-md"
                        >
                          <span>Update Profile</span>
                        </button>
                      </Link>

                      <Button
                        onClick={handleDiscover}
                        disabled={isLoading}
                        className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white hover:bg-neutral-100 text-neutral-900 text-xs font-bold shadow-md transition cursor-pointer"
                      >
                        {isLoading ? (
                          <>
                            <Loader2 className="h-3.5 w-3.5 animate-spin text-neutral-900" />
                            <span>Analyzing...</span>
                          </>
                        ) : (
                          <>
                            <span>Run Cross Benchmark</span>
                            <ArrowRight className="h-3.5 w-3.5 text-neutral-900" />
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                </div>
              </SpotlightCard>
            ) : (
              <SpotlightCard className="p-6 rounded-3xl bg-neutral-50/80 border border-neutral-200/90 shadow-xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-3.5">
                    <div className="w-11 h-11 rounded-2xl bg-neutral-100 border border-neutral-200 text-[#141414] flex items-center justify-center shrink-0 shadow-2xs font-bold">
                      <AlertCircle className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-[#141414]">
                        Upload your resume first to run cross-company benchmark
                      </h3>
                      <p className="text-xs text-neutral-500 mt-0.5 max-w-xl">
                        Company Discovery evaluates your verified skills and culture preferences against benchmarks across top engineering employers.
                      </p>
                    </div>
                  </div>
                  <Link href="/resume-parser">
                    <Button className="rounded-full bg-[#141414] hover:bg-black text-white text-xs font-bold gap-2 shadow-xs shrink-0 px-5 py-2.5 cursor-pointer">
                      <span>Go to Resume Parser</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Button>
                  </Link>
                </div>
              </SpotlightCard>
            )}

            {/* ── 3 DARK SCORECARD METRICS (OVERALL READINESS, TECHNICAL COMPETENCY, CULTURE VECTOR FIT) ── */}
            <ScoreCards
              overallScore={summaryScores.overall}
              skillScore={summaryScores.skill}
              cultureScore={summaryScores.culture}
            />

            {/* ── MODE SWITCHER TABS (Zero Pink, Zero Purple) ── */}
            <div className="flex items-center gap-1.5 p-1 bg-neutral-100 rounded-full border border-neutral-200/90 w-fit shadow-2xs">
              <button
                type="button"
                onClick={() => setActiveTab("benchmarks")}
                className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  activeTab === "benchmarks"
                    ? "bg-[#141414] text-white shadow-xs"
                    : "text-neutral-600 hover:text-black"
                }`}
              >
                <Building2 className="h-3.5 w-3.5" />
                <span>Company Benchmarks</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("job-discovery")}
                className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  activeTab === "job-discovery"
                    ? "bg-[#141414] text-white shadow-xs"
                    : "text-neutral-600 hover:text-black"
                }`}
              >
                <Briefcase className="h-3.5 w-3.5" />
                <span>Active Job Discovery &amp; Match Agent</span>
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                    activeTab === "job-discovery"
                      ? "bg-white/20 text-white"
                      : "bg-emerald-100 text-emerald-800"
                  }`}
                >
                  Live
                </span>
              </button>
            </div>

            {/* ── TAB CONTENT ── */}
            {activeTab === "job-discovery" ? (
              /* ── Job Discovery Agent Tab ── */
              <JobDiscoveryAgent profile={profile} />
            ) : (
              <>
                {/* ── Company Benchmarks Tab ── */}

                {/* Pre-Run State: Enterprise Showcase */}
                {!hasRun && (
                  <SpotlightCard className="p-8 sm:p-10 rounded-3xl bg-white border border-[#E4E4E7] shadow-xs text-center space-y-6">
                    {/* Enterprise Company Logos Strip */}
                    <div className="flex items-center justify-center gap-4 sm:gap-6 flex-wrap">
                      {["google", "microsoft", "meta", "amazon", "oracle"].map((company) => (
                        <div
                          key={company}
                          className="w-12 h-12 rounded-2xl bg-neutral-50 border border-neutral-200/80 p-2.5 flex items-center justify-center shadow-2xs hover:scale-105 transition-transform"
                          title={company.toUpperCase()}
                        >
                          <CompanyLogo companyId={company} className="w-6 h-6 object-contain" />
                        </div>
                      ))}
                    </div>

                    <div className="max-w-xl mx-auto space-y-2">
                      <h3 className="text-lg sm:text-xl font-black text-[#141414] tracking-tight">
                        Instant Cross-Company Benchmark
                      </h3>
                      <p className="text-xs sm:text-sm text-neutral-500 font-normal leading-relaxed">
                        Concurrently benchmark your technical depth against Google L5, Microsoft L63, Meta E5, Amazon L6, and Oracle IC4 standards to determine your highest readiness tier.
                      </p>
                    </div>

                    <div className="flex flex-col items-center gap-2 pt-2">
                      <Button
                        onClick={handleDiscover}
                        disabled={isLoading || !profile}
                        size="lg"
                        className="rounded-full bg-[#141414] hover:bg-black text-white font-bold px-8 py-3.5 h-auto text-sm shadow-md gap-2.5 disabled:opacity-50 cursor-pointer active:scale-98 transition-all"
                      >
                        {isLoading ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin text-white" />
                            <span>Discovering Best Matches...</span>
                          </>
                        ) : (
                          <>
                            <Sparkles className="h-4 w-4 text-white" />
                            <span>Discover My Best Companies</span>
                          </>
                        )}
                      </Button>

                      {!profile && (
                        <p className="text-[11px] text-neutral-400">
                          Resume profile required before running discovery
                        </p>
                      )}
                    </div>
                  </SpotlightCard>
                )}

                {/* Error Message */}
                {error && (
                  <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium flex items-center gap-2">
                    <AlertCircle className="h-4 w-4 shrink-0 text-red-500" />
                    <span>{error}</span>
                  </div>
                )}

                {/* Ranked Company Cards Grid */}
                {results.length > 0 && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between pb-2 border-b border-neutral-200/80">
                      <div className="flex items-center gap-2">
                        <Building2 className="h-4 w-4 text-[#141414]" />
                        <h2 className="text-sm font-bold text-[#141414] uppercase tracking-wider">
                          Ranked Target Matches ({results.length} Organizations)
                        </h2>
                      </div>
                      <span className="text-xs text-neutral-500 font-medium">
                        Calibrated by weighted composite readiness
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {results.map((comp) => {
                        const color = getScoreColor(comp.overall_readiness_score);
                        return (
                          <SpotlightCard
                            key={comp.company_id}
                            className={`p-6 rounded-3xl bg-white border ${color.border} shadow-xs flex flex-col justify-between transition-all hover:shadow-md relative overflow-hidden group`}
                          >
                            <div>
                              {/* Top Row: Rank Badge & Readiness Pill */}
                              <div className="flex items-center justify-between mb-4">
                                <span
                                  className={`w-8 h-8 rounded-xl ${color.rankBg} flex items-center justify-center text-xs font-black shadow-xs`}
                                >
                                  #{comp.rank}
                                </span>
                                <span
                                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${color.badge}`}
                                >
                                  {comp.readiness_label || "Evaluated"}
                                </span>
                              </div>

                              {/* Company Header with Vector Logo */}
                              <div className="flex items-center gap-3 mb-4">
                                <div className="w-10 h-10 rounded-xl bg-neutral-50 border border-neutral-200/80 p-2 flex items-center justify-center shrink-0 shadow-2xs">
                                  <CompanyLogo
                                    companyId={comp.company_id || comp.company_name}
                                    className="w-5 h-5 object-contain"
                                  />
                                </div>
                                <div className="min-w-0">
                                  <h3 className="text-base font-bold text-[#141414] truncate">
                                    {comp.company_name}
                                  </h3>
                                  <p className="text-[11px] text-neutral-400 font-normal">
                                    Enterprise Benchmark
                                  </p>
                                </div>
                              </div>

                              {/* Overall Score Box */}
                              <div className="mb-4 p-3.5 rounded-2xl bg-neutral-50/70 border border-neutral-100 flex items-baseline justify-between">
                                <span className="text-xs text-neutral-500 font-semibold">
                                  Overall Readiness
                                </span>
                                <div className="flex items-baseline gap-1">
                                  <span className={`text-2xl font-black tracking-tight ${color.text}`}>
                                    {Math.round(comp.overall_readiness_score)}%
                                  </span>
                                  <span className="text-[11px] font-medium text-neutral-400">
                                    aligned
                                  </span>
                                </div>
                              </div>

                              {/* Sub-Scores: Skill Readiness + Culture Fit */}
                              <div className="grid grid-cols-2 gap-2.5 mb-4">
                                <div className="p-3 rounded-2xl bg-neutral-50 border border-neutral-200/80">
                                  <div className="flex items-center gap-1.5 text-[11px] text-neutral-700 font-bold mb-0.5">
                                    <Target className="h-3 w-3 text-[#141414]" />
                                    <span>Skill Match</span>
                                  </div>
                                  <span className="text-base font-black text-[#141414]">
                                    {Math.round(comp.skill_readiness_score)}%
                                  </span>
                                </div>

                                <div className="p-3 rounded-2xl bg-neutral-50 border border-neutral-200/80">
                                  <div className="flex items-center gap-1.5 text-[11px] text-neutral-700 font-bold mb-0.5">
                                    <HeartHandshake className="h-3 w-3 text-[#141414]" />
                                    <span>Culture Fit</span>
                                  </div>
                                  <span className="text-base font-black text-[#141414]">
                                    {Math.round(comp.culture_fit_score)}%
                                  </span>
                                </div>
                              </div>
                            </div>

                            {/* Top Gap Categories */}
                            <div className="pt-3 border-t border-neutral-100">
                              <p className="text-[10px] uppercase font-bold text-neutral-400 tracking-wider mb-2">
                                Top Alignment Gaps
                              </p>
                              {comp.top_gap_categories && comp.top_gap_categories.length > 0 ? (
                                <div className="flex flex-wrap gap-1.5">
                                  {comp.top_gap_categories.slice(0, 3).map((gap, i) => (
                                    <span
                                      key={i}
                                      className="inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-neutral-100 text-neutral-700 border border-neutral-200/70"
                                    >
                                      {gap}
                                    </span>
                                  ))}
                                </div>
                              ) : (
                                <span className="text-[11px] text-emerald-700 font-semibold flex items-center gap-1">
                                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                                  <span>No major skill deficits detected</span>
                                </span>
                              )}
                            </div>
                          </SpotlightCard>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Comparison Bar Chart (Clean Monochrome / Emerald - Zero Pink/Purple) */}
                {results.length > 0 && (
                  <SpotlightCard className="p-6 sm:p-8 rounded-3xl bg-white border border-[#E4E4E7] shadow-xs space-y-5">
                    <div className="flex items-center justify-between pb-3 border-b border-neutral-100">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-xl bg-neutral-100 border border-neutral-200 flex items-center justify-center text-[#141414] shadow-2xs">
                          <BarChart3 className="h-4 w-4" />
                        </div>
                        <div>
                          <h3 className="text-sm sm:text-base font-bold text-[#141414] tracking-tight">
                            Cross-Company Benchmark Comparison
                          </h3>
                          <p className="text-xs text-neutral-500 font-normal">
                            Compare technical skill readiness vs organizational culture fit across all target employers
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="w-full pt-2">
                      <ResponsiveContainer width="100%" height={320}>
                        <BarChart
                          data={results}
                          margin={{ top: 15, right: 20, left: -10, bottom: 5 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F4F4F5" />
                          <XAxis
                            dataKey="company_name"
                            tick={{ fontSize: 12, fill: "#141414", fontWeight: 600 }}
                            axisLine={{ stroke: "#E4E4E7" }}
                            tickLine={false}
                          />
                          <YAxis
                            domain={[0, 100]}
                            tick={{ fontSize: 11, fill: "#71717A" }}
                            unit="%"
                            axisLine={false}
                            tickLine={false}
                          />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: "#141414",
                              borderColor: "#27272A",
                              borderRadius: "1rem",
                              color: "#FFFFFF",
                              fontSize: "12px",
                              boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.25)",
                            }}
                            itemStyle={{ color: "#FFFFFF" }}
                            formatter={(val: number) => [`${Math.round(val)}%`, ""]}
                          />
                          <Legend
                            verticalAlign="top"
                            align="right"
                            wrapperStyle={{ paddingBottom: 15, fontSize: "12px", fontWeight: 600 }}
                          />
                          <Bar
                            dataKey="skill_readiness_score"
                            name="Skill Readiness"
                            fill="#18181B"
                            radius={[6, 6, 0, 0]}
                            maxBarSize={44}
                          />
                          <Bar
                            dataKey="culture_fit_score"
                            name="Culture Fit"
                            fill="#10B981"
                            radius={[6, 6, 0, 0]}
                            maxBarSize={44}
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </SpotlightCard>
                )}
              </>
            )}
          </div>
        </PageWrapper>
      </div>
    </div>
  );
}
