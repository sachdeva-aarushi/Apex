"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { CandidateProfile, JDExtraction } from "@/types/apex";
import {
  Briefcase,
  Code2,
  Layers,
  Target,
  Sparkles,
  Loader2,
  AlertCircle,
  CheckCircle2,
  User,
  ArrowRight,
  ShieldCheck,
  Check,
  Zap,
} from "lucide-react";

export interface InterviewConfig {
  interviewType: string;
  difficulty: string;
  totalQuestions: number;
  candidateProfile: CandidateProfile | null;
  jdExtraction: JDExtraction | null;
}

interface InterviewSetupProps {
  onStart: (config: InterviewConfig) => void;
  isLoading: boolean;
}

const INTERVIEW_TYPES = [
  {
    id: "hr",
    title: "HR Behavioral",
    badge: "Culture & EQ",
    icon: Briefcase,
    description: "STAR framework, situational judgment, leadership, and conflict resolution",
  },
  {
    id: "technical",
    title: "Technical Breadth",
    badge: "Core Engineering",
    icon: Code2,
    description: "Data structures, algorithms, system concepts, and API architectural patterns",
  },
  {
    id: "system_design",
    title: "System Design",
    badge: "Architecture Bar",
    icon: Layers,
    description: "Distributed systems, database sharding, latency mitigation, and scalability trade-offs",
  },
  {
    id: "role_specific",
    title: "JD Role Specific",
    badge: "Targeted Screener",
    icon: Target,
    description: "Laser-targeted questions extracted directly from your uploaded target job description",
  },
];

const DIFFICULTIES = [
  { id: "fresher", label: "Fresher", sub: "0–1 Years", desc: "Foundational & Conceptual Depth" },
  { id: "mid", label: "Mid-Level", sub: "2–4 Years", desc: "Production Realities & Trade-offs" },
  { id: "senior", label: "Senior", sub: "5+ Years", desc: "System Scope & Strategic Ownership" },
];

const QUESTION_COUNTS = [
  { num: 5, label: "5 Questions", time: "~10 mins", tag: "Rapid Screening" },
  { num: 8, label: "8 Questions", time: "~20 mins", tag: "Standard Round" },
  { num: 12, label: "12 Questions", time: "~30 mins", tag: "Full Onsite Mock" },
];

