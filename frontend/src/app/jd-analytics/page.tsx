"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { PageWrapper } from "@/components/layout/PageWrapper";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { Button } from "@/components/ui/button";
import { JDUpload } from "@/components/jd/JDUpload";
import { JDSampleJobs } from "@/components/jd/JDSampleJobs";
import { JDFeatures } from "@/components/jd/JDFeatures";
import {
  JDRecentAnalyses,
  RecentAnalysisItem,
} from "@/components/jd/JDRecentAnalyses";
import { JDSkillList } from "@/components/jd/JDSkillList";
import { JDCultureHints } from "@/components/jd/JDCultureHints";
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
      company: data.company_name || "Target Company",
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
      {/* ── APEX GLOBAL SIDEBAR ── */}
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0">
        {/* ── APEX TOP HEADER BAR ── */}
        <Header />

        {/* ── APEX PAGE SHELL WRAPPER ── */}
        <PageWrapper
          title="Job Description Analytics"
          subtitle="Upload any job posting to extract categorized technical skills, experience prerequisites, and subtle workplace culture signals."
        >
          <div className="space-y-6">
            {/* ── ROW 1: UPLOAD AREA + SAMPLE JOBS ── */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              {/* Left Column: Upload Dropzone (~65%) */}
              <div className="lg:col-span-8 flex flex-col justify-center">
                <JDUpload
                  onFileSelect={handleFileSelect}
                  isLoading={isPending}
                  errorMessage={errorMessage}
                  onClearError={() => setErrorMessage(null)}
                />
              </div>

              {/* Right Column: Try Sample Job Description (~35%) */}
              <div className="lg:col-span-4 flex flex-col">
                <JDSampleJobs
                  onSelectSampleFile={handleFileSelect}
                  isLoading={isPending}
                />
              </div>
            </div>

            {/* ── ROW 2: FOUR FEATURE SUMMARIES ── */}
            <JDFeatures />

            {/* ── RESULTS SECTION (When a JD is analyzed or selected) ── */}
            {result && (
              <div
                ref={resultsRef}
                className="pt-2 space-y-6 animate-fadeIn scroll-mt-24"
              >
                {/* Results Action Bar */}
                <div className="flex items-center justify-between pb-2 border-b border-[#E4E4E7]">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5 text-[#141414]" />
                    <h3 className="text-sm sm:text-base font-bold text-[#141414] tracking-tight">
                      Analysis Results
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
                      <span>Clear Results</span>
                    </button>
                  </div>
                </div>

                {/* Role Metadata Header Card */}
                <SpotlightCard className="bg-white border-[#E4E4E7] shadow-xs overflow-hidden p-6 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                      <div className="w-12 h-12 rounded-2xl bg-neutral-100 border border-neutral-200/80 flex items-center justify-center text-[#141414] shadow-2xs shrink-0">
                        <Briefcase className="h-5 w-5" />
                      </div>
                      <div>
                        <h2 className="text-xl font-bold tracking-tight text-[#141414]">
                          {result.job_title}
                        </h2>
                        {result.company_name && (
                          <p className="text-xs text-neutral-500 flex items-center gap-1.5 mt-0.5 font-normal">
                            <Building className="h-3.5 w-3.5 text-neutral-400" />
                            <span className="font-semibold text-neutral-700">
                              {result.company_name}
                            </span>
                          </p>
                        )}
                      </div>
                    </div>

                    {result.experience_years_required !== undefined && (
                      <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-neutral-100 text-xs font-semibold text-neutral-800 border border-neutral-200 w-fit shadow-2xs">
                        <Clock className="h-3.5 w-3.5 text-neutral-700" />
                        <span>{result.experience_years_required}+ Years Required Experience</span>
                      </div>
                    )}
                  </div>

                  {result.raw_summary && (
                    <p className="text-xs text-neutral-600 pt-3 border-t border-[#E4E4E7] leading-relaxed italic">
                      &ldquo;{result.raw_summary}&rdquo;
                    </p>
                  )}
                </SpotlightCard>

                {/* Culture Signals */}
                <JDCultureHints hints={result.culture_hints} />

                {/* Categorized Skills */}
                <JDSkillList skills={result.skills} />

                {/* Action Handoff Footer: Navigate to skill-match */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
                  <p className="text-xs text-neutral-500 font-normal">
                    Job requirements extracted and cached. Ready to benchmark against your candidate profile?
                  </p>
                  <Button
                    onClick={() => router.push("/skill-match")}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#141414] hover:bg-black text-white text-xs sm:text-sm font-semibold shadow-xs transition-colors cursor-pointer"
                  >
                    <span>Match Against My Profile</span>
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}

            {/* ── ROW 3: RECENT ANALYSES ── */}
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
