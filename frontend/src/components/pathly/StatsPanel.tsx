"use client";

import React from "react";
import { PathlyStats, PathlyGapItem, PathlyMermaid } from "@/lib/pathly-api";
import { MermaidDiagram } from "./MermaidDiagram";
import { Target, Clock, ShieldCheck, AlertTriangle } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface StatsPanelProps {
  stats?: PathlyStats;
  gaps?: PathlyGapItem[];
  mermaid?: PathlyMermaid;
}

export function StatsPanel({ stats, gaps = [], mermaid }: StatsPanelProps) {
  const readiness = stats?.readiness || 0;
  const totalHours = stats?.total_hours || 0;
  const availableHours = stats?.available_hours || 0;
  const variance = stats?.hours_variance || availableHours - totalHours;
  const topGaps = stats?.top_3_gaps || [];
  const strengths = stats?.strengths || [];

  const maxGap = gaps.length > 0 ? Math.max(...gaps.map((g) => g.gap)) : 1;

  return (
    <div className="space-y-6">
      {/* 4 Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {/* Card 1: Readiness */}
        <div className="rounded-xl border border-[#E4E4E7] bg-white p-4 space-y-1.5 shadow-xs">
          <div className="flex items-center justify-between text-xs text-neutral-500">
            <span>Overall Readiness</span>
            <Target className="w-3.5 h-3.5 text-neutral-700" />
          </div>
          <div className="text-2xl font-bold font-mono text-[#141414]">
            {readiness.toFixed(1)}%
          </div>
          <div className="text-[11px] text-neutral-400 font-mono">
            {readiness >= 75 ? "High Fit" : readiness >= 50 ? "Moderate Fit" : "Foundational"}
          </div>
        </div>

        {/* Card 2: Estimated Hours */}
        <div className="rounded-xl border border-[#E4E4E7] bg-white p-4 space-y-1.5 shadow-xs">
          <div className="flex items-center justify-between text-xs text-neutral-500">
            <span>Study Hours Needed</span>
            <Clock className="w-3.5 h-3.5 text-neutral-700" />
          </div>
          <div className="text-2xl font-bold font-mono text-[#141414]">
            {totalHours.toFixed(0)}h
          </div>
          <div className="text-[11px] text-neutral-400 font-mono">
            Based on 6h/gap unit
          </div>
        </div>

        {/* Card 3: Available Hours */}
        <div className="rounded-xl border border-[#E4E4E7] bg-white p-4 space-y-1.5 shadow-xs">
          <div className="flex items-center justify-between text-xs text-neutral-500">
            <span>Available Hours</span>
            <ShieldCheck className="w-3.5 h-3.5 text-neutral-700" />
          </div>
          <div className="text-2xl font-bold font-mono text-[#141414]">
            {availableHours.toFixed(0)}h
          </div>
          <div className="text-[11px] text-neutral-400 font-mono">
            Window capacity
          </div>
        </div>

        {/* Card 4: Hours Variance */}
        <div className="rounded-xl border border-[#E4E4E7] bg-white p-4 space-y-1.5 shadow-xs">
          <div className="flex items-center justify-between text-xs text-neutral-500">
            <span>Hours Variance</span>
            <AlertTriangle className="w-3.5 h-3.5 text-neutral-700" />
          </div>
          <div className={`text-2xl font-bold font-mono ${variance >= 0 ? "text-[#141414]" : "text-neutral-900"}`}>
            {variance >= 0 ? `+${variance.toFixed(0)}h` : `${variance.toFixed(0)}h`}
          </div>
          <div className="text-[11px] text-neutral-400 font-mono">
            {variance >= 0 ? "Sufficient buffer" : "Deficit (increase window)"}
          </div>
        </div>
      </div>

      {/* Strengths & Top Gaps Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Strengths Card */}
        <div className="rounded-xl border border-[#E4E4E7] bg-white p-5 shadow-xs space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-800">
            Core Profile Strengths
          </h4>
          {strengths.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {strengths.map((s, idx) => (
                <span
                  key={idx}
                  className="px-2.5 py-1 rounded-md text-xs font-medium bg-neutral-100 text-[#141414] border border-neutral-200"
                >
                  {s}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-xs text-neutral-400 italic">No strengths identified in context.</p>
          )}
        </div>

        {/* Top 3 Gaps Card */}
        <div className="rounded-xl border border-[#E4E4E7] bg-white p-5 shadow-xs space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-800">
            Top Priority Deficits
          </h4>
          {topGaps.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {topGaps.map((g, idx) => (
                <span
                  key={idx}
                  className="px-2.5 py-1 rounded-md text-xs font-medium bg-neutral-100 text-neutral-800 border border-neutral-200"
                >
                  {g}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-xs text-neutral-400 italic">No critical deficits detected.</p>
          )}
        </div>
      </div>

      {/* Gap Distribution Breakdown */}
      {gaps.length > 0 && (
        <div className="rounded-xl border border-[#E4E4E7] bg-white p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-[#E4E4E7]">
            <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-800">
              Deterministic Skill Gap Breakdown
            </h4>
            <span className="text-[11px] text-neutral-400 font-mono">
              Calibrated by RADIX Category Weights
            </span>
          </div>

          <div className="space-y-3">
            {gaps.map((gapItem, idx) => {
              const widthPct = Math.min(100, Math.round((gapItem.gap / Math.max(maxGap, 0.01)) * 100));

              return (
                <div key={idx} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[#141414] flex items-center gap-2">
                      <span className="px-1.5 py-0.5 rounded bg-neutral-100 text-[10px] font-mono text-neutral-800 border border-neutral-200">
                        {gapItem.category_code}
                      </span>
                      {gapItem.category_name}
                    </span>
                    <span className="font-mono text-neutral-500 text-[11px]">
                      Gap: {gapItem.gap.toFixed(2)} | W: {gapItem.weighted_gap.toFixed(2)} | {gapItem.hours}h
                    </span>
                  </div>
                  <div className="w-full bg-neutral-100 h-1.5 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#141414] rounded-full transition-all duration-300"
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Company Comparison Diagram */}
      {mermaid?.company_comparison && (
        <div className="rounded-xl border border-[#E4E4E7] bg-white p-5 shadow-xs space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-800">
            Benchmark Comparison & Radar
          </h4>
          <MermaidDiagram code={mermaid.company_comparison} theme="neutral" />
        </div>
      )}
    </div>
  );
}