export default function InterviewSetup({ onStart, isLoading }: InterviewSetupProps) {
  const [profile, setProfile] = useState<CandidateProfile | null>(null);
  const [jd, setJd] = useState<JDExtraction | null>(null);

  const [selectedType, setSelectedType] = useState<string>("technical");
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>("mid");
  const [questionCount, setQuestionCount] = useState<number>(8);

  useEffect(() => {
    try {
      const storedProfile = localStorage.getItem("apex_profile");
      if (storedProfile) {
        setProfile(JSON.parse(storedProfile));
      }
    } catch (e) {
      console.warn("Failed to load apex_profile:", e);
    }

    try {
      const storedJd = localStorage.getItem("apex_last_jd");
      if (storedJd) {
        setJd(JSON.parse(storedJd));
      }
    } catch (e) {
      console.warn("Failed to load apex_last_jd:", e);
    }
  }, []);

  const handleStart = () => {
    onStart({
      interviewType: selectedType,
      difficulty: selectedDifficulty,
      totalQuestions: questionCount,
      candidateProfile: profile,
      jdExtraction: jd,
    });
  };

  const candidateName = profile?.name || "Verified Candidate";
  const skillCount = profile?.skills?.length || 0;

  return (
    <div className="space-y-6">
      {/* 1. Context Status Dual Banner */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {/* Candidate Profile Signal Card */}
        {profile ? (
          <SpotlightCard className="p-4 rounded-2xl bg-white border border-[#E4E4E7] hover:border-pink-300 transition-all shadow-2xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-pink-50 text-pink-600 border border-pink-200/80 flex items-center justify-center font-bold text-xs shrink-0">
                  <User className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-neutral-400">
                      Candidate Profile
                    </span>
                    <span className="inline-flex items-center px-1.5 py-0.2 rounded-full text-[9px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      Synced
                    </span>
                  </div>
                  <p className="text-xs font-bold text-[#141414] truncate">
                    {candidateName} · {skillCount} verified skills
                  </p>
                </div>
              </div>
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 ml-2" />
            </div>
          </SpotlightCard>
        ) : (
          <SpotlightCard className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 shadow-2xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
                  <AlertCircle className="h-4 w-4" />
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold tracking-wider text-amber-800">
                    No Resume Loaded
                  </span>
                  <p className="text-xs text-amber-900 font-medium">
                    Upload resume for personalized calibration
                  </p>
                </div>
              </div>
              <Link href="/resume-parser">
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-xs text-amber-900 hover:bg-amber-100 gap-1 h-7 px-2.5 rounded-lg"
                >
                  <span>Upload</span>
                  <ArrowRight className="h-3 w-3" />
                </Button>
              </Link>
            </div>
          </SpotlightCard>
        )}

        {/* Target JD Signal Card */}
        {jd ? (
          <SpotlightCard className="p-4 rounded-2xl bg-white border border-[#E4E4E7] hover:border-pink-300 transition-all shadow-2xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-pink-50 text-pink-600 border border-pink-200/80 flex items-center justify-center font-bold text-xs shrink-0">
                  <Briefcase className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-neutral-400">
                      Target Job Description
                    </span>
                    <span className="inline-flex items-center px-1.5 py-0.2 rounded-full text-[9px] font-bold bg-pink-50 text-pink-700 border border-pink-200">
                      Calibrated
                    </span>
                  </div>
                  <p className="text-xs font-bold text-[#141414] truncate">
                    {jd.job_title} {jd.company_name ? `@ ${jd.company_name}` : ""}
                  </p>
                </div>
              </div>
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 ml-2" />
            </div>
          </SpotlightCard>
        ) : (
          <SpotlightCard className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 shadow-2xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
                  <AlertCircle className="h-4 w-4" />
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold tracking-wider text-amber-800">
                    No Target JD
                  </span>
                  <p className="text-xs text-amber-900 font-medium">
                    Upload JD for company-specific questions
                  </p>
                </div>
              </div>
              <Link href="/jd-analytics">
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-xs text-amber-900 hover:bg-amber-100 gap-1 h-7 px-2.5 rounded-lg"
                >
                  <span>Upload</span>
                  <ArrowRight className="h-3 w-3" />
                </Button>
              </Link>
            </div>
          </SpotlightCard>
        )}
      </div>

      {/* 2. Round Type Selection Cards */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold uppercase tracking-wider text-neutral-500 flex items-center gap-1.5">
            <Zap className="h-3.5 w-3.5 text-pink-600" />
            <span>Select Interview Domain</span>
          </label>
          <span className="text-[11px] font-semibold text-neutral-400">
            Calibrated to Alex&apos;s evaluation model
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {INTERVIEW_TYPES.map((t) => {
            const Icon = t.icon;
            const isSelected = selectedType === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setSelectedType(t.id)}
                className={`relative p-4 rounded-2xl border text-left transition-all cursor-pointer flex items-start gap-3.5 group ${
                  isSelected
                    ? "bg-pink-50/40 border-pink-500 ring-2 ring-pink-500/20 shadow-xs"
                    : "bg-white hover:bg-neutral-50/90 border-[#E4E4E7] hover:border-neutral-300"
                }`}
              >
                {/* Active check pill */}
                {isSelected && (
                  <span className="absolute top-3 right-3 w-5 h-5 rounded-full bg-pink-500 text-white flex items-center justify-center shadow-xs">
                    <Check className="h-3 w-3 stroke-[3]" />
                  </span>
                )}

                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                    isSelected
                      ? "bg-pink-600 text-white shadow-xs"
                      : "bg-neutral-100 text-neutral-600 group-hover:bg-neutral-200/80"
                  }`}
                >
                  <Icon className="h-5 w-5" />
                </div>

                <div className="pr-6">
                  <div className="flex items-center gap-1.5">
                    <h4
                      className={`text-sm font-bold ${
                        isSelected ? "text-pink-950" : "text-[#141414]"
                      }`}
                    >
                      {t.title}
                    </h4>
                  </div>
                  <p className="text-xs text-neutral-500 mt-1 leading-relaxed">
                    {t.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Seniority Calibration */}
      <div className="space-y-3">
        <label className="text-xs font-bold uppercase tracking-wider text-neutral-500">
          Target Seniority Bar
        </label>
        <div className="grid grid-cols-3 gap-2.5">
          {DIFFICULTIES.map((d) => {
            const isSelected = selectedDifficulty === d.id;
            return (
              <button
                key={d.id}
                type="button"
                onClick={() => setSelectedDifficulty(d.id)}
                className={`py-3 px-3 rounded-xl border text-center transition-all cursor-pointer ${
                  isSelected
                    ? "bg-neutral-900 text-white border-neutral-900 shadow-sm ring-1 ring-pink-500/30"
                    : "bg-white hover:bg-neutral-50 text-neutral-700 border-[#E4E4E7]"
                }`}
              >
                <p className="text-xs font-bold tracking-tight">{d.label}</p>
                <p
                  className={`text-[10px] mt-0.5 font-medium ${
                    isSelected ? "text-pink-300" : "text-neutral-400"
                  }`}
                >
                  {d.sub}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. Session Length */}
      <div className="space-y-3">
        <label className="text-xs font-bold uppercase tracking-wider text-neutral-500">
          Session Length & Depth
        </label>
        <div className="grid grid-cols-3 gap-2.5">
          {QUESTION_COUNTS.map((item) => {
            const isSelected = questionCount === item.num;
            return (
              <button
                key={item.num}
                type="button"
                onClick={() => setQuestionCount(item.num)}
                className={`py-3 px-3 rounded-xl border text-center transition-all cursor-pointer ${
                  isSelected
                    ? "bg-neutral-900 text-white border-neutral-900 shadow-sm ring-1 ring-pink-500/30"
                    : "bg-white hover:bg-neutral-50 text-neutral-700 border-[#E4E4E7]"
                }`}
              >
                <p className="text-xs font-bold tracking-tight">{item.label}</p>
                <p
                  className={`text-[10px] mt-0.5 font-medium ${
                    isSelected ? "text-pink-300" : "text-neutral-400"
                  }`}
                >
                  {item.time}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* 5. Start Interview CTA */}
      <Button
        size="lg"
        onClick={handleStart}
        disabled={isLoading}
        className="w-full h-12 rounded-xl bg-gradient-to-r from-pink-600 via-pink-500 to-rose-500 hover:from-pink-700 hover:to-rose-600 text-white font-bold text-sm shadow-md shadow-pink-500/25 gap-2 cursor-pointer transition-all active:scale-[0.99]"
      >
        {isLoading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin text-white" />
            <span>Calibrating Voice Pipeline...</span>
          </>
        ) : (
          <>
            <Sparkles className="h-4 w-4 text-pink-100" />
            <span>Launch Live Voice Interview</span>
          </>
        )}
      </Button>
    </div>
  );
}
