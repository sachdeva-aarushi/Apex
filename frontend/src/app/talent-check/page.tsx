"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { PageShell } from "@/components/layout/PageShell";
import { ReadinessRadar } from "@/components/talent-check/ReadinessRadar";
import { JobDiscoveryAgent } from "@/components/talent-check/JobDiscoveryAgent";
import { Button } from "@/components/ui/button";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { CandidateProfile, Skill, CulturePreferences } from "@/types/apex";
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

  const candidateName =
    profile?.name || "Candidate";
  const skillsCount = Array.isArray(profile?.skills) ? profile.skills.length : 0;

  // Score color helper
  const getScoreColor = (score: number) => {
    if (score >= 75) {
      return {
        text: "text-emerald-700",
        badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
        border: "border-emerald-200/80",
        rankBg: "bg-emerald-600 text-white",
      };
    }
    if (score >= 55) {
      return {
        text: "text-amber-700",
        badge: "bg-amber-50 text-amber-700 border-amber-200",
        border: "border-amber-200/80",
        rankBg: "bg-amber-600 text-white",
      };
    }
    return {
      text: "text-rose-700",
      badge: "bg-rose-50 text-rose-700 border-rose-200",
      border: "border-rose-200/80",
      rankBg: "bg-rose-600 text-white",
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
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to run company discovery");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-[var(--page-shell-bg)] text-[#141414] selection:bg-rose-200 selection:text-black">
      <Sidebar />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header />

        <PageShell
          title={activeTab === "benchmarks" ? "Company Discovery" : "Job Discovery & Match Agent"}
          subtitle={
            activeTab === "benchmarks"
              ? "Find out which companies match your current skill profile — no job description needed"
              : "Discover active tech jobs, evaluate skill match %, and simulate projected scores from hypothetical upgrades"
          }
          actions={
            hasRun && activeTab === "benchmarks" ? (
              <Button
                variant="outline"
                size="sm"
                onClick={handleDiscover}
                disabled={isLoading || !profile}
                className="gap-2 rounded-full border-neutral-200 text-xs font-semibold hover:bg-neutral-100"
              >
                {isLoading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <RefreshCw className="h-3.5 w-3.5" />
                )}
                <span>Re-run Discovery</span>
              </Button>
            ) : undefined
          }
        >
          <div className="space-y-6">
            {/* Profile Status Banner */}
            {profile ? (
              <SpotlightCard className="p-4 rounded-2xl bg-white border border-[#E4E4E7] shadow-xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-neutral-100 flex items-center justify-center text-[#141414] shrink-0 border border-neutral-200/60">
                      <User className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
                          Active Profile
                        </span>
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                          Ready
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-[#141414]">
                        Running analysis for <span className="text-[#BE185D]">{candidateName}</span> ·{" "}
                        {skillsCount} skills detected
                      </p>
                    </div>
                  </div>

                  <Link href="/resume-parser">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-xs text-neutral-500 hover:text-black gap-1.5 h-8 px-2.5"
                    >
                      <span>Update Profile</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Button>
                  </Link>
                </div>
              </SpotlightCard>
            ) : (
              <SpotlightCard className="p-6 rounded-2xl bg-amber-50/50 border border-amber-200/80 shadow-xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
                      <AlertCircle className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-amber-900">
                        Upload your resume first to run discovery
                      </h3>
                      <p className="text-xs text-amber-700 mt-0.5">
                        Company Discovery evaluates your verified skills and culture preferences against benchmarks across top engineering employers.
                      </p>
                    </div>
                  </div>
                  <Link href="/resume-parser">
                    <Button className="rounded-xl bg-[#BE185D] hover:bg-[#9D174D] text-white text-xs font-semibold gap-2 shadow-xs shrink-0">
                      <span>Go to Resume Parser</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Button>
                  </Link>
                </div>
              </SpotlightCard>
            )}

            {/* ── Mode Switcher Tabs ── */}
            <div className="flex items-center gap-1.5 p-1 bg-neutral-100 rounded-xl border border-neutral-200/80 w-fit">
              <button
                type="button"
                onClick={() => setActiveTab("benchmarks")}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  activeTab === "benchmarks"
                    ? "bg-white text-[#141414] shadow-xs"
                    : "text-neutral-500 hover:text-neutral-900"
                }`}
              >
                <Building2 className="h-3.5 w-3.5" />
                <span>Company Benchmarks</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("job-discovery")}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  activeTab === "job-discovery"
                    ? "bg-[#BE185D] text-white shadow-xs"
                    : "text-neutral-500 hover:text-neutral-900"
                }`}
              >
                <Briefcase className="h-3.5 w-3.5" />
                <span>Active Job Discovery &amp; Match Agent</span>
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                    activeTab === "job-discovery"
                      ? "bg-white/20 text-white"
                      : "bg-rose-100 text-[#BE185D]"
                  }`}
                >
                  Live
                </span>
              </button>
            </div>

            {/* ── Tab Content ── */}
            {activeTab === "job-discovery" ? (
              /* ── Job Discovery Agent (standalone) ── */
              <JobDiscoveryAgent profile={profile} />
            ) : (
              <>
                {/* ── Company Benchmarks Tab (existing) ── */}

                {/* Discover My Best Companies Button */}
                {!hasRun && (
                  <div className="flex flex-col items-center justify-center py-10 px-4 text-center space-y-4 bg-white rounded-2xl border border-[#E4E4E7] shadow-xs">
                    <div className="w-14 h-14 rounded-2xl bg-rose-50 flex items-center justify-center text-[#BE185D] border border-rose-100">
                      <Sparkles className="h-7 w-7" />
                    </div>
                    <div className="max-w-md space-y-1">
                      <h3 className="text-base font-bold text-[#141414]">
                        Instant Cross-Company Benchmark
                      </h3>
                      <p className="text-xs text-neutral-500">
                        We will concurrently analyze your skills against Google, Microsoft, Meta, Amazon, Oracle, and more to find your highest readiness match.
                      </p>
                    </div>

                    <Button
                      onClick={handleDiscover}
                      disabled={isLoading || !profile}
                      size="lg"
                      className="rounded-xl bg-[#141414] hover:bg-neutral-800 text-white font-semibold px-8 py-3 h-auto text-sm shadow-sm gap-2.5 disabled:opacity-50"
                    >
                      {isLoading ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin text-white" />
                          <span>Discovering Best Matches...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="h-4 w-4 text-rose-300" />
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
                )}

                {/* Error Message */}
                {error && (
                  <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center gap-2">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                {/* Ranked Company Cards Grid */}
                {results.length > 0 && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Building2 className="h-4 w-4 text-[#BE185D]" />
                        <h2 className="text-sm font-bold text-[#141414] uppercase tracking-wider">
                          Ranked Matches ({results.length} Companies)
                        </h2>
                      </div>
                      <span className="text-xs text-neutral-400 font-medium">
                        Sorted by overall readiness
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {results.map((comp) => {
                        const color = getScoreColor(comp.overall_readiness_score);
                        return (
                          <SpotlightCard
                            key={comp.company_id}
                            className={`p-5 rounded-2xl bg-white border ${color.border} shadow-xs flex flex-col justify-between transition-all hover:shadow-md relative overflow-hidden`}
                          >
                            {/* Top Row: Rank Badge & Readiness Pill */}
                            <div>
                              <div className="flex items-center justify-between mb-3">
                                <span
                                  className={`w-7 h-7 rounded-lg ${color.rankBg} flex items-center justify-center text-xs font-bold shadow-xs`}
                                >
                                  #{comp.rank}
                                </span>
                                <span
                                  className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold border ${color.badge}`}
                                >
                                  {comp.readiness_label || "Evaluated"}
                                </span>
                              </div>

                              {/* Company Name */}
                              <h3 className="text-base font-bold text-[#141414] mb-3 flex items-center gap-1.5">
                                <Building2 className="h-4 w-4 text-neutral-400" />
                                <span>{comp.company_name}</span>
                              </h3>

                              {/* Overall Score */}
                              <div className="mb-4 p-3 rounded-xl bg-neutral-50/70 border border-neutral-100 flex items-baseline justify-between">
                                <span className="text-xs text-neutral-500 font-medium">
                                  Overall Readiness
                                </span>
                                <div className="flex items-baseline gap-0.5">
                                  <span className={`text-2xl font-black tracking-tight ${color.text}`}>
                                    {Math.round(comp.overall_readiness_score)}
                                  </span>
                                  <span className="text-xs font-semibold text-neutral-400">
                                    /100
                                  </span>
                                </div>
                              </div>

                              {/* Sub-Scores: Skill Readiness + Culture Fit */}
                              <div className="grid grid-cols-2 gap-2 mb-4">
                                <div className="p-2.5 rounded-lg bg-indigo-50/50 border border-indigo-100/70">
                                  <div className="flex items-center gap-1 text-[11px] text-indigo-700 font-semibold mb-0.5">
                                    <Target className="h-3 w-3" />
                                    <span>Skill Match</span>
                                  </div>
                                  <span className="text-sm font-bold text-indigo-950">
                                    {Math.round(comp.skill_readiness_score)}%
                                  </span>
                                </div>

                                <div className="p-2.5 rounded-lg bg-rose-50/50 border border-rose-100/70">
                                  <div className="flex items-center gap-1 text-[11px] text-rose-700 font-semibold mb-0.5">
                                    <HeartHandshake className="h-3 w-3" />
                                    <span>Culture Fit</span>
                                  </div>
                                  <span className="text-sm font-bold text-rose-950">
                                    {Math.round(comp.culture_fit_score)}%
                                  </span>
                                </div>
                              </div>
                            </div>

                            {/* Top Gap Categories */}
                            <div className="pt-3 border-t border-neutral-100">
                              <p className="text-[10px] uppercase font-semibold text-neutral-400 tracking-wider mb-1.5">
                                Top Gap Areas
                              </p>
                              {comp.top_gap_categories && comp.top_gap_categories.length > 0 ? (
                                <div className="flex flex-wrap gap-1.5">
                                  {comp.top_gap_categories.slice(0, 3).map((gap, i) => (
                                    <span
                                      key={i}
                                      className="inline-block text-[11px] font-medium px-2 py-0.5 rounded-md bg-neutral-100 text-neutral-700 border border-neutral-200/60"
                                    >
                                      {gap}
                                    </span>
                                  ))}
                                </div>
                              ) : (
                                <span className="text-[11px] text-emerald-600 font-medium flex items-center gap-1">
                                  <ShieldCheck className="h-3 w-3" />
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

                {/* Comparison Bar Chart */}
                {results.length > 0 && (
                  <SpotlightCard className="p-6 rounded-2xl bg-white border border-[#E4E4E7] shadow-xs space-y-4">
                    <div className="flex items-center justify-between pb-3 border-b border-neutral-100">
                      <div className="flex items-center gap-2">
                        <BarChart3 className="h-4 w-4 text-[#BE185D]" />
                        <div>
                          <h3 className="text-sm font-bold text-[#141414]">
                            Cross-Company Benchmark Comparison
                          </h3>
                          <p className="text-[11px] text-neutral-500">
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
                            tick={{ fontSize: 12, fill: "#71717A" }}
                            axisLine={{ stroke: "#E4E4E7" }}
                            tickLine={false}
                          />
                          <YAxis
                            domain={[0, 100]}
                            tick={{ fontSize: 11, fill: "#A1A1AA" }}
                            unit="%"
                            axisLine={false}
                            tickLine={false}
                          />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: "#18181B",
                              borderColor: "#27272A",
                              borderRadius: "0.75rem",
                              color: "#FAFAFA",
                              fontSize: "12px",
                              boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1)",
                            }}
                            itemStyle={{ color: "#FAFAFA" }}
                            formatter={(val: number) => [`${Math.round(val)}%`, ""]}
                          />
                          <Legend
                            verticalAlign="top"
                            align="right"
                            wrapperStyle={{ paddingBottom: 15, fontSize: "12px" }}
                          />
                          <Bar
                            dataKey="skill_readiness_score"
                            name="Skill Readiness"
                            fill="#6366F1"
                            radius={[4, 4, 0, 0]}
                            maxBarSize={48}
                          />
                          <Bar
                            dataKey="culture_fit_score"
                            name="Culture Fit"
                            fill="#FB7185"
                            radius={[4, 4, 0, 0]}
                            maxBarSize={48}
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </SpotlightCard>
                )}
              </>
            )}
          </div>
        </PageShell>
      </div>
    </div>
  );
}
