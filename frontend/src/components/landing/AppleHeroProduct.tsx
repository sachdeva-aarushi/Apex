"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  CheckCircle2,
  TrendingUp,
  Cpu,
  Layers,
  Sparkles,
  ArrowRight,
  Target,
  Zap,
  Building2,
} from "lucide-react";

export function AppleHeroProduct() {
  const [activeTab, setActiveTab] = useState<"overview" | "radix" | "culture">("overview");

  return (
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-6">
      {/* Product Device Chassis with Apple Product Shadow */}
      <div className="relative rounded-[20px] bg-white border border-[#e0e0e0] apple-product-shadow overflow-hidden transition-all duration-300">
        
        {/* Sleek Minimalist Window Header */}
        <div className="h-10 px-4 bg-[#fafafc] border-b border-[#e0e0e0] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#d2d2d7]" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#d2d2d7]" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#d2d2d7]" />
            <span className="ml-3 text-[11px] font-normal text-[#7a7a7a] tracking-tight hidden sm:inline">
              apex.ai/candidate-intelligence/report/l6-infrastructure
            </span>
          </div>

          {/* Interactive Switcher */}
          <div className="flex items-center p-0.5 rounded-full bg-[#f0f0f0] text-[11px]">
            <button
              onClick={() => setActiveTab("overview")}
              className={`px-3 py-0.5 rounded-full transition-all ${
                activeTab === "overview"
                  ? "bg-white text-[#1d1d1f] shadow-xs font-semibold"
                  : "text-[#7a7a7a] hover:text-[#1d1d1f]"
              }`}
            >
              Readiness Score
            </button>
            <button
              onClick={() => setActiveTab("radix")}
              className={`px-3 py-0.5 rounded-full transition-all ${
                activeTab === "radix"
                  ? "bg-white text-[#1d1d1f] shadow-xs font-semibold"
                  : "text-[#7a7a7a] hover:text-[#1d1d1f]"
              }`}
            >
              12 RADIX Breakdown
            </button>
            <button
              onClick={() => setActiveTab("culture")}
              className={`px-3 py-0.5 rounded-full transition-all ${
                activeTab === "culture"
                  ? "bg-white text-[#1d1d1f] shadow-xs font-semibold"
                  : "text-[#7a7a7a] hover:text-[#1d1d1f]"
              }`}
            >
              Culture & Team Fit
            </button>
          </div>
        </div>

        {/* Dashboard Content Area */}
        <div className="p-6 sm:p-8 bg-white">
          
          {/* Candidate Target Context */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 mb-6 border-b border-[#f0f0f0] gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[12px] font-semibold text-[#0066cc] tracking-wide uppercase">
                  Target Evaluation
                </span>
                <span className="text-[#d2d2d7]">·</span>
                <span className="text-[12px] text-[#7a7a7a]">
                  Calibrated against Google L6 / Meta IC6 Rubric
                </span>
              </div>
              <h2 className="text-[20px] sm:text-[22px] font-semibold text-[#1d1d1f] tracking-tight mt-1">
                Staff Distributed Systems Engineer
              </h2>
            </div>

            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#f5f5f7] text-[12px] font-semibold text-[#1d1d1f]">
                <ShieldCheck className="w-3.5 h-3.5 text-[#0066cc]" />
                Verified Candidate Profile
              </span>
              <span className="text-[12px] text-[#7a7a7a]">
                Updated 2h ago
              </span>
            </div>
          </div>

          {/* TAB 1: OVERVIEW */}
          {activeTab === "overview" && (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              {/* Left Score Hero Card */}
              <div className="md:col-span-5 p-6 rounded-[18px] bg-[#f5f5f7] border border-[#e0e0e0] flex flex-col justify-between">
                <div>
                  <span className="text-[12px] uppercase font-semibold text-[#7a7a7a] tracking-wider block">
                    Composite Readiness Score
                  </span>
                  <div className="flex items-baseline gap-2 mt-2">
                    <span className="text-[54px] sm:text-[64px] font-semibold text-[#1d1d1f] tracking-tight leading-none">
                      94%
                    </span>
                    <span className="text-[15px] font-semibold text-[#0066cc]">
                      Strong Fit
                    </span>
                  </div>
                  <p className="mt-2 text-[13px] text-[#7a7a7a] leading-relaxed">
                    Exceeds baseline qualification bar for 14 of 16 engineering competencies required for Tier-1 engineering bands.
                  </p>
                </div>

                <div className="mt-6 pt-5 border-t border-[#e0e0e0] space-y-3">
                  <div>
                    <div className="flex justify-between text-[12px] mb-1.5">
                      <span className="font-semibold text-[#1d1d1f]">Technical Competency (65% Weight)</span>
                      <span className="font-semibold text-[#0066cc]">96%</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-[#e0e0e0] overflow-hidden">
                      <div className="h-full bg-[#0066cc] rounded-full w-[96%]" />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-[12px] mb-1.5">
                      <span className="font-semibold text-[#1d1d1f]">Team & Culture Fit (35% Weight)</span>
                      <span className="font-semibold text-[#1d1d1f]">90%</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-[#e0e0e0] overflow-hidden">
                      <div className="h-full bg-[#1d1d1f] rounded-full w-[90%]" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Diagnostic Highlights */}
              <div className="md:col-span-7 flex flex-col gap-4">
                {/* Highlight 1: Verified Strengths */}
                <div className="p-5 rounded-[18px] border border-[#e0e0e0] bg-white">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[12px] font-semibold text-[#1d1d1f] uppercase tracking-wider flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-[#0066cc]" />
                      Core Verified Strengths
                    </span>
                    <span className="text-[12px] text-[#0066cc] font-medium">4 Verified Bars</span>
                  </div>
                  <div className="flex flex-wrap gap-2 mt-2.5">
                    {["Distributed Consensus (Raft/Paxos)", "High-Throughput Kafka Pipelines", "Microservices Resiliency (L6)", "Go & Rust Systems", "Multi-Region Cloud Arch"].map((item, i) => (
                      <span
                        key={i}
                        className="px-2.5 py-1 rounded-full bg-[#f5f5f7] text-[12px] text-[#1d1d1f] border border-[#e0e0e0]"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Highlight 2: Targeted Gap Closure */}
                <div className="p-5 rounded-[18px] border border-[#e0e0e0] bg-[#fafafc]">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[12px] font-semibold text-[#1d1d1f] uppercase tracking-wider flex items-center gap-1.5">
                      <Zap className="w-4 h-4 text-[#0066cc]" />
                      Targeted Gap Closure
                    </span>
                    <span className="text-[11px] text-[#7a7a7a]">1 Targeted Deficit</span>
                  </div>
                  <div className="mt-2 text-[13px] text-[#1d1d1f]">
                    <span className="font-semibold text-[#1d1d1f]">Large-Scale Cost Optimization (FinOps):</span>{" "}
                    <span className="text-[#7a7a7a]">
                      Resume demonstrates multi-cloud orchestration but misses explicit multimillion-dollar budget governance.
                    </span>
                  </div>
                  <div className="mt-3 flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-full bg-white border border-[#e0e0e0] text-[11px] font-medium text-[#0066cc]">
                      Suggested Roadmap: Cloud FinOps L3 Module
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: 12 RADIX BREAKDOWN */}
          {activeTab === "radix" && (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {[
                { name: "Coding & Clean Code", score: "98%", status: "Exceeds Bar", code: "RADIX-01" },
                { name: "DSA & Algorithmic Depth", score: "94%", status: "Exceeds Bar", code: "RADIX-02" },
                { name: "Object-Oriented Design", score: "96%", status: "Exceeds Bar", code: "RADIX-03" },
                { name: "Distributed System Design", score: "95%", status: "Exceeds Bar", code: "RADIX-04" },
                { name: "Cloud & Infrastructure", score: "92%", status: "Meets Bar", code: "RADIX-05" },
                { name: "Production Engineering", score: "94%", status: "Exceeds Bar", code: "RADIX-06" },
                { name: "Data & Storage Systems", score: "91%", status: "Meets Bar", code: "RADIX-07" },
                { name: "Network & Security", score: "93%", status: "Meets Bar", code: "RADIX-08" },
                { name: "Engineering Leadership", score: "95%", status: "Exceeds Bar", code: "RADIX-09" },
                { name: "Technical Communication", score: "94%", status: "Exceeds Bar", code: "RADIX-10" },
                { name: "Execution & Velocity", score: "92%", status: "Meets Bar", code: "RADIX-11" },
                { name: "Culture Compatibility", score: "90%", status: "Strong Fit", code: "RADIX-12" },
              ].map((cat, idx) => (
                <div key={idx} className="p-3.5 rounded-[14px] bg-[#f5f5f7] border border-[#e0e0e0]">
                  <div className="flex justify-between items-center text-[10px] text-[#7a7a7a]">
                    <span>{cat.code}</span>
                    <span className="font-semibold text-[#0066cc]">{cat.score}</span>
                  </div>
                  <div className="text-[13px] font-semibold text-[#1d1d1f] mt-1 line-clamp-1">
                    {cat.name}
                  </div>
                  <div className="text-[11px] text-[#7a7a7a] mt-0.5">
                    {cat.status}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* TAB 3: CULTURE FIT */}
          {activeTab === "culture" && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-5 rounded-[18px] bg-[#f5f5f7] border border-[#e0e0e0]">
                <span className="text-[11px] font-semibold uppercase text-[#7a7a7a] tracking-wider block">
                  Autonomy & Pace
                </span>
                <div className="text-[28px] font-semibold text-[#1d1d1f] mt-1">94%</div>
                <p className="mt-1.5 text-[12px] text-[#7a7a7a] leading-relaxed">
                  High alignment with decentralized, high-ownership team cadences (Google Cloud / Stripe standard).
                </p>
              </div>

              <div className="p-5 rounded-[18px] bg-[#f5f5f7] border border-[#e0e0e0]">
                <span className="text-[11px] font-semibold uppercase text-[#7a7a7a] tracking-wider block">
                  Collaboration Style
                </span>
                <div className="text-[28px] font-semibold text-[#1d1d1f] mt-1">91%</div>
                <p className="mt-1.5 text-[12px] text-[#7a7a7a] leading-relaxed">
                  Demonstrated async RFC proposal culture and cross-functional design review history.
                </p>
              </div>

              <div className="p-5 rounded-[18px] bg-[#f5f5f7] border border-[#e0e0e0]">
                <span className="text-[11px] font-semibold uppercase text-[#7a7a7a] tracking-wider block">
                  Burnout Protection
                </span>
                <div className="text-[28px] font-semibold text-[#0066cc] mt-1">Optimal</div>
                <p className="mt-1.5 text-[12px] text-[#7a7a7a] leading-relaxed">
                  On-call load, meeting density, and time-zone overlap matched within preferred candidate boundaries.
                </p>
              </div>
            </div>
          )}

        </div>

        {/* Footer Quick Action Bar */}
        <div className="px-6 sm:px-8 py-3.5 bg-[#fafafc] border-t border-[#e0e0e0] flex flex-col sm:flex-row items-start sm:items-center justify-between text-[12px] gap-2">
          <span className="text-[#7a7a7a]">
            Two-dimensional formula: 65% Technical Skills + 35% Team Culture Fit.
          </span>
          <Link
            href="/auth/login?redirect=/dashboard"
            className="text-[#0066cc] hover:underline font-medium inline-flex items-center gap-1 active:scale-95 transition-transform"
          >
            <span>Analyze Your Own Resume & Target JD</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

      </div>
    </div>
  );
}
