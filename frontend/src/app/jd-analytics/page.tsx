"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { PageWrapper } from "@/components/layout/PageWrapper";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { Button } from "@/components/ui/button";
import { JDStatsBar } from "@/components/jd/JDStatsBar";
import { JDUpload } from "@/components/jd/JDUpload";
import { JDSampleJobs } from "@/components/jd/JDSampleJobs";
import { JDFeatures } from "@/components/jd/JDFeatures";
import {
  JDRecentAnalyses,
  RecentAnalysisItem,
} from "@/components/jd/JDRecentAnalyses";
import { JDSkillList } from "@/components/jd/JDSkillList";
import { JDCultureHints } from "@/components/jd/JDCultureHints";
import { CompanyLogo } from "@/components/talent-check/CompanyLogo";
import { useJDAnalysis } from "@/hooks/useJDAnalysis";
import { JDExtraction } from "@/types/apex";
import {
  Briefcase,
  Building,
  Clock,
  ArrowRight,
  Download,
  RotateCcw,
  CheckCircle2,
  Sparkles,
  Layers,
  Compass,
  FileCheck2,
  ExternalLink,
} from "lucide-react";

const STORAGE_KEY_LAST_JD = "apex_last_jd";
const STORAGE_KEY_RECENT_JDS = "apex_recent_jds";

