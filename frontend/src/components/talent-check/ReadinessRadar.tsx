"use client";

import React, { useMemo } from "react";
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Legend,
  Tooltip,
} from "recharts";
import { RadarCategoryScore } from "@/types/apex";
import { TrendingUp, AlertTriangle, ShieldCheck } from "lucide-react";

interface ReadinessRadarProps {
  radarData: RadarCategoryScore[];
  companyName?: string;
}

export function ReadinessRadar({ radarData, companyName = "Company Benchmark" }: ReadinessRadarProps) {
  // Format data for Recharts
  const chartData = useMemo(() => {
    return radarData.map((item) => ({
      category: item.category_name,
      candidate: item.candidate_score,
      company: item.company_benchmark,
      gap: item.gap,
      fullMark: 10,
    }));
  }, [radarData]);

  // Identify strengths & biggest gaps
  const { strengths, topGaps } = useMemo(() => {
    const sortedByGap = [...radarData].sort((a, b) => b.gap - a.gap);
    const gapsOnly = sortedByGap.filter((item) => item.gap > 0);
    const strongItems = [...radarData]
      .filter((item) => item.candidate_score >= item.company_benchmark)
      .sort((a, b) => b.candidate_score - a.candidate_score);

    return {
      strengths: strongItems.slice(0, 3),
      topGaps: gapsOnly.slice(0, 3),
    };
  }, [radarData]);

  return (
    <div className="w-full space-y-5">
      <div className="w-full h-[400px] sm:h-[440px] flex items-center justify-center bg-gradient-to-b from-white to-neutral-50/50 rounded-2xl p-2 sm:p-4 border border-neutral-100">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart cx="50%" cy="50%" outerRadius="70%" data={chartData}>
            <PolarGrid stroke="#E4E4E7" strokeDasharray="3 3" />
            <PolarAngleAxis
              dataKey="category"
              tick={{ fill: "#141414", fontSize: 11, fontWeight: 700 }}
            />
            <PolarRadiusAxis
              angle={30}
              domain={[0, 10]}
              tick={{ fill: "#A1A1AA", fontSize: 10 }}
            />
            <Tooltip
              content={({ active, payload, label }) => {
                if (active && payload && payload.length) {
                  const data = payload[0].payload;
                  const delta = (data.candidate - data.company).toFixed(1);
                  const isExceeding = Number(delta) >= 0;

                  return (
                    <div className="rounded-xl border border-neutral-800 bg-[#141414] p-3 text-xs text-white shadow-xl space-y-1.5 min-w-[180px]">
                      <p className="font-bold text-neutral-200 border-b border-neutral-700/80 pb-1">
                        {label}
                      </p>
                      <div className="flex justify-between items-center text-neutral-300">
                        <span className="flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-emerald-500" />
                          Your Rating:
                        </span>
                        <span className="font-bold text-white">{data.candidate}/10</span>
                      </div>
                      <div className="flex justify-between items-center text-neutral-400">
                        <span className="flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-neutral-400" />
                          {companyName}:
                        </span>
                        <span className="font-bold text-neutral-300">{data.company}/10</span>
                      </div>
                      <div className="pt-1 border-t border-neutral-800 flex justify-between text-[11px] font-semibold">
                        <span>Alignment Delta:</span>
                        <span className={isExceeding ? "text-emerald-400" : "text-rose-400"}>
                          {isExceeding ? `+${delta}` : delta} pts
                        </span>
                      </div>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Legend
              wrapperStyle={{
                paddingTop: "14px",
                fontSize: "12px",
                fontWeight: 600,
                color: "#141414",
              }}
            />
            <Radar
              name="Your Candidate Profile"
              dataKey="candidate"
              stroke="#10B981"
              fill="#10B981"
              fillOpacity={0.28}
              strokeWidth={2.5}
            />
            <Radar
              name={`${companyName} Target Bar`}
              dataKey="company"
              stroke="#18181B"
              strokeDasharray="4 4"
              fill="#18181B"
              fillOpacity={0.08}
              strokeWidth={1.75}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>

      {/* Quick Competency Signals: Strengths & Deficits */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
        {/* Top Strengths */}
        <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/50 p-3.5 space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-800">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            <span>Top Profile Strengths vs Benchmark</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {strengths.length > 0 ? (
              strengths.map((item, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-white border border-emerald-200 text-emerald-800 shadow-2xs"
                >
                  <span>{item.category_name}</span>
                  <span className="text-[10px] text-emerald-600">({item.candidate_score}/10)</span>
                </span>
              ))
            ) : (
              <span className="text-xs text-neutral-500">All competencies calibrated within parity.</span>
            )}
          </div>
        </div>

        {/* Priority Remediation Focus */}
        <div className="rounded-xl border border-rose-200/80 bg-rose-50/50 p-3.5 space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-rose-800">
            <AlertTriangle className="h-4 w-4 text-rose-600" />
            <span>Priority Remediation Focus</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {topGaps.length > 0 ? (
              topGaps.map((item, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-white border border-rose-200 text-rose-800 shadow-2xs"
                >
                  <span>{item.category_name}</span>
                  <span className="text-[10px] text-rose-600 font-bold">(-{item.gap.toFixed(1)} pts)</span>
                </span>
              ))
            ) : (
              <span className="text-xs text-emerald-700 font-medium">No major deficits detected against this bar.</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
