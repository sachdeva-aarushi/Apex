"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { PageWrapper } from "@/components/layout/PageWrapper";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { Button } from "@/components/ui/button";
import { ResumeStats } from "@/components/resume/ResumeStats";
import { ResumeUpload } from "@/components/resume/ResumeUpload";
import { ResumeSampleList } from "@/components/resume/ResumeSampleList";
import {
  ResumeRecentList,
  RecentResumeItem,
} from "@/components/resume/ResumeRecentList";
import { ResumeExploreFeatures } from "@/components/resume/ResumeExploreFeatures";
import { ResumeContactInfo } from "@/components/resume/ResumeContactInfo";
import { ResumeSkillList } from "@/components/resume/ResumeSkillList";
import { useResumeParser } from "@/hooks/useResumeParser";
import { ResumeExtraction } from "@/types/apex";
import { api } from "@/lib/api";
import {
  CheckCircle2,
  Briefcase,
  GraduationCap,
  Download,
  RotateCcw,
  ArrowRight,
  ShieldCheck,
  Cpu,
  Lock,
} from "lucide-react";

const STORAGE_KEY_RECENT_RESUMES = "apex_recent_resumes";

export default function ResumeParserPage() {
  const router = useRouter();
  const { mutateAsync: parseResume, isPending } = useResumeParser();

  const [result, setResult] = useState<ResumeExtraction | null>(null);
  const [activeFileName, setActiveFileName] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [recentAnalyses, setRecentAnalyses] = useState<RecentResumeItem[]>([]);

  const resultsRef = useRef<HTMLDivElement>(null);

  // Load user's recent analyses from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_RECENT_RESUMES);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          setRecentAnalyses(parsed);
        }
      }
    } catch {
      // ignore
    }
  }, []);

  const addAnalysisToHistory = (fileName: string, data: ResumeExtraction) => {
    const today = new Date().toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });

    const newItem: RecentResumeItem = {
      id: `resume-${Date.now()}`,
      fileName,
      date: today,
      data,
    };

    setRecentAnalyses((prev) => {
      const filtered = prev.filter((item) => item.fileName !== fileName);
      const updated = [newItem, ...filtered].slice(0, 10);
      try {
        localStorage.setItem(STORAGE_KEY_RECENT_RESUMES, JSON.stringify(updated));
      } catch {
        // ignore
      }
      return updated;
    });
  };

  const handleFileSelect = async (file: File) => {
    setErrorMessage(null);
    setActiveFileName(file.name);

    let parsedData: ResumeExtraction | null = null;
    try {
      parsedData = await parseResume(file);
      setResult(parsedData);
      addAnalysisToHistory(file.name, parsedData);

      // Save profile draft
      try {
        const draft = await api.createProfileDraft(parsedData);
        const saved = await api.saveProfile(draft);
        const candidateId = saved?.candidate_id;
        if (candidateId) {
          localStorage.setItem("apex_candidate_id", candidateId);
          localStorage.setItem("apex_profile", JSON.stringify(saved));
        } else {
          localStorage.setItem("apex_profile", JSON.stringify(draft));
        }
      } catch {
        localStorage.setItem("apex_profile", JSON.stringify(parsedData));
      }

      setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 150);
    } catch (err: any) {
      setErrorMessage(
        err?.message || "Failed to parse resume document. Please check the file and try again."
      );
    }
  };

  const handleSelectFromHistory = (data: ResumeExtraction) => {
    setErrorMessage(null);
    setActiveFileName(data.contact_info?.name || "Candidate Resume");
    setResult(data);

    setTimeout(() => {
      resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 150);
  };

  const handleDeleteAnalysis = (id: string) => {
    setRecentAnalyses((prev) => {
      const updated = prev.filter((item) => item.id !== id);
      try {
        localStorage.setItem(STORAGE_KEY_RECENT_RESUMES, JSON.stringify(updated));
      } catch {
        // ignore
      }
      return updated;
    });
  };

  const handleDownloadJSON = () => {
    if (!result) return;
    const dataStr =
      "data:text/json;charset=utf-8," +
      encodeURIComponent(JSON.stringify(result, null, 2));
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute(
      "download",
      `${(result.contact_info?.name || "candidate_profile")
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

        {/* ── APEX PAGE SHELL WRAPPER WITH PRECISE HEADING ── */}
        <PageWrapper
          title="Resume Parsing"
          subtitle="Transform your resume into a structured professional profile with AI-powered skill and experience extraction."
        >
          <div className="space-y-6">
            {/* ── PLATFORM PILL & HIGHLIGHTS ROW ── */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-2 border-b border-[#E4E4E7]">
              <div className="inline-flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-neutral-100 border border-neutral-200/80 text-[10px] font-bold uppercase tracking-wider text-neutral-800">
                  RESUME ANALYTICS PLATFORM
                </span>
                <span className="text-xs text-neutral-400">•</span>
                <span className="text-xs text-neutral-500 font-normal">
                  Vector-grounded profile intelligence
                </span>
              </div>

              {/* 3 Top-right capability pills */}
              <div className="flex flex-wrap items-center gap-3 text-xs text-neutral-600">
                <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-neutral-200 shadow-2xs">
                  <Cpu className="h-3.5 w-3.5 text-[#141414]" />
                  <span className="font-semibold text-[#141414]">AI-Powered Analysis:</span>
                  <span>Instant insights</span>
                </div>
                <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-neutral-200 shadow-2xs">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#141414]" />
                  <span className="font-semibold text-[#141414]">Accurate & Reliable:</span>
                  <span>Advanced LLMs</span>
                </div>
                <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-neutral-200 shadow-2xs">
                  <Lock className="h-3.5 w-3.5 text-[#141414]" />
                  <span className="font-semibold text-[#141414]">Privacy First:</span>
                  <span>Secure processing</span>
                </div>
              </div>
            </div>

            {/* ── 4 CAPABILITY METRICS CARDS ── */}
            <ResumeStats />

            {/* ── MAIN ROW: UPLOAD (~65%) + SAMPLES & RECENTS (~35%) ── */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Column: Upload Dropzone & Paste Text */}
              <div className="lg:col-span-8 space-y-6">
                <ResumeUpload
                  onFileSelect={handleFileSelect}
                  isLoading={isPending}
                  errorMessage={errorMessage}
                  onClearError={() => setErrorMessage(null)}
                />
              </div>

              {/* Right Column: Sample Resumes & Recent Analyses */}
              <div className="lg:col-span-4 space-y-6">
                <ResumeSampleList
                  onSelectSampleFile={handleFileSelect}
                  isLoading={isPending}
                />

                <ResumeRecentList
                  analyses={recentAnalyses}
                  onSelectAnalysis={handleSelectFromHistory}
                  onDeleteAnalysis={handleDeleteAnalysis}
                />
              </div>
            </div>

            {/* ── RESULTS SECTION (When a resume is parsed) ── */}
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
                      Extraction Ready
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
                      <span>Parse Another</span>
                    </button>
                  </div>
                </div>

                {/* Experience & Education Highlights */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {result.experience_years !== undefined && (
                    <SpotlightCard className="p-5 sm:p-6 rounded-2xl bg-white border border-[#E4E4E7] shadow-xs flex items-center gap-4">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-neutral-100 border border-neutral-200/80 text-[#141414] shadow-2xs">
                        <Briefcase className="h-5 w-5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
                          Industry Experience
                        </p>
                        <p className="mt-1 text-2xl font-bold tracking-tight text-[#141414]">
                          {result.experience_years}{" "}
                          <span className="text-xs font-medium text-neutral-500">years</span>
                        </p>
                        <p className="mt-0.5 text-[11px] text-neutral-400">
                          Extracted from career chronology
                        </p>
                      </div>
                    </SpotlightCard>
                  )}

                  {result.education && result.education.length > 0 && (
                    <SpotlightCard className="p-5 sm:p-6 rounded-2xl bg-white border border-[#E4E4E7] shadow-xs flex items-center gap-4">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-neutral-100 border border-neutral-200/80 text-[#141414] shadow-2xs">
                        <GraduationCap className="h-5 w-5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
                          Academic Background
                        </p>
                        <p className="mt-1 text-sm font-semibold text-[#141414] line-clamp-1">
                          {result.education[0]}
                        </p>
                        <p className="mt-0.5 text-[11px] text-neutral-400">
                          Extracted degree credentials
                        </p>
                      </div>
                    </SpotlightCard>
                  )}
                </div>

                {/* Contact Information */}
                <ResumeContactInfo contact={result.contact_info} />

                {/* Parsed Technical Skills */}
                <ResumeSkillList skills={result.skills} />

                {/* Action Handoff to Profile / Benchmark */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
                  <p className="text-xs text-neutral-500 font-normal">
                    Profile extracted successfully. Ready to benchmark against company requirements?
                  </p>
                  <Button
                    onClick={() => router.push("/profile")}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#141414] hover:bg-black text-white text-xs sm:text-sm font-semibold shadow-xs transition-colors cursor-pointer"
                  >
                    <span>View In Profile Builder</span>
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}

            {/* ── BOTTOM ROW: WHAT YOU CAN EXPLORE (6 FEATURES) ── */}
            <ResumeExploreFeatures />
          </div>
        </PageWrapper>
      </div>
    </div>
  );
}
