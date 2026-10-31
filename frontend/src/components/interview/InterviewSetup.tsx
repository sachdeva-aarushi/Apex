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
  ShieldAlert,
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
    icon: Briefcase,
    description: "STAR framework, culture fit, leadership, and conflict resolution",
  },
  {
    id: "technical",
    title: "Technical Breadth",
    icon: Code2,
    description: "Data structures, algorithms, coding concepts, and API fundamentals",
  },
  {
    id: "system_design",
    title: "System Design",
    icon: Layers,
    description: "Distributed architectures, scalability, databases, and trade-offs",
  },
  {
    id: "role_specific",
    title: "JD Role Specific",
    icon: Target,
    description: "Laser-targeted questions on your uploaded job description requirements",
  },
];

const DIFFICULTIES = [
  { id: "fresher", label: "Fresher", sub: "0-1 Years" },
  { id: "mid", label: "Mid-Level", sub: "2-4 Years" },
  { id: "senior", label: "Senior", sub: "5+ Years" },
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

  const candidateName = profile?.name || "Candidate";
  const skillCount = profile?.skills?.length || 0;

  return (
    <div className="space-y-6">
      {/* 1. Context Status Banners */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Profile Card */}
        {profile ? (
          <SpotlightCard className="p-4 rounded-2xl bg-white border border-[#E4E4E7] shadow-xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-neutral-100 flex items-center justify-center text-neutral-800 border border-neutral-200/60">
                  <User className="h-4 w-4" />
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold tracking-wider text-neutral-400">
                    Candidate Profile
                  </span>
                  <p className="text-xs font-bold text-[#141414]">
                    {candidateName} · {skillCount} skills loaded
                  </p>
                </div>
              </div>
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            </div>
          </SpotlightCard>
        ) : (
          <SpotlightCard className="p-4 rounded-2xl bg-amber-50/60 border border-amber-200 shadow-xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center">
                  <AlertCircle className="h-4 w-4" />
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold tracking-wider text-amber-800">
                    No Resume Loaded
                  </span>
                  <p className="text-xs text-amber-900 font-medium">
                    Upload resume for personalized feedback
                  </p>
                </div>
              </div>
              <Link href="/resume-parser">
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-xs text-amber-900 hover:bg-amber-100/80 gap-1 h-7 px-2"
                >
                  <span>Upload</span>
                  <ArrowRight className="h-3 w-3" />
                </Button>
              </Link>
            </div>
          </SpotlightCard>
        )}

        {/* JD Card */}
        {jd ? (
          <SpotlightCard className="p-4 rounded-2xl bg-white border border-[#E4E4E7] shadow-xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-neutral-100 flex items-center justify-center text-neutral-800 border border-neutral-200/60">
                  <Briefcase className="h-4 w-4" />
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold tracking-wider text-neutral-400">
                    Target Job Description
                  </span>
                  <p className="text-xs font-bold text-[#141414] truncate max-w-[200px]">
                    {jd.job_title} {jd.company_name ? `@ ${jd.company_name}` : ""}
                  </p>
                </div>
              </div>
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            </div>
          </SpotlightCard>
        ) : (
          <SpotlightCard className="p-4 rounded-2xl bg-amber-50/60 border border-amber-200 shadow-xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center">
                  <AlertCircle className="h-4 w-4" />
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold tracking-wider text-amber-800">
                    No Job Description
                  </span>
                  <p className="text-xs text-amber-900 font-medium">
                    Upload JD for role-targeted questions
                  </p>
                </div>
              </div>
              <Link href="/jd-analytics">
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-xs text-amber-900 hover:bg-amber-100/80 gap-1 h-7 px-2"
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
        <label className="text-xs font-bold uppercase tracking-wider text-neutral-500">
          Select Interview Domain
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {INTERVIEW_TYPES.map((t) => {
            const Icon = t.icon;
            const isSelected = selectedType === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setSelectedType(t.id)}
                className={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex items-start gap-3.5 ${
                  isSelected
                    ? "bg-indigo-50/60 border-indigo-500 ring-2 ring-indigo-500/20 shadow-xs"
                    : "bg-white hover:bg-neutral-50/80 border-[#E4E4E7]"
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                    isSelected
                      ? "bg-indigo-600 text-white"
                      : "bg-neutral-100 text-neutral-600"
                  }`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <h4
                    className={`text-sm font-bold ${
                      isSelected ? "text-indigo-950" : "text-[#141414]"
                    }`}
                  >
                    {t.title}
                  </h4>
                  <p className="text-xs text-neutral-500 mt-0.5 leading-relaxed">
                    {t.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Difficulty Calibration */}
      <div className="space-y-3">
        <label className="text-xs font-bold uppercase tracking-wider text-neutral-500">
          Target Seniority Bar
        </label>
        <div className="grid grid-cols-3 gap-3">
          {DIFFICULTIES.map((d) => {
            const isSelected = selectedDifficulty === d.id;
            return (
              <button
                key={d.id}
                type="button"
                onClick={() => setSelectedDifficulty(d.id)}
                className={`py-3 px-2 rounded-xl border text-center transition-all cursor-pointer ${
                  isSelected
                    ? "bg-[#141414] text-white border-[#141414] shadow-sm"
                    : "bg-white hover:bg-neutral-50 text-neutral-700 border-[#E4E4E7]"
                }`}
              >
                <p className="text-xs font-bold">{d.label}</p>
                <p
                  className={`text-[10px] mt-0.5 ${
                    isSelected ? "text-neutral-300" : "text-neutral-400"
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
          Session Length
        </label>
        <div className="grid grid-cols-3 gap-3">
          {[
            { num: 5, label: "5 Questions", time: "~10 mins (Quick)" },
            { num: 8, label: "8 Questions", time: "~20 mins (Standard)" },
            { num: 12, label: "12 Questions", time: "~30 mins (Full Mock)" },
          ].map((item) => {
            const isSelected = questionCount === item.num;
            return (
              <button
                key={item.num}
                type="button"
                onClick={() => setQuestionCount(item.num)}
                className={`py-3 px-3 rounded-xl border text-center transition-all cursor-pointer ${
                  isSelected
                    ? "bg-[#141414] text-white border-[#141414] shadow-sm"
                    : "bg-white hover:bg-neutral-50 text-neutral-700 border-[#E4E4E7]"
                }`}
              >
                <p className="text-xs font-bold">{item.label}</p>
                <p
                  className={`text-[10px] mt-0.5 ${
                    isSelected ? "text-neutral-300" : "text-neutral-400"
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
        className="w-full h-12 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-md shadow-indigo-600/20 gap-2 cursor-pointer transition-all active:scale-[0.99]"
      >
        {isLoading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin text-white" />
            <span>Calibrating AI Persona...</span>
          </>
        ) : (
          <>
            <Sparkles className="h-4 w-4 text-indigo-200" />
            <span>Start Voice Interview Session</span>
          </>
        )}
      </Button>
    </div>
  );
}