export default function JDAnalyticsPage() {
  const router = useRouter();
  const { mutateAsync: analyzeJD, isPending } = useJDAnalysis();

  const [result, setResult] = useState<JDExtraction | null>(null);
  const [activeFileName, setActiveFileName] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [recentAnalyses, setRecentAnalyses] = useState<RecentAnalysisItem[]>([]);

  const resultsRef = useRef<HTMLDivElement>(null);

  // Load recent analyses from localStorage on mount
  useEffect(() => {
    try {
      const storedRecent = localStorage.getItem(STORAGE_KEY_RECENT_JDS);
      if (storedRecent) {
        const parsed = JSON.parse(storedRecent);
        if (Array.isArray(parsed)) {
          setRecentAnalyses(parsed);
        }
      }
    } catch {
      // ignore
    }
  }, []);

  // Helper to add an entry to recent analyses history
  const addAnalysisToHistory = (
    fileName: string,
    fileType: "pdf" | "docx" | "txt",
    data: JDExtraction
  ) => {
    const today = new Date().toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });

    const newItem: RecentAnalysisItem = {
      id: `analysis-${Date.now()}`,
      fileName,
      fileType,
      jobTitle: data.job_title || "Extracted Role",
      company: data.company_name || "Target Organization",
      date: today,
      data,
    };

    setRecentAnalyses((prev) => {
      const filtered = prev.filter((item) => item.fileName !== fileName);
      const updated = [newItem, ...filtered].slice(0, 10);
      try {
        localStorage.setItem(STORAGE_KEY_RECENT_JDS, JSON.stringify(updated));
      } catch {
        // ignore
      }
      return updated;
    });
  };

  // Handle uploaded file via dropzone or sample selection
  const handleFileSelect = async (file: File) => {
    setErrorMessage(null);
    setActiveFileName(file.name);

    const ext = file.name.split(".").pop()?.toLowerCase() || "txt";
    const fileType: "pdf" | "docx" | "txt" =
      ext === "pdf" ? "pdf" : ext === "docx" ? "docx" : "txt";

    try {
      const data = await analyzeJD(file);
      setResult(data);
      localStorage.setItem(STORAGE_KEY_LAST_JD, JSON.stringify(data));
      addAnalysisToHistory(file.name, fileType, data);

      setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 150);
    } catch (err: any) {
      setErrorMessage(
        err?.message ||
          "Failed to extract job description. Please ensure the backend server is running and try again."
      );
    }
  };

  // Handle clicking "View Results" from recent analyses table
  const handleSelectFromHistory = (data: JDExtraction) => {
    setErrorMessage(null);
    setActiveFileName(data.job_title);
    setResult(data);
    localStorage.setItem(STORAGE_KEY_LAST_JD, JSON.stringify(data));

    setTimeout(() => {
      resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 150);
  };

  // Remove item from history
  const handleDeleteAnalysis = (id: string) => {
    setRecentAnalyses((prev) => {
      const updated = prev.filter((item) => item.id !== id);
      try {
        localStorage.setItem(STORAGE_KEY_RECENT_JDS, JSON.stringify(updated));
      } catch {
        // ignore
      }
      return updated;
    });
  };

  // Download parsed result as JSON
  const handleDownloadJSON = () => {
    if (!result) return;
    const dataStr =
      "data:text/json;charset=utf-8," +
      encodeURIComponent(JSON.stringify(result, null, 2));
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute(
      "download",
      `${(result.job_title || "job_description")
        .toLowerCase()
        .replace(/\s+/g, "_")}_extracted.json`
    );
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="flex min-h-screen bg-[var(--page-shell-bg)] text-[#141414] selection:bg-neutral-200 selection:text-black">
      {/* APEX GLOBAL SIDEBAR */}
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0">
        {/* APEX TOP HEADER BAR */}
        <Header />

        {/* APEX PAGE SHELL WRAPPER */}
        <PageWrapper
          title="Job Description Analytics"
          subtitle="Extract categorized engineering competencies, seniority prerequisites, and workplace culture signals from any job posting."
          actions={
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white border border-neutral-200/90 text-neutral-800 shadow-2xs">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>12-Axis RADIX Engine</span>
              </span>

              {result && (
                <button
                  type="button"
                  onClick={handleDownloadJSON}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-neutral-100 hover:bg-neutral-200 text-neutral-800 border border-neutral-200/90 transition cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5 text-neutral-700" />
                  <span>Export JSON</span>
                </button>
              )}
            </div>
          }
        >
          <div className="space-y-6">
            {/* ── STATS BAR (Dynamic from live result and history) ── */}
            <JDStatsBar result={result} recentAnalyses={recentAnalyses} />

            {/* ── ROW 1: INPUT CONSOLE (Dropzone/Paste) + SAMPLES ── */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              {/* Left Column: Upload & Paste Console (8 cols) */}
              <div className="lg:col-span-8 flex flex-col justify-center">
                <JDUpload
                  onFileSelect={handleFileSelect}
                  isLoading={isPending}
                  errorMessage={errorMessage}
                  onClearError={() => setErrorMessage(null)}
                />
              </div>

              {/* Right Column: Pre-loaded Enterprise FAANG Samples (4 cols) */}
              <div className="lg:col-span-4 flex flex-col">
                <JDSampleJobs
                  onSelectSampleFile={handleFileSelect}
                  isLoading={isPending}
                />
              </div>
            </div>

            {/* ── ROW 2: EXTRACTED RESULTS SECTION (When a JD is analyzed) ── */}
            {result && (
              <div
                ref={resultsRef}
                className="pt-2 space-y-6 animate-fadeIn scroll-mt-24"
              >
                {/* Results Action Bar */}
                <div className="flex items-center justify-between pb-2 border-b border-neutral-200">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5 text-[#141414]" />
                    <h3 className="text-sm sm:text-base font-bold text-[#141414] tracking-tight">
                      Extraction Results & Discipline Taxonomy
                    </h3>
                    {activeFileName && (
                      <span className="text-xs text-neutral-500 font-normal">
                        ({activeFileName})
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleDownloadJSON}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-neutral-200 bg-white hover:bg-neutral-100 text-xs font-semibold text-neutral-800 shadow-2xs transition-colors cursor-pointer"
                    >
                      <Download className="h-3.5 w-3.5 text-neutral-600" />
                      <span>Export JSON</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setResult(null)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-neutral-200 bg-white hover:bg-neutral-100 text-xs font-semibold text-neutral-800 shadow-2xs transition-colors cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5 text-neutral-600" />
                      <span>Clear Scan</span>
                    </button>
                  </div>
                </div>

                {/* Dark Starry Landscape Hero Card for Extracted Role */}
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
                      alt="Role background"
                      className="w-full h-full object-cover filter brightness-[0.55] contrast-[1.2] group-hover:scale-102 transition-transform duration-700 ease-out"
                    />
                    <div className="absolute inset-0 bg-gradient-to-b from-[#080D18]/85 via-[#080D18]/70 to-[#080D18]/95" />
                    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-white/10 via-transparent to-transparent opacity-60" />
                  </div>

                  {/* Card Content Wrapper */}
                  <div className="relative z-1 space-y-6">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-5">
                      <div className="flex items-start gap-4">
                        {/* Company Vector Logo or Fallback */}
                        <div className="w-14 h-14 rounded-2xl bg-white/10 border border-white/20 p-2.5 flex items-center justify-center shrink-0 backdrop-blur-md shadow-xs">
                          <CompanyLogo
                            companyId={result.company_name || "enterprise"}
                            className="w-8 h-8 object-contain"
                          />
                        </div>

                        <div>
                          <div className="flex items-center gap-2">
                            <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white">
                              {result.job_title}
                            </h2>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 mt-1.5 text-xs">
                            {result.company_name && (
                              <span className="font-bold text-neutral-200 flex items-center gap-1.5">
                                <Building className="h-3.5 w-3.5 text-neutral-300" />
                                <span>{result.company_name}</span>
                              </span>
                            )}
                            <span className="text-neutral-400">·</span>
                            <span className="text-neutral-300 font-medium">
                              Standardized against RADIX Bar
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Header Badges */}
                      <div className="flex flex-wrap items-center gap-2">
                        {result.experience_years_required !== undefined && (
                          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/15 border border-white/25 text-xs font-bold text-white shadow-2xs backdrop-blur-md">
                            <Clock className="h-3.5 w-3.5 text-white" />
                            <span>{result.experience_years_required}+ Years Required</span>
                          </div>
                        )}

                        <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/15 border border-white/25 text-xs font-bold text-white shadow-2xs backdrop-blur-md">
                          <Layers className="h-3.5 w-3.5 text-white" />
                          <span>{result.skills?.length || 0} Competencies</span>
                        </div>
                      </div>
                    </div>

                    {/* Raw Summary Quote */}
                    {result.raw_summary && (
                      <div className="p-4 rounded-2xl bg-white/10 border border-white/15 backdrop-blur-md text-xs sm:text-sm text-neutral-200 leading-relaxed font-normal italic">
                        &ldquo;{result.raw_summary}&rdquo;
                      </div>
                    )}

                    {/* Action Handoffs Bar */}
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-white/10">
                      <p className="text-xs text-neutral-300 font-normal">
                        Job requirements extracted and cached. Ready to run your profile benchmark?
                      </p>

                      <div className="flex items-center gap-2.5 w-full sm:w-auto">
                        <Button
                          onClick={() => router.push("/skill-match")}
                          className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-white text-[#141414] hover:bg-neutral-100 text-xs font-bold shadow-xs transition-all cursor-pointer"
                        >
                          <span>Match Profile</span>
                          <ArrowRight className="h-4 w-4" />
                        </Button>

                        <Button
                          onClick={() => router.push("/talent-check")}
                          className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-white/15 hover:bg-white/25 text-white border border-white/25 text-xs font-bold shadow-xs transition-all cursor-pointer backdrop-blur-md"
                        >
                          <span>Talent Check</span>
                          <ExternalLink className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </SpotlightCard>

                {/* Culture Signals */}
                <JDCultureHints hints={result.culture_hints} />

                {/* Categorized Skills Breakdown */}
                <JDSkillList skills={result.skills} />
              </div>
            )}

            {/* ── ROW 3: FOUR CAPABILITY HIGHLIGHT CARDS ── */}
            <JDFeatures />

            {/* ── ROW 4: RECENT ANALYSES TABLE ── */}
            <JDRecentAnalyses
              analyses={recentAnalyses}
              onSelectAnalysis={handleSelectFromHistory}
              onDeleteAnalysis={handleDeleteAnalysis}
              onViewAll={() => {
                const el = document.getElementById("recent-analyses");
                el?.scrollIntoView({ behavior: "smooth" });
              }}
            />
          </div>
        </PageWrapper>
      </div>
    </div>
  );
}
