"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  BookOpen,
  Code2,
  BarChart3,
  Target,
  GraduationCap,
  Users,
  Briefcase,
  ChevronRight,
  Sparkles,
  Compass,
  ArrowUpRight,
  TrendingUp,
} from "lucide-react";

export function Personas() {
  const [activeTab, setActiveTab] = useState<number>(0);

  return (
    <section
      id="personas"
      className="w-full bg-[#fbfbfd] py-20 md:py-28 scroll-mt-12 text-[#1d1d1f] border-t border-black/[0.06] relative overflow-hidden"
    >
      {/* Ambient background light gradients (Dark Blue) */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1100px] h-[550px] bg-gradient-to-tr from-[#002b5b]/10 via-[#003366]/5 to-transparent rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* ================= SECTION HEADER ================= */}
        <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16 relative">
          
          {/* Top-left handwritten note with curved arrow (Dark Blue) */}
          <div className="hidden lg:flex absolute -left-16 -top-4 flex-col items-start rotate-[-8deg] pointer-events-none select-none">
            <span className="font-serif italic text-[15px] text-[#002b5b] font-medium tracking-wide">
              Different Journeys.
              <br />
              One Platform.
            </span>
            <svg
              className="w-12 h-10 text-[#002b5b] mt-1 ml-4"
              viewBox="0 0 50 40"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            >
              <path d="M 5 5 Q 25 35 45 25" />
              <path d="M 40 20 L 46 25 L 43 32" />
            </svg>
          </div>

          <div className="inline-flex items-center gap-2 mb-3">
            <span className="w-8 h-px bg-[#002b5b]/40" />
            <span className="text-[12px] font-mono font-semibold text-[#002b5b] uppercase tracking-widest">
              The Audience
            </span>
            <span className="w-8 h-px bg-[#002b5b]/40" />
          </div>

          <h2 className="text-[34px] sm:text-[46px] font-bold tracking-tight text-[#1d1d1f] leading-[1.10]">
            Engineered for{" "}
            <span className="bg-gradient-to-r from-[#001f3f] via-[#002b5b] to-[#004080] bg-clip-text text-transparent">
              Every Milestone
            </span>
          </h2>

          <p className="mt-3 text-[16px] sm:text-[18px] text-[#6e6e73] font-normal leading-relaxed max-w-2xl mx-auto">
            From early-career students to Staff engineers and technical mentors.
          </p>
        </div>

        {/* ================= NATIVE 3D TIERED STAGE (CODE-CRAFTED) ================= */}
        <div className="w-full rounded-3xl border border-black/[0.08] bg-gradient-to-b from-white/95 via-white/80 to-[#f0f4f8]/50 backdrop-blur-2xl shadow-[0_25px_60px_-15px_rgba(0,43,91,0.12)] p-6 sm:p-10 relative overflow-hidden">
          
          {/* Subtle Stage Floor Grid (Dark Blue Tone) */}
          <div
            className="absolute inset-0 pointer-events-none opacity-30 z-0"
            style={{
              backgroundImage: `
                linear-gradient(to right, rgba(0, 43, 91, 0.08) 1px, transparent 1px),
                linear-gradient(to bottom, rgba(0, 43, 91, 0.08) 1px, transparent 1px)
              `,
              backgroundSize: "36px 36px",
              maskImage: "radial-gradient(ellipse at 50% 60%, black 40%, transparent 80%)",
              WebkitMaskImage: "radial-gradient(ellipse at 50% 60%, black 40%, transparent 80%)",
            }}
          />

          {/* 3 Interactive Milestone Podiums in a Row */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 relative z-10 items-end">
            
            {/* ================= STAGE 01: EARLY CAREER / FRESHER ================= */}
            <div className="relative group">
              {/* Podium Base Tier */}
              <div className="rounded-2xl border border-[#002b5b]/20 bg-white/85 backdrop-blur-xl p-6 shadow-[0_15px_35px_rgba(0,43,91,0.08)] flex flex-col justify-between min-h-[460px] relative overflow-hidden transition-all duration-300 hover:shadow-[0_20px_45px_rgba(0,43,91,0.16)] hover:-translate-y-1">
                
                {/* Dark Blue Rim at Top */}
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#001f3f] via-[#003366] to-[#001f3f]" />

                {/* Header Content */}
                <div>
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[11px] font-mono font-bold text-[#002b5b] uppercase tracking-wider block mb-1">
                        Early Career
                      </span>
                      <h3 className="text-[22px] font-bold text-[#1d1d1f] tracking-tight">
                        First-Year / Fresher
                      </h3>
                    </div>
                    {/* Big Translucent 01 */}
                    <span className="text-6xl font-black font-mono text-[#002b5b]/15 select-none leading-none">
                      01
                    </span>
                  </div>

                  <p className="mt-2 text-[12.5px] text-[#6e6e73] leading-relaxed">
                    Break out of tutorial paralysis and build a concrete roadmap toward tech internships.
                  </p>
                </div>

                {/* Center Visual Mockup: Learning Path + Quick Actions */}
                <div className="my-5 flex items-center gap-3">
                  
                  {/* Left Quick Navigation Strip */}
                  <div className="flex flex-col gap-1.5 shrink-0">
                    {[
                      { icon: BookOpen, label: "Learn" },
                      { icon: Code2, label: "Practice" },
                      { icon: BarChart3, label: "Build" },
                      { icon: Target, label: "Grow" },
                    ].map((item, i) => {
                      const Icon = item.icon;
                      return (
                        <div
                          key={i}
                          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#002b5b]/5 border border-[#002b5b]/15 text-[10px] font-medium text-[#002b5b] shadow-2xs hover:bg-[#002b5b]/10 transition-colors cursor-default"
                        >
                          <Icon className="w-3 h-3 text-[#002b5b]" />
                          <span>{item.label}</span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Dark Glass Card: "Your Learning Path" */}
                  <div className="flex-1 rounded-xl bg-[#141416] border border-white/10 p-3.5 shadow-xl text-white">
                    <span className="text-[10px] font-mono font-semibold text-white/50 uppercase tracking-wider block mb-2.5">
                      Your Learning Path
                    </span>

                    {/* Step Timeline */}
                    <div className="space-y-2">
                      {[
                        { title: "Core Concepts", done: true },
                        { title: "Projects", done: true },
                        { title: "Practice & DSA", done: true },
                        { title: "Apply & Improve", done: false },
                      ].map((step, idx) => (
                        <div key={idx} className="flex items-center gap-2 text-[11px]">
                          <span
                            className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                              step.done
                                ? "bg-[#2997ff] shadow-[0_0_8px_#2997ff]"
                                : "bg-white/20"
                            }`}
                          />
                          <span
                            className={
                              step.done ? "text-white font-medium" : "text-white/40"
                            }
                          >
                            {step.title}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Bottom Milestone Footer Pill */}
                <div className="pt-3 border-t border-black/[0.06] flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-7 h-7 rounded-lg bg-[#002b5b]/10 text-[#002b5b] flex items-center justify-center font-bold text-[12px]">
                      🎓
                    </span>
                    <div>
                      <span className="text-[11px] font-bold text-[#1d1d1f] block leading-tight">
                        STUDY SMARTER
                      </span>
                      <span className="text-[10px] text-[#86868b] font-medium">
                        BUILD SKILLS
                      </span>
                    </div>
                  </div>
                  <Link
                    href="/auth/login?redirect=/skill-match"
                    className="text-[#002b5b] hover:underline text-[12px] font-semibold inline-flex items-center gap-0.5"
                  >
                    <span>Roadmap</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

              </div>
            </div>

            {/* ================= STAGE 02: ADVISING & GUIDANCE / MENTOR ================= */}
            <div className="relative group lg:translate-y-[-14px]">
              {/* Elevated Center Tier */}
              <div className="rounded-2xl border-2 border-[#002b5b]/35 bg-white/95 backdrop-blur-xl p-6 shadow-[0_20px_45px_rgba(0,43,91,0.12)] flex flex-col justify-between min-h-[480px] relative overflow-hidden transition-all duration-300 hover:shadow-[0_25px_55px_rgba(0,43,91,0.2)] hover:-translate-y-1">
                
                {/* Center Dark Blue Rim */}
                <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#001f3f] via-[#003366] to-[#001f3f] shadow-[0_0_12px_rgba(0,43,91,0.5)]" />

                {/* Header Content */}
                <div>
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[11px] font-mono font-bold text-[#002b5b] uppercase tracking-wider block mb-1">
                        Advising &amp; Guidance
                      </span>
                      <h3 className="text-[22px] font-bold text-[#1d1d1f] tracking-tight">
                        Career Coach / Mentor
                      </h3>
                    </div>
                    {/* Big Translucent 02 */}
                    <span className="text-6xl font-black font-mono text-[#002b5b]/15 select-none leading-none">
                      02
                    </span>
                  </div>

                  <p className="mt-2 text-[12.5px] text-[#6e6e73] leading-relaxed">
                    Deliver actionable, data-backed guidance to mentees instead of vague encouragement.
                  </p>
                </div>

                {/* Center Visual Mockup: Skill Gap Analysis + Diagnostics */}
                <div className="my-5 space-y-3">
                  
                  {/* Floating Micro Pills */}
                  <div className="flex flex-wrap gap-1.5">
                    {["Personalized Guidance", "Gap Diagnostics", "Mentor Support"].map((pill, i) => (
                      <span
                        key={i}
                        className="px-2.5 py-1 rounded-full bg-[#002b5b]/5 border border-[#002b5b]/15 text-[9.5px] font-medium text-[#002b5b]"
                      >
                        {pill}
                      </span>
                    ))}
                  </div>

                  {/* Frosted Card: "Skill Gap Analysis" with Progress Bars */}
                  <div className="rounded-xl bg-[#fbfbfd] border border-[#002b5b]/15 p-3.5 shadow-sm space-y-2">
                    <span className="text-[10px] font-mono font-bold text-[#002b5b] uppercase tracking-wider block">
                      Skill Gap Analysis
                    </span>

                    <div className="space-y-1.5">
                      <div>
                        <div className="flex justify-between text-[10px] text-[#555] mb-0.5">
                          <span>System Design</span>
                          <span className="text-red-500 font-bold font-mono">Gap: L4 → L5</span>
                        </div>
                        <div className="w-full h-1.5 bg-black/[0.06] rounded-full overflow-hidden">
                          <div className="w-[50%] h-full bg-red-400 rounded-full" />
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between text-[10px] text-[#555] mb-0.5">
                          <span>Development</span>
                          <span className="text-[#002b5b] font-mono font-semibold">88%</span>
                        </div>
                        <div className="w-full h-1.5 bg-black/[0.06] rounded-full overflow-hidden">
                          <div className="w-[88%] h-full bg-[#002b5b] rounded-full" />
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between text-[10px] text-[#555] mb-0.5">
                          <span>Problem Solving</span>
                          <span className="text-[#003366] font-mono font-semibold">78%</span>
                        </div>
                        <div className="w-full h-1.5 bg-black/[0.06] rounded-full overflow-hidden">
                          <div className="w-[78%] h-full bg-[#003366] rounded-full" />
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between text-[10px] text-[#555] mb-0.5">
                          <span>Communication</span>
                          <span className="text-[#004080] font-mono font-semibold">92%</span>
                        </div>
                        <div className="w-full h-1.5 bg-black/[0.06] rounded-full overflow-hidden">
                          <div className="w-[92%] h-full bg-[#004080] rounded-full" />
                        </div>
                      </div>
                    </div>
                  </div>

                </div>

                {/* Bottom Milestone Footer Pill */}
                <div className="pt-3 border-t border-black/[0.06] flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-7 h-7 rounded-lg bg-[#002b5b]/10 text-[#002b5b] flex items-center justify-center font-bold text-[12px]">
                      👥
                    </span>
                    <div>
                      <span className="text-[11px] font-bold text-[#1d1d1f] block leading-tight">
                        GET EXPERT GUIDANCE
                      </span>
                      <span className="text-[10px] text-[#86868b] font-medium">
                        CLOSE YOUR GAPS
                      </span>
                    </div>
                  </div>
                  <Link
                    href="/auth/login?redirect=/talent-check"
                    className="text-[#002b5b] hover:underline text-[12px] font-semibold inline-flex items-center gap-0.5"
                  >
                    <span>Diagnostics</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

              </div>
            </div>

            {/* ================= STAGE 03: MID TO SENIOR SWE / CANDIDATE ================= */}
            <div className="relative group lg:translate-y-[-28px]">
              {/* Highest Summit Tier */}
              <div className="rounded-2xl border-2 border-[#002b5b]/45 bg-white/95 backdrop-blur-2xl p-6 shadow-[0_25px_55px_rgba(0,43,91,0.16)] flex flex-col justify-between min-h-[500px] relative overflow-hidden transition-all duration-300 hover:shadow-[0_30px_65px_rgba(0,43,91,0.24)] hover:-translate-y-1">
                
                {/* Highest Dark Blue Rim */}
                <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#001f3f] via-[#003366] to-[#001f3f] shadow-[0_0_16px_rgba(0,43,91,0.6)]" />

                {/* Header Content */}
                <div>
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[11px] font-mono font-bold text-[#002b5b] uppercase tracking-wider block mb-1">
                        Mid to Senior SWE
                      </span>
                      <h3 className="text-[22px] font-bold text-[#1d1d1f] tracking-tight">
                        Active Candidate
                      </h3>
                    </div>
                    {/* Big Translucent 03 */}
                    <span className="text-6xl font-black font-mono text-[#002b5b]/15 select-none leading-none">
                      03
                    </span>
                  </div>

                  <p className="mt-2 text-[12.5px] text-[#6e6e73] leading-relaxed">
                    Evaluate role readiness before applying and target high-probability Tier-1 roles.
                  </p>
                </div>

                {/* Center Visual Mockup: Readiness Radar + Best Fit Roles */}
                <div className="my-4 space-y-3">
                  
                  {/* Radar Chart + Best Fit Roles Grid */}
                  <div className="grid grid-cols-2 gap-2.5 items-center">
                    
                    {/* Native Code-Crafted Spider Radar Chart (Dark Blue) */}
                    <div className="rounded-xl bg-[#fbfbfd] border border-[#002b5b]/15 p-2.5 shadow-sm flex flex-col items-center">
                      <span className="text-[9.5px] font-mono font-bold text-[#002b5b] uppercase tracking-wider block mb-1 text-center">
                        Readiness Radar
                      </span>
                      
                      {/* SVG Spider Chart */}
                      <svg className="w-24 h-24" viewBox="0 0 100 100">
                        {/* Outer polygon web */}
                        <polygon
                          points="50,10 88,32 88,78 50,95 12,78 12,32"
                          fill="none"
                          stroke="rgba(0, 43, 91, 0.15)"
                          strokeWidth="1"
                        />
                        <polygon
                          points="50,25 73,38 73,69 50,81 27,69 27,38"
                          fill="none"
                          stroke="rgba(0, 43, 91, 0.12)"
                          strokeWidth="1"
                        />
                        {/* Radial Axis lines */}
                        <line x1="50" y1="50" x2="50" y2="10" stroke="rgba(0, 43, 91, 0.15)" strokeWidth="1" />
                        <line x1="50" y1="50" x2="88" y2="32" stroke="rgba(0, 43, 91, 0.15)" strokeWidth="1" />
                        <line x1="50" y1="50" x2="88" y2="78" stroke="rgba(0, 43, 91, 0.15)" strokeWidth="1" />
                        <line x1="50" y1="50" x2="50" y2="95" stroke="rgba(0, 43, 91, 0.15)" strokeWidth="1" />
                        <line x1="50" y1="50" x2="12" y2="78" stroke="rgba(0, 43, 91, 0.15)" strokeWidth="1" />
                        <line x1="50" y1="50" x2="12" y2="32" stroke="rgba(0, 43, 91, 0.15)" strokeWidth="1" />
                        
                        {/* Data Polygon */}
                        <polygon
                          points="50,18 82,36 78,74 50,88 22,72 24,35"
                          fill="rgba(0, 43, 91, 0.2)"
                          stroke="#002b5b"
                          strokeWidth="1.8"
                        />
                        {/* Vertex Dots */}
                        {[
                          [50, 18],
                          [82, 36],
                          [78, 74],
                          [50, 88],
                          [22, 72],
                          [24, 35],
                        ].map(([x, y], i) => (
                          <circle key={i} cx={x} cy={y} r="2.2" fill="#002b5b" />
                        ))}
                      </svg>
                      
                      <span className="text-[8.5px] font-mono text-[#002b5b] font-semibold mt-0.5">
                        88/100 Calibrated
                      </span>
                    </div>

                    {/* Best Fit Roles List */}
                    <div className="rounded-xl bg-[#fbfbfd] border border-[#002b5b]/15 p-2.5 shadow-sm space-y-1.5">
                      <span className="text-[9.5px] font-mono font-bold text-[#002b5b] uppercase tracking-wider block">
                        Best Fit Roles
                      </span>

                      {[
                        { company: "Google", role: "SWE L5" },
                        { company: "Meta", role: "ML Eng" },
                        { company: "Amazon", role: "SDE II" },
                        { company: "Stripe", role: "Senior" },
                      ].map((item, i) => (
                        <div
                          key={i}
                          className="flex items-center justify-between text-[10px] text-[#1d1d1f] hover:text-[#002b5b] transition-colors"
                        >
                          <span className="font-semibold">{item.company}</span>
                          <span className="text-[#6e6e73] font-mono text-[9px]">
                            {item.role} →
                          </span>
                        </div>
                      ))}
                    </div>

                  </div>

                </div>

                {/* Bottom Milestone Footer Pill */}
                <div className="pt-3 border-t border-black/[0.06] flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-7 h-7 rounded-lg bg-[#002b5b]/10 text-[#002b5b] flex items-center justify-center font-bold text-[12px]">
                      📊
                    </span>
                    <div>
                      <span className="text-[11px] font-bold text-[#1d1d1f] block leading-tight">
                        LAND THE RIGHT ROLE
                      </span>
                      <span className="text-[10px] text-[#86868b] font-medium">
                        GROW FASTER
                      </span>
                    </div>
                  </div>
                  <Link
                    href="/auth/login?redirect=/dashboard"
                    className="text-[#002b5b] hover:underline text-[12px] font-semibold inline-flex items-center gap-0.5"
                  >
                    <span>Assess</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

              </div>
            </div>

          </div>

          {/* Bottom-right handwritten note with curved arrow (Dark Blue) */}
          <div className="hidden lg:flex absolute right-8 bottom-3 items-center gap-2 rotate-[4deg] pointer-events-none select-none">
            <svg
              className="w-10 h-8 text-[#002b5b]"
              viewBox="0 0 40 30"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            >
              <path d="M 5 25 Q 15 5 35 15" />
              <path d="M 28 12 L 35 15 L 32 22" />
            </svg>
            <span className="font-serif italic text-[14px] text-[#002b5b] font-medium tracking-wide">
              From Learning to Earning
            </span>
          </div>

        </div>

      </div>
    </section>
  );
}

export default Personas;
