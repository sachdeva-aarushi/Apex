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
import { ResumeScorecards } from "@/components/resume/ResumeScorecards";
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
  User,
  Sparkles,
  Layers,
  Compass,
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

            {/* ── MAIN ROW: UPLOAD (~65%) + SAMPLES (~35%) ── */}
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

              {/* Right Column: Sample Resumes */}
              <div className="lg:col-span-4 space-y-6">
                <ResumeSampleList
                  onSelectSampleFile={handleFileSelect}
                  isLoading={isPending}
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

                {/* ── STARRY NIGHT MOUNTAIN HERO CARD FOR EXTRACTED PROFILE ── */}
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
                          {result.contact_info?.name
                            ? result.contact_info.name
                                .split(" ")
                                .map((n) => n[0])
                                .join("")
                                .slice(0, 2)
                                .toUpperCase()
                            : "CP"}
                        </div>

                        <div>
                          <div className="flex items-center gap-2">
                            <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white">
                              {result.contact_info?.name || "Candidate Dossier"}
                            </h2>
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/10 border border-white/20 text-[10px] font-bold text-white backdrop-blur-md">
                              <ShieldCheck className="h-3 w-3 text-white" />
                              Verified Profile
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 mt-1.5 text-xs">
                            <span className="font-bold text-neutral-200 flex items-center gap-1.5">
                              <User className="h-3.5 w-3.5 text-neutral-300" />
                              <span>Extracted Talent Profile</span>
                            </span>
                            <span className="text-neutral-400">·</span>
                            <span className="text-neutral-300 font-medium">
                              Vectorized across 12 RADIX Competency Axes
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Header Highlights Badges */}
                      <div className="flex flex-wrap items-center gap-2">
                        {result.experience_years !== undefined && (
                          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/15 border border-white/25 text-xs font-bold text-white shadow-2xs backdrop-blur-md">
                            <Briefcase className="h-3.5 w-3.5 text-white" />
                            <span>{result.experience_years} Years Experience</span>
                          </div>
                        )}

                        {result.education && result.education.length > 0 && (
                          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/15 border border-white/25 text-xs font-bold text-white shadow-2xs backdrop-blur-md max-w-xs truncate">
                            <GraduationCap className="h-3.5 w-3.5 text-white shrink-0" />
                            <span className="truncate">{result.education[0]}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Quick Skills Summary Chips on Dark Hero */}
                    {result.skills && result.skills.length > 0 && (
                      <div className="pt-2 border-t border-white/10">
                        <div className="flex items-center justify-between gap-2 mb-2.5">
                          <span className="text-[11px] font-semibold tracking-wider uppercase text-neutral-300">
                            Top Core Competencies ({result.skills.length} Detected)
                          </span>
                          <span className="text-[11px] text-neutral-400">
                            Confidence Calibrated
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {result.skills.slice(0, 10).map((skill, idx) => (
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
                          {result.skills.length > 10 && (
                            <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-xs text-neutral-300">
                              +{result.skills.length - 10} more skills
                            </span>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Action bar inside the hero card */}
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/10">
                      <div className="flex items-center gap-2 text-xs text-neutral-300">
                        <Sparkles className="h-3.5 w-3.5 text-white" />
                        <span>Profile ready for RADIX benchmarking & automated JD matching</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => router.push("/jd-analytics")}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-bold text-white transition cursor-pointer backdrop-blur-md"
                        >
                          <Compass className="h-3.5 w-3.5" />
                          <span>Match Jobs</span>
                        </button>

                        <Button
                          onClick={() => router.push("/profile")}
                          className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white hover:bg-neutral-100 text-neutral-900 text-xs font-bold shadow-md transition cursor-pointer"
                        >
                          <span>Open Profile Builder</span>
                          <ArrowRight className="h-3.5 w-3.5 text-neutral-900" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </SpotlightCard>

                {/* ── 3 DARK SCORECARD METRICS (OVERALL READINESS, TECHNICAL COMPETENCY, CULTURE VECTOR FIT) ── */}
                <ResumeScorecards result={result} />

                {/* ── CONTACT INFORMATION ── */}
                <ResumeContactInfo contact={result.contact_info} />

                {/* ── PARSED TECHNICAL SKILLS (Searchable & Filterable) ── */}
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
