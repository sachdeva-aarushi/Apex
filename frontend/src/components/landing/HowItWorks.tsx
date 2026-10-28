"use client";

import React from "react";
import { motion } from "framer-motion";
import { ShadowBars } from "@/components/ui/shadow-bars";
import {
  CheckCircle2,
  Sparkles,
  Bot,
  Target,
  FileText,
  ShieldCheck,
  TrendingUp,
  Cpu,
} from "lucide-react";

interface StepItem {
  number: number;
  title: string;
  tagline: string;
  description: string;
  graphic: React.ReactNode;
}

const STEPS: readonly StepItem[] = [
  {
    number: 1,
    title: "Ingest & Deconstruct",
    tagline: "Autonomous Parsing",
    description:
      "Drop your PDF resume and target job posting. APEX strips recruiter buzzwords and parses structured competencies mapped into the 12 RADIX taxonomy.",
    graphic: (
      <div className="w-full h-full p-5 flex flex-col justify-between bg-white text-[#1d1d1f] text-left">
        {/* Header Row */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2.5">
              <FileText className="w-5 h-5 text-[#003366] shrink-0" />
              <div>
                <span className="text-[12px] font-semibold text-[#1d1d1f] block leading-tight">
                  Resume & JD Ingest
                </span>
                <span className="text-[10px] text-[#86868b] font-mono">12 RADIX Schema</span>
              </div>
            </div>
            <span className="text-[10px] font-mono font-bold text-[#003366] bg-[#003366]/10 px-2.5 py-0.5 rounded-full border border-[#003366]/20">
              Parsed
            </span>
          </div>

          {/* Skill Tag Chips */}
          <div className="flex flex-wrap gap-1.5 pt-1">
            <span className="px-2.5 py-1 rounded-lg bg-[#f5f5f7] text-[10px] font-medium text-[#1d1d1f]">
              Distributed Systems
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-[#f5f5f7] text-[10px] font-medium text-[#1d1d1f]">
              K8s / Go
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-[#f5f5f7] text-[10px] font-medium text-[#1d1d1f]">
              Architecture
            </span>
          </div>
        </div>

        {/* Clean Footer Row */}
        <div className="pt-2.5 border-t border-black/[0.07] flex items-center gap-2 text-[10.5px] font-medium text-[#555558]">
          <CheckCircle2 className="w-3.5 h-3.5 text-[#003366] shrink-0" />
          <span className="truncate">Zero Recruiter Fluff · Instant Entity Extraction</span>
        </div>
      </div>
    ),
  },
  {
    number: 2,
    title: "Calibrate Readiness",
    tagline: "65/35 Two-Dimensional Math",
    description:
      "Review your transparent score: 65% verified technical depth against Big Tech rubrics + 35% culture compatibility. Zero black-box guessing.",
    graphic: (
      <div className="w-full h-full p-5 flex flex-col justify-between bg-white text-[#1d1d1f] text-left">
        {/* Score & Gauge Section */}
        <div>
          <div className="flex items-center justify-between mb-2.5">
            <div>
              <span className="text-[10px] text-[#86868b] font-medium block">Calibrated Score</span>
              <div className="flex items-baseline gap-1">
                <span className="text-2xl font-bold text-[#1d1d1f] tracking-tight">88</span>
                <span className="text-[11px] text-[#86868b] font-mono">/100</span>
              </div>
            </div>
            <ShieldCheck className="w-5 h-5 text-[#003366] shrink-0" />
          </div>

          {/* Dual Progress Gauges (Only Dark Blue) */}
          <div className="space-y-2">
            <div>
              <div className="flex justify-between text-[10px] text-[#555558] mb-0.5 font-medium">
                <span>65% Technical Depth</span>
                <span className="text-[#003366] font-mono font-bold">92%</span>
              </div>
              <div className="w-full h-1.5 bg-black/[0.06] rounded-full overflow-hidden">
                <div className="w-[92%] h-full bg-[#003366] rounded-full" />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-[10px] text-[#555558] mb-0.5 font-medium">
                <span>35% Culture Compatibility</span>
                <span className="text-[#003366] font-mono font-bold">81%</span>
              </div>
              <div className="w-full h-1.5 bg-black/[0.06] rounded-full overflow-hidden">
                <div className="w-[81%] h-full bg-[#003366] rounded-full" />
              </div>
            </div>
          </div>
        </div>

        {/* Clean Footer Row */}
        <div className="pt-2.5 border-t border-black/[0.07] flex items-center gap-2 text-[10.5px] font-medium text-[#555558]">
          <Sparkles className="w-3.5 h-3.5 text-[#003366] shrink-0" />
          <span className="truncate">Big Tech Rubric Calibrated · Zero Black-Box</span>
        </div>
      </div>
    ),
  },
  {
    number: 3,
    title: "Spar & Land Offers",
    tagline: "Targeted Gap Closure & Ranking",
    description:
      "Close exact rubric level gaps (e.g. System Design L4 vs L5) with AI Career Advisor mock sparring, and match with verified top company offers.",
    graphic: (
      <div className="w-full h-full p-5 flex flex-col justify-between bg-white text-[#1d1d1f] text-left">
        {/* Sparring & Offer Content */}
        <div className="space-y-2.5">
          {/* AI Advisor Prompt Snippet */}
          <div className="flex items-start gap-2.5">
            <Bot className="w-5 h-5 text-[#003366] shrink-0 mt-0.5" />
            <div className="text-[11px] text-[#1d1d1f] leading-snug">
              <span className="text-[#003366] font-bold font-mono block text-[9.5px] mb-0.5">
                System Design L5 Sparring
              </span>
              <span>“How would you partition write-heavy counters across 3 AZs?”</span>
            </div>
          </div>

          {/* Top Ranked Company Row */}
          <div className="flex items-center justify-between pt-1">
            <span className="text-[11.5px] text-[#1d1d1f] font-semibold">
              Google L5 · Senior Backend
            </span>
            <span className="text-[10px] font-mono font-bold text-[#003366] bg-[#003366]/10 px-2 py-0.5 rounded-full border border-[#003366]/20">
              96% Fit
            </span>
          </div>
        </div>

        {/* Clean Footer Row */}
        <div className="pt-2.5 border-t border-black/[0.07] flex items-center gap-2 text-[10.5px] font-medium text-[#555558]">
          <Target className="w-3.5 h-3.5 text-[#003366] shrink-0" />
          <span className="truncate">L4 → L5 Level Ups · Top Percentile Ranking</span>
        </div>
      </div>
    ),
  },
] as const;

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="w-full bg-[#121214] py-20 md:py-28 scroll-mt-12 text-white border-t border-white/5 relative overflow-hidden"
    >
      {/* Shadow Bars Background (This portion only) */}
      <ShadowBars />

      <div className="max-w-6xl mx-auto px-6 lg:px-12 relative z-10">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 md:mb-20">
          <span className="text-[12px] font-semibold text-[#86868b] uppercase tracking-wider block mb-3">
            How It Works
          </span>

          <h2 className="text-[32px] sm:text-[42px] font-semibold tracking-tight text-white leading-[1.12]">
            Three Steps From Raw Experience To Verified Engineering Readiness.
          </h2>

          <p className="mt-4 text-[16px] sm:text-[18px] text-[#a1a1a6] font-normal leading-relaxed max-w-2xl mx-auto">
            From resume deconstruction to 65/35 score calibration, interview sparring, and top company ranking.
          </p>
        </div>

        {/* Horizontal Process Stepper Flow (Inspired by reference design) */}
        <div className="relative">
          {/* Horizontal connecting track with moving blue simulation pulse */}
          <div className="hidden md:block absolute top-[228px] left-[16.66%] right-[16.66%] h-0.5 z-0 pointer-events-none">
            {/* Base dashed line */}
            <div className="w-full h-full border-t-2 border-dashed border-white/20" />

            {/* Glowing blue energy beam / moving simulation */}
            <motion.div
              className="absolute -top-[3px] h-2 w-48 bg-gradient-to-r from-transparent via-[#2997ff] to-transparent blur-[1px] opacity-90"
              animate={{
                left: ["-15%", "105%"],
              }}
              transition={{
                duration: 2.8,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />

            {/* Crisp moving blue particle with aura */}
            <motion.div
              className="absolute -top-[3px] w-2.5 h-2.5 rounded-full bg-white shadow-[0_0_10px_#2997ff,0_0_20px_#0071e3]"
              animate={{
                left: ["-5%", "102%"],
              }}
              transition={{
                duration: 2.8,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />
          </div>

          {/* 3 Step Columns in Horizontal Row */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-8 lg:gap-10 relative z-10">
            {STEPS.map((s) => (
              <div key={s.number} className="flex flex-col items-center text-center group">
                {/* 1. Visual Graphic Box on Top (Clean Bright Card Surface) */}
                <div className="w-full h-[185px] rounded-2xl border border-white/20 hover:border-white/40 overflow-hidden shadow-2xl transition-all duration-300 mb-6 bg-white">
                  {s.graphic}
                </div>

                {/* 2. Number Badge Sitting on Connector Line (Dark Blue) */}
                <div className="relative flex items-center justify-center mb-5">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-b from-[#0a2f5c] to-[#001f3f] border border-[#2997ff]/60 text-white font-extrabold text-[15px] flex items-center justify-center shadow-[0_0_20px_rgba(0,102,204,0.6)] shrink-0 z-10 group-hover:scale-110 group-hover:border-[#2997ff] group-hover:shadow-[0_0_25px_rgba(41,151,255,0.8)] transition-all">
                    {s.number}
                  </div>
                </div>

                {/* 3. Title & Description Below */}
                <div className="space-y-2 max-w-sm">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-white/50 block">
                    {s.tagline}
                  </span>
                  <h3 className="text-[20px] font-semibold text-white tracking-tight leading-snug">
                    {s.title}
                  </h3>
                  <p className="text-[13px] text-[#a1a1a6] leading-relaxed pt-1">
                    {s.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default HowItWorks;
