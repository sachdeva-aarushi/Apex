"use client";

import React, { useState, useRef, useCallback, useEffect } from "react";
import {
  Check,
  X,
  ShieldCheck,
  Sparkles,
  Lock,
  ChevronsLeftRight,
  TrendingUp,
  SlidersHorizontal,
  Compass,
  Building2,
  FileText,
  AlertCircle,
  Award,
} from "lucide-react";

export function BeforeAfter() {
  const [sliderPos, setSliderPos] = useState<number>(50);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const handleMove = useCallback((clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const percentage = Math.max(0, Math.min(100, (x / rect.width) * 100));
    setSliderPos(percentage);
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    setIsDragging(true);
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    handleMove(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    handleMove(e.clientX);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    setIsDragging(false);
    try {
      (e.target as HTMLElement).releasePointerCapture?.(e.pointerId);
    } catch {
      // ignore
    }
  };

  // Keyboard navigation support for accessibility
  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowLeft") {
      setSliderPos((prev) => Math.max(0, prev - 5));
    } else if (e.key === "ArrowRight") {
      setSliderPos((prev) => Math.min(100, prev + 5));
    }
  };

  return (
    <section
      id="comparison"
      className="w-full bg-[#fbfbfd] py-20 md:py-28 scroll-mt-12 text-[#1d1d1f] border-t border-black/[0.06] select-none"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-12">
        {/* Editorial Section Header */}
        <div className="mb-10 sm:mb-14 text-center sm:text-left flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div>
            <span className="text-[12px] font-mono font-semibold text-[#86868b] uppercase tracking-wider block mb-2">
              The Paradigm Shift / Candidate Dossier
            </span>
            <h2 className="text-[32px] sm:text-[44px] font-semibold tracking-tight text-[#1d1d1f] leading-[1.10]">
              Before &amp; After
            </h2>
            <p className="mt-3 text-[15px] sm:text-[17px] text-[#6e6e73] font-normal leading-relaxed max-w-2xl">
              Drag the channel slider to reveal the fundamental transformation from unparsed keyword guessing to an APEX rubric-calibrated readiness dossier.
            </p>
          </div>

          {/* Quick Toggle Pill Buttons */}
          <div className="flex items-center justify-center sm:justify-end gap-2 text-xs font-medium">
            <button
              onClick={() => setSliderPos(100)}
              className={`px-3.5 py-1.5 rounded-full border transition-all flex items-center gap-1.5 ${
                sliderPos > 70
                  ? "bg-red-50 text-red-700 border-red-300 font-semibold shadow-sm"
                  : "bg-white text-[#6e6e73] border-black/10 hover:border-black/20"
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-red-500 inline-block" />
              Before View
            </button>
            <button
              onClick={() => setSliderPos(50)}
              className={`px-3.5 py-1.5 rounded-full border transition-all ${
                sliderPos >= 40 && sliderPos <= 60
                  ? "bg-[#1d1d1f] text-white border-[#1d1d1f] font-semibold shadow-sm"
                  : "bg-white text-[#6e6e73] border-black/10 hover:border-black/20"
              }`}
            >
              50 / 50 Split
            </button>
            <button
              onClick={() => setSliderPos(0)}
              className={`px-3.5 py-1.5 rounded-full border transition-all flex items-center gap-1.5 ${
                sliderPos < 30
                  ? "bg-black text-white border-white/60 font-semibold shadow-sm"
                  : "bg-white text-[#6e6e73] border-black/10 hover:border-black/20"
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-white inline-block shadow-sm" />
              After View (B&amp;W)
            </button>
          </div>
        </div>

        {/* ================= BROWSER WINDOW MOCKUP CONTAINER ================= */}
        <div className="w-full rounded-2xl border border-black/[0.12] bg-white shadow-[0_20px_60px_-15px_rgba(0,0,0,0.12)] overflow-hidden">
          
          {/* Browser Chrome Header */}
          <div className="bg-[#f5f5f7] border-b border-black/[0.08] px-4 py-3 flex items-center justify-between gap-3">
            {/* Window Controls (Red, Yellow, Green) */}
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-[#ff5f56] border border-[#e0443e] inline-block" />
              <span className="w-3 h-3 rounded-full bg-[#ffbd2e] border border-[#dea123] inline-block" />
              <span className="w-3 h-3 rounded-full bg-[#27c93f] border border-[#1aab29] inline-block" />
            </div>

            {/* Address / URL Bar */}
            <div className="flex-1 max-w-xl mx-auto">
              <div className="bg-white border border-black/[0.08] rounded-lg px-3 py-1 flex items-center justify-center gap-2 text-[11.5px] font-mono text-[#6e6e73] shadow-sm">
                <Lock className="w-3 h-3 text-emerald-600 shrink-0" />
                <span className="truncate">
                  https://apex.ai/eval/alex-rivers/rubric-calibration
                </span>
                <span className="text-[10px] font-sans font-semibold bg-emerald-50 text-emerald-700 px-1.5 py-0.2 rounded border border-emerald-200 ml-1 hidden sm:inline-block">
                  LIVE BENCHMARK
                </span>
              </div>
            </div>

            {/* Right Status Badge */}
            <div className="hidden sm:flex items-center gap-2 text-[11px] font-mono text-[#86868b]">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-pulse" />
              <span>Interactive Slider</span>
            </div>
          </div>

          {/* ================= SLIDING CHANNEL COMPARISON BODY ================= */}
          <div
            ref={containerRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onKeyDown={handleKeyDown}
            tabIndex={0}
            className="relative w-full min-h-[640px] sm:min-h-[590px] overflow-hidden cursor-ew-resize select-none touch-none focus:outline-none focus:ring-2 focus:ring-[#0066cc]/40"
            aria-label="Before and After interactive comparison slider"
            role="slider"
            aria-valuenow={sliderPos}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            {/* ================= LAYER A (BASE / BEFORE: UNSTRUCTURED RESUME) ================= */}
            <div className="absolute inset-0 w-full h-full p-5 sm:p-8 md:p-10 bg-[#fafafa] flex flex-col justify-between overflow-y-auto pointer-events-none">
              {/* ATS Rejection Stamp */}
              <div className="absolute right-6 sm:right-12 bottom-20 border-2 border-red-500/35 text-red-500/40 font-mono font-extrabold text-[13px] sm:text-[15px] uppercase px-4 py-1.5 rounded-lg rotate-[-12deg] tracking-widest select-none pointer-events-none">
                ATS REJECTED · 0 RUBRIC DIAGNOSTICS
              </div>

              <div>
                {/* Header Tag */}
                <div className="flex items-center justify-between mb-4 border-b border-black/[0.06] pb-3">
                  <div className="flex items-center gap-2 text-[11.5px] font-mono font-semibold uppercase text-red-600">
                    <span className="w-2 h-2 rounded-full bg-red-500" />
                    <span>BEFORE / UNSTRUCTURED RAW RESUME</span>
                  </div>
                  <span className="text-red-700 font-bold bg-red-100/80 px-2.5 py-0.5 rounded border border-red-200 text-[11px] font-mono">
                    ATS Black Hole · Filter Mismatch
                  </span>
                </div>

                {/* Candidate Overview */}
                <div className="bg-white border border-red-200/60 rounded-xl p-4 sm:p-5 mb-5 shadow-sm">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <h3 className="text-[20px] font-bold text-[#1d1d1f] tracking-tight">
                        Alex Rivers — Software Engineer
                      </h3>
                      <div className="text-[11px] font-mono text-[#86868b] mt-0.5">
                        Resume_Final_v12_edit3.pdf · 84 Applications Dispatched · 0 Feedback Loops
                      </div>
                    </div>
                    <div className="inline-flex items-center gap-1.5 bg-red-50 text-red-700 px-3 py-1 rounded-md text-[11.5px] font-mono border border-red-200">
                      <AlertCircle className="w-3.5 h-3.5" />
                      <span>ATS Score: 34% (Dropped)</span>
                    </div>
                  </div>

                  <p className="mt-3 text-[12px] text-[#6e6e73] italic leading-relaxed bg-[#fbfbfd] p-3 rounded-lg border border-black/[0.04]">
                    “Results-driven, passionate team player with deep synergy in fast-paced agile environments delivering scalable web solutions across multiple cross-functional verticals...”
                  </p>
                </div>

                {/* Resume Traps & Failure Points */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-[12.5px]">
                  <div className="p-3.5 rounded-xl bg-white border border-black/[0.06] shadow-sm">
                    <div className="flex items-center gap-2 font-bold text-[#1d1d1f] mb-1">
                      <span className="text-red-500 font-mono text-[14px]">✕</span>
                      <span>Keyword Stuffing Without Proof</span>
                    </div>
                    <p className="text-[#6e6e73] leading-relaxed text-[12px]">
                      Stuffed with 35 buzzwords (Docker, K8s, AI, Python, Kafka) to trick regex filters, providing zero architectural depth verification.
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-white border border-black/[0.06] shadow-sm">
                    <div className="flex items-center gap-2 font-bold text-[#1d1d1f] mb-1">
                      <span className="text-red-500 font-mono text-[14px]">✕</span>
                      <span>Binary Rejection with Zero Feedback</span>
                    </div>
                    <p className="text-[#6e6e73] leading-relaxed text-[12px]">
                      Sent into company ATS portals. Silence followed by automated rejection templates with no insight into missing rubric criteria.
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-white border border-black/[0.06] shadow-sm">
                    <div className="flex items-center gap-2 font-bold text-[#1d1d1f] mb-1">
                      <span className="text-red-500 font-mono text-[14px]">✕</span>
                      <span>“Study Everything” Tutorial Paralysis</span>
                    </div>
                    <p className="text-[#6e6e73] leading-relaxed text-[12px]">
                      Grinding 150 random Leetcode puzzles without a diagnostic roadmap calibrated to what Big Tech L4 vs L5 actually tests.
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-white border border-black/[0.06] shadow-sm">
                    <div className="flex items-center gap-2 font-bold text-[#1d1d1f] mb-1">
                      <span className="text-red-500 font-mono text-[14px]">✕</span>
                      <span>Blind to Cultural &amp; Team Compatibility</span>
                    </div>
                    <p className="text-[#6e6e73] leading-relaxed text-[12px]">
                      Zero verification of engineering autonomy, incident on-call rigor, or architectural leadership, causing mismatched teams.
                    </p>
                  </div>
                </div>
              </div>

              {/* Footer Indicator */}
              <div className="pt-4 mt-6 border-t border-black/[0.08] flex justify-between items-center text-[11px] text-[#86868b] font-mono">
                <span>Status: Uncalibrated (Guesswork)</span>
                <span>Tier-1 Rubric Alignment: 0%</span>
              </div>
            </div>

            {/* ================= LAYER B (OVERLAY / AFTER: APEX CALIBRATED DOSSIER - BLACK & WHITE THEME) ================= */}
            <div
              className="absolute inset-0 w-full h-full p-5 sm:p-8 md:p-10 bg-black text-white flex flex-col justify-between overflow-y-auto pointer-events-none transition-[clip-path] duration-75 border-l border-white/20"
              style={{
                clipPath: `polygon(${sliderPos}% 0%, 100% 0%, 100% 100%, ${sliderPos}% 100%)`,
              }}
            >
              {/* Verified Watermark Stamp */}
              <div className="absolute right-6 sm:right-12 bottom-20 border-2 border-white/30 text-white/35 font-mono font-extrabold text-[13px] sm:text-[15px] uppercase px-4 py-1.5 rounded-lg rotate-[-12deg] tracking-widest select-none pointer-events-none">
                APEX VERIFIED · L5 READINESS CONFIRMED
              </div>

              <div>
                {/* Header Tag */}
                <div className="flex items-center justify-between mb-4 border-b border-white/15 pb-3">
                  <div className="flex items-center gap-2 text-[11.5px] font-mono font-semibold uppercase text-white">
                    <span className="w-2 h-2 rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.9)]" />
                    <span>AFTER / APEX BENCHMARKED DOSSIER</span>
                  </div>
                  <span className="text-black font-bold bg-white px-2.5 py-0.5 rounded border border-white text-[11px] font-mono tracking-tight">
                    88/100 CALIBRATED · L5 SENIOR SWE
                  </span>
                </div>

                {/* Candidate Overview */}
                <div className="bg-[#111111] border border-white/15 rounded-xl p-4 sm:p-5 mb-5 shadow-2xl backdrop-blur-sm">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-[20px] font-bold text-white tracking-tight">
                          Alex Rivers
                        </h3>
                        <span className="text-[10px] font-mono font-bold bg-white text-black px-2 py-0.5 rounded tracking-wide">
                          L5 SENIOR SWE
                        </span>
                      </div>
                      <div className="text-[11px] font-mono text-[#a1a1aa] mt-0.5 font-medium">
                        Verified Competency Dossier · 12 RADIX Evaluated · Tier-1 Calibrated
                      </div>
                    </div>

                    {/* Readiness Score Box */}
                    <div className="flex items-center gap-3 bg-black border border-white/25 px-3.5 py-1.5 rounded-lg shadow-sm">
                      <div className="text-right">
                        <div className="text-[9px] text-[#71717a] font-mono uppercase tracking-wider">Readiness Bar</div>
                        <div className="text-[22px] font-extrabold text-white leading-none font-mono">
                          88/100
                        </div>
                      </div>
                      <Award className="w-6 h-6 text-white" />
                    </div>
                  </div>

                  {/* Score breakdown strip */}
                  <div className="mt-3.5 grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] font-mono bg-black border border-white/10 p-2.5 rounded-lg">
                    <div>
                      <span className="text-[#71717a] block text-[10px]">TECH DEPTH</span>
                      <strong className="text-white font-semibold">92% Tier-1 Bar</strong>
                    </div>
                    <div>
                      <span className="text-[#71717a] block text-[10px]">SYSTEM DESIGN</span>
                      <strong className="text-white font-semibold">89% L5 Consensus</strong>
                    </div>
                    <div>
                      <span className="text-[#71717a] block text-[10px]">EXECUTION RIGOR</span>
                      <strong className="text-white font-semibold">91% Production Bar</strong>
                    </div>
                    <div>
                      <span className="text-[#71717a] block text-[10px]">CULTURE FIT</span>
                      <strong className="text-white font-semibold">81% Autonomy</strong>
                    </div>
                  </div>
                </div>

                {/* Structured Verified Capabilities */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-[12.5px]">
                  <div className="p-3.5 rounded-xl bg-[#111111] border border-white/10 hover:border-white/30 shadow-md transition-colors">
                    <div className="flex items-center gap-2 font-bold text-white mb-1">
                      <span className="text-white font-mono text-[14px]">✓</span>
                      <span>12 RADIX Competency Deconstruction</span>
                    </div>
                    <p className="text-[#a1a1aa] leading-relaxed text-[12px]">
                      Extracted verified engineering depth: Distributed Systems (L5), Sharded Storage (L5), Concurrency &amp; Locks (L4), Production SWE Rigor (L5).
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-[#111111] border border-white/10 hover:border-white/30 shadow-md transition-colors">
                    <div className="flex items-center gap-2 font-bold text-white mb-1">
                      <span className="text-white font-mono text-[14px]">✓</span>
                      <span>Actionable Gap Level Diagnostics</span>
                    </div>
                    <p className="text-[#a1a1aa] leading-relaxed text-[12px]">
                      Pinpointed exact rubric gap: <em className="text-white font-normal underline decoration-white/40">System Design L4 → L5 (Multi-Region Consensus)</em> with a 3-week targeted study curriculum.
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-[#111111] border border-white/10 hover:border-white/30 shadow-md transition-colors">
                    <div className="flex items-center gap-2 font-bold text-white mb-1">
                      <span className="text-white font-mono text-[14px]">✓</span>
                      <span>AI Career Advisor Mock Sparring</span>
                    </div>
                    <p className="text-[#a1a1aa] leading-relaxed text-[12px]">
                      Rehearsed high-pressure technical trade-off questions and behavioral loops with simulated Principal Engineering interviewers.
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-[#111111] border border-white/10 hover:border-white/30 shadow-md transition-colors">
                    <div className="flex items-center gap-2 font-bold text-white mb-1">
                      <span className="text-white font-mono text-[14px]">✓</span>
                      <span>Ranked Company Matches &amp; Verified Apps</span>
                    </div>
                    <p className="text-[#a1a1aa] leading-relaxed text-[12px]">
                      Prioritized top employers by technical overlap and autonomy compatibility: <strong className="text-white">Google L5 (96% Match)</strong>, <strong className="text-white">Stripe (92% Fit)</strong>.
                    </p>
                  </div>
                </div>
              </div>

              {/* Footer Indicator */}
              <div className="pt-4 mt-6 border-t border-white/10 flex justify-between items-center text-[11px] text-[#71717a] font-mono">
                <span className="text-white/90">Status: Verified &amp; Cryptographically Benchmarked</span>
                <span className="text-white font-semibold">Tier-1 Rubric Alignment: 88/100</span>
              </div>
            </div>

            {/* ================= DRAGGABLE SLIDER DIVIDER LINE & HANDLE ================= */}
            <div
              className="absolute top-0 bottom-0 z-30 pointer-events-none"
              style={{ left: `${sliderPos}%` }}
            >
              {/* Vertical Glowing Line */}
              <div
                className={`absolute top-0 bottom-0 -left-[1.5px] w-[3px] bg-gradient-to-b from-black via-white to-black shadow-[0_0_10px_rgba(255,255,255,0.8)] transition-opacity duration-200 ${
                  sliderPos <= 0 || sliderPos >= 100 ? "opacity-0" : "opacity-100"
                }`}
              />

              {/* Circular Pill Handle with boundary clamp */}
              <div
                className={`absolute top-1/2 -translate-y-1/2 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-white border-2 border-black shadow-[0_8px_30px_rgba(0,0,0,0.45)] flex items-center justify-center text-black transition-transform pointer-events-auto ${
                  isDragging ? "scale-110 shadow-[0_8px_30px_rgba(0,0,0,0.6)]" : "hover:scale-105"
                }`}
                style={{
                  left:
                    sliderPos <= 0
                      ? "24px"
                      : sliderPos >= 100
                      ? "-24px"
                      : "0px",
                  transform: "translate(-50%, -50%)",
                }}
                title="Drag to compare Before and After"
              >
                <ChevronsLeftRight className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.5]" />
              </div>
            </div>

            {/* Floating Bottom Indicator Badges */}
            <div className="absolute bottom-4 left-4 z-20 pointer-events-auto">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setSliderPos(100);
                }}
                className="bg-white/95 backdrop-blur-md px-3 py-1.5 rounded-full border border-black/10 shadow-lg text-[11.5px] font-medium text-[#1d1d1f] hover:bg-white flex items-center gap-2 transition-all hover:scale-105"
              >
                <span className="w-2.5 h-2.5 rounded-full bg-red-500 inline-block shadow-sm" />
                <span>Before (Resume)</span>
              </button>
            </div>

            <div className="absolute bottom-4 right-4 z-20 pointer-events-auto">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setSliderPos(0);
                }}
                className="bg-black/95 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-white/40 shadow-xl text-[11.5px] font-medium text-white hover:bg-[#1a1a1a] flex items-center gap-2 transition-all hover:scale-105"
              >
                <span className="w-2.5 h-2.5 rounded-full bg-white inline-block shadow-[0_0_6px_rgba(255,255,255,0.9)]" />
                <span>After (APEX Dossier)</span>
              </button>
            </div>

          </div>

          {/* Bottom Window Sub-bar */}
          <div className="bg-[#f5f5f7] border-t border-black/[0.08] px-4 py-2.5 flex flex-col sm:flex-row items-center justify-between text-[11px] text-[#86868b] gap-2 font-mono">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
              <span>APEX Engine v2.4 Active · Real-time Rubric Parsing</span>
            </div>
            <div className="flex items-center gap-3">
              <span>Drag handle left or right to explore diagnostics</span>
              <span>•</span>
              <span className="text-[#0066cc]">L5 Tier-1 Standard</span>
            </div>
          </div>
        </div>

        {/* Footnote Row */}
        <div className="mt-8 pt-6 border-t border-black/[0.08] flex flex-col sm:flex-row items-center justify-between text-[12px] text-[#86868b] gap-3">
          <span>Original engineering experience preserved. Competencies deconstructed, verified, and rubric-calibrated.</span>
          <span className="font-mono text-[11px]">Calibrated against Google L5, Meta E5, and Stripe L3+ engineering rubrics.</span>
        </div>
      </div>
    </section>
  );
}

export default BeforeAfter;

