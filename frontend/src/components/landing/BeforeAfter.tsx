"use client";

import React from "react";
import { Check, X, ShieldCheck, FileText, Sparkles, Building2 } from "lucide-react";

export function BeforeAfter() {
  return (
    <section
      id="comparison"
      className="w-full bg-[#fbfbfd] py-20 md:py-28 scroll-mt-12 text-[#1d1d1f] border-t border-black/[0.06]"
    >
      <div className="max-w-6xl mx-auto px-6 lg:px-12">
        {/* Editorial Section Header */}
        <div className="mb-14 text-center sm:text-left">
          <span className="text-[12px] font-mono font-semibold text-[#86868b] uppercase tracking-wider block mb-2">
            The Paradigm Shift / Candidate Dossier
          </span>
          <h2 className="text-[34px] sm:text-[44px] font-semibold tracking-tight text-[#1d1d1f] leading-[1.10]">
            Before &amp; After
          </h2>
          <p className="mt-3 text-[16px] sm:text-[18px] text-[#6e6e73] font-normal leading-relaxed max-w-2xl">
            A fundamental transformation from keyword guessing to rubric-calibrated readiness.
          </p>
        </div>

        {/* Two Resume Sheets Side-by-Side (Matching reference document adaptation format) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-10">
          
          {/* ================= SHEET 1: BEFORE (UNPARSED RESUME) ================= */}
          <div className="flex flex-col">
            <div className="flex items-center justify-between mb-3 text-[12px] font-mono tracking-wider font-semibold text-[#86868b] uppercase">
              <span>Before / Unstructured Resume</span>
              <span className="text-red-600 font-bold bg-red-50 px-2.5 py-0.5 rounded border border-red-200/80 text-[11px]">
                ATS Black Hole
              </span>
            </div>

            {/* Document Paper Mockup */}
            <div className="w-full bg-white rounded-2xl border border-black/[0.12] shadow-2xl p-6 sm:p-8 flex flex-col justify-between relative overflow-hidden min-h-[580px] font-sans">
              {/* ATS Rejected Watermark Stamp */}
              <div className="absolute right-4 bottom-20 border-2 border-red-500/35 text-red-500/40 font-mono font-extrabold text-[13px] uppercase px-3 py-1 rounded rotate-[-12deg] tracking-widest pointer-events-none select-none">
                Rejected · 0 Diagnostics
              </div>

              {/* Header of unparsed resume */}
              <div className="border-b border-black/[0.08] pb-4 mb-5">
                <div className="text-[19px] font-bold text-[#1d1d1f] tracking-tight">
                  Alex R. — Software Engineer
                </div>
                <div className="text-[11px] text-[#86868b] mt-1 font-mono">
                  Resume_Final_v12_edit3.pdf · 80 Applications Sent
                </div>
                <p className="mt-2.5 text-[12px] text-[#6e6e73] italic leading-relaxed bg-[#fbfbfd] p-2.5 rounded-lg border border-black/[0.04]">
                  “Results-driven, passionate team player with deep synergy in fast-paced agile environments delivering scalable web solutions...”
                </p>
              </div>

              {/* Flawed Resume Experience Points */}
              <div className="space-y-4 text-[12px] text-[#333333]">
                <div>
                  <div className="flex items-center gap-2 font-bold text-[#1d1d1f] text-[13px] mb-1">
                    <span className="text-red-500 font-mono text-[14px]">✕</span>
                    <span>Keyword Stuffing Without Verification</span>
                  </div>
                  <p className="text-[12px] text-[#6e6e73] leading-relaxed pl-5">
                    Stuffed with 35 buzzwords (Docker, K8s, AI, Cloud, Python, Java) to trick regex filters, providing zero proof of architectural depth.
                  </p>
                </div>

                <div>
                  <div className="flex items-center gap-2 font-bold text-[#1d1d1f] text-[13px] mb-1">
                    <span className="text-red-500 font-mono text-[14px]">✕</span>
                    <span>Binary Rejection with Zero Feedback</span>
                  </div>
                  <p className="text-[12px] text-[#6e6e73] leading-relaxed pl-5">
                    Sent into ATS black holes. Silence followed by automated rejection templates with zero visibility into missing rubric bars.
                  </p>
                </div>

                <div>
                  <div className="flex items-center gap-2 font-bold text-[#1d1d1f] text-[13px] mb-1">
                    <span className="text-red-500 font-mono text-[14px]">✕</span>
                    <span>“Study Everything” Tutorial Paralysis</span>
                  </div>
                  <p className="text-[12px] text-[#6e6e73] leading-relaxed pl-5">
                    Grinding 150 random algorithmic puzzles with no targeted diagnostic roadmap calibrated to what Big Tech L4 vs L5 actually tests.
                  </p>
                </div>

                <div>
                  <div className="flex items-center gap-2 font-bold text-[#1d1d1f] text-[13px] mb-1">
                    <span className="text-red-500 font-mono text-[14px]">✕</span>
                    <span>Blind to Culture Compatibility</span>
                  </div>
                  <p className="text-[12px] text-[#6e6e73] leading-relaxed pl-5">
                    Zero evaluation of engineering autonomy, incident on-call, or pace of work, leading to mismatched teams and early burnout.
                  </p>
                </div>
              </div>

              {/* Footer page number & status */}
              <div className="pt-4 mt-6 border-t border-black/[0.08] flex justify-between items-center text-[10.5px] text-[#86868b] font-mono">
                <span>Status: Uncalibrated (Guesswork)</span>
                <span>Page 01 of 01</span>
              </div>
            </div>
          </div>

          {/* ================= SHEET 2: AFTER (APEX BENCHMARKED DOSSIER) ================= */}
          <div className="flex flex-col">
            <div className="flex items-center justify-between mb-3 text-[12px] font-mono tracking-wider font-semibold text-[#0066cc] uppercase">
              <span>After / APEX Benchmarked Dossier</span>
              <span className="text-[#0066cc] font-bold bg-[#0066cc]/10 px-2.5 py-0.5 rounded border border-[#0066cc]/20 text-[11px]">
                88/100 Calibrated
              </span>
            </div>

            {/* Document Paper Mockup */}
            <div className="w-full bg-white rounded-2xl border-2 border-[#0066cc]/30 shadow-2xl p-6 sm:p-8 flex flex-col justify-between relative overflow-hidden min-h-[580px] font-sans">
              {/* Verified Stamp Watermark */}
              <div className="absolute right-4 bottom-20 border-2 border-[#0066cc]/30 text-[#0066cc]/40 font-mono font-extrabold text-[13px] uppercase px-3 py-1 rounded rotate-[-12deg] tracking-widest pointer-events-none select-none">
                APEX Verified · L5 Ready
              </div>

              {/* Header of APEX Dossier */}
              <div className="border-b border-black/[0.08] pb-4 mb-5">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-[19px] font-bold text-[#1d1d1f] tracking-tight flex items-center gap-2">
                      <span>Alex R.</span>
                      <span className="text-[10px] font-mono font-bold bg-[#0066cc] text-white px-2 py-0.5 rounded">
                        L5 Senior SWE
                      </span>
                    </div>
                    <div className="text-[11px] text-[#0066cc] mt-1 font-mono font-medium">
                      Verified Competency Dossier · 12 RADIX Evaluated
                    </div>
                  </div>

                  {/* Readiness Meter */}
                  <div className="text-right">
                    <div className="text-[9.5px] text-[#86868b] font-mono uppercase">Readiness</div>
                    <div className="text-[22px] font-extrabold text-[#0066cc] leading-none font-mono">88/100</div>
                  </div>
                </div>

                {/* Score breakdown strip */}
                <div className="mt-3 flex gap-4 text-[11px] font-mono bg-[#f5f5f7] px-3 py-2 rounded-lg border border-black/[0.04]">
                  <div>
                    <span className="text-[#86868b]">65% Tech Depth:</span>{" "}
                    <strong className="text-[#1d1d1f] font-semibold">92% Tier-1 Bar</strong>
                  </div>
                  <div className="w-px bg-black/10" />
                  <div>
                    <span className="text-[#86868b]">35% Culture:</span>{" "}
                    <strong className="text-[#1d1d1f] font-semibold">81% High Autonomy</strong>
                  </div>
                </div>
              </div>

              {/* Verified Structured Competency Points */}
              <div className="space-y-4 text-[12px] text-[#333333]">
                <div>
                  <div className="flex items-center gap-2 font-bold text-[#1d1d1f] text-[13px] mb-1">
                    <span className="text-[#0066cc] font-mono text-[14px]">✓</span>
                    <span>12 RADIX Competency Deconstruction</span>
                  </div>
                  <p className="text-[12px] text-[#6e6e73] leading-relaxed pl-5">
                    Extracted verified engineering depth: Distributed Systems (L5), Data Storage (L5), Concurrency &amp; Locks (L4), Production SWE Rigor (L5).
                  </p>
                </div>

                <div>
                  <div className="flex items-center gap-2 font-bold text-[#1d1d1f] text-[13px] mb-1">
                    <span className="text-[#0066cc] font-mono text-[14px]">✓</span>
                    <span>Actionable Gap Level Diagnostics</span>
                  </div>
                  <p className="text-[12px] text-[#6e6e73] leading-relaxed pl-5">
                    Pinpointed exact rubric gap: <em>System Design L4 → L5 (Multi-region Consensus)</em> with a 3-week targeted study curriculum.
                  </p>
                </div>

                <div>
                  <div className="flex items-center gap-2 font-bold text-[#1d1d1f] text-[13px] mb-1">
                    <span className="text-[#0066cc] font-mono text-[14px]">✓</span>
                    <span>AI Career Advisor Mock Sparring</span>
                  </div>
                  <p className="text-[12px] text-[#6e6e73] leading-relaxed pl-5">
                    Rehearsed high-pressure technical trade-off questions and behavioral loops with simulated Principal Engineering interviewers.
                  </p>
                </div>

                <div>
                  <div className="flex items-center gap-2 font-bold text-[#1d1d1f] text-[13px] mb-1">
                    <span className="text-[#0066cc] font-mono text-[14px]">✓</span>
                    <span>Ranked Company Matches &amp; Verified Applications</span>
                  </div>
                  <p className="text-[12px] text-[#6e6e73] leading-relaxed pl-5">
                    Prioritized top employers by technical overlap and autonomy compatibility: <strong>Google L5 (96% Match)</strong>, <strong>Stripe (92% Fit)</strong>.
                  </p>
                </div>
              </div>

              {/* Footer page number & status */}
              <div className="pt-4 mt-6 border-t border-black/[0.08] flex justify-between items-center text-[10.5px] text-[#0066cc] font-mono">
                <span>Status: Verified &amp; Calibrated</span>
                <span>Page 01 of 01</span>
              </div>
            </div>
          </div>

        </div>

        {/* Footnote Row (Matching reference adaptation document) */}
        <div className="mt-10 pt-6 border-t border-black/[0.08] flex flex-col sm:flex-row items-center justify-between text-[12px] text-[#86868b] gap-3">
          <span>Original experience retained. Competencies structured, rubric-calibrated, and verified.</span>
          <span className="font-mono text-[11px]">Previews calibrated against Tier-1 Big Tech engineering rubrics.</span>
        </div>
      </div>
    </section>
  );
}

export default BeforeAfter;
