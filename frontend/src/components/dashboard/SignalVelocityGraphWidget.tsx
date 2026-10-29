"use client";

import React, { useState } from "react";
import { Layers, Target, Award, Network } from "lucide-react";

interface MonthlyData {
  month: string;
  value: number; // percentage height 0-100
  score: string;
  isPeak?: boolean;
}

const defaultData: MonthlyData[] = [
  { month: "Jan", value: 34, score: "42 pts" },
  { month: "Feb", value: 28, score: "36 pts" },
  { month: "Mar", value: 45, score: "68 pts" },
  { month: "Apr", value: 52, score: "88 pts" },
  { month: "May", value: 58, score: "105 pts" },
  { month: "Jun", value: 54, score: "118 pts" },
  { month: "Jul", value: 92, score: "163 pts", isPeak: true },
  { month: "Aug", value: 48, score: "96 pts" },
  { month: "Sep", value: 46, score: "92 pts" },
  { month: "Oct", value: 40, score: "78 pts" },
];

interface SignalVelocityGraphWidgetProps {
  points?: string;
  readiness?: string;
}

export function SignalVelocityGraphWidget({
  points = "163 Points",
  readiness = "84.5%",
}: SignalVelocityGraphWidgetProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  return (
    <div className="rounded-3xl border border-[#E4E4E7] bg-white p-5 sm:p-6 shadow-xs flex flex-col justify-between h-full transition-all hover:shadow-md">
      {/* Top Header */}
      <div>
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold text-[#18181B] tracking-tight">
            Signal Velocity to date
          </span>
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200/60 text-[11px] font-medium text-amber-800">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
            <span>High Impact</span>
          </div>
        </div>

        {/* Big Key Stat Display */}
        <div className="mt-2.5">
          <div className="flex items-baseline gap-2">
            <span className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#09090B] font-sans">
              {points}
            </span>
            <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200/60">
              +38% vs baseline
            </span>
          </div>
          <p className="text-xs text-neutral-500 mt-1 font-normal">
            Score to date • 12 RADIX Axes calibrated per evaluation cycle
          </p>
        </div>
      </div>

      {/* Bar Chart Section (Pixel-perfect match to user reference) */}
      <div className="my-5 pt-4">
        <div className="h-32 w-full flex items-end justify-between gap-1.5 sm:gap-2 px-1 relative">
          {defaultData.map((item, idx) => {
            const isHovered = hoveredIdx === idx;
            const showTooltip = item.isPeak || isHovered;

            return (
              <div
                key={item.month}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                className="flex-1 flex flex-col items-center h-full justify-end group cursor-pointer relative"
              >
                {/* Floating Peak / Tooltip Callout Pill */}
                {showTooltip && (
                  <div className="absolute -top-7 z-10 flex flex-col items-center animate-fadeIn pointer-events-none">
                    <div
                      className={`px-1.5 py-0.5 rounded-md text-[10.5px] font-bold leading-none shadow-xs whitespace-nowrap ${
                        item.isPeak
                          ? "bg-amber-500 text-white"
                          : "bg-[#18181B] text-white"
                      }`}
                    >
                      {item.score}
                    </div>
                    {/* Small triangle arrow */}
                    <div
                      className={`w-0 h-0 border-x-4 border-x-transparent border-t-4 ${
                        item.isPeak ? "border-t-amber-500" : "border-t-[#18181B]"
                      }`}
                    />
                  </div>
                )}

                {/* Vertical Bar Capsule */}
                <div
                  className="w-full max-w-[28px] flex flex-col justify-end transition-all duration-300"
                  style={{ height: `${item.value}%` }}
                >
                  {/* Dark Cap on top */}
                  <div
                    className={`h-1.5 w-full rounded-t-sm transition-colors ${
                      item.isPeak
                        ? "bg-amber-600"
                        : isHovered
                        ? "bg-[#09090B]"
                        : "bg-[#27272A]"
                    }`}
                  />
                  {/* Grey Bar Body */}
                  <div
                    className={`flex-1 w-full rounded-b-xs transition-colors ${
                      item.isPeak
                        ? "bg-amber-100/90 group-hover:bg-amber-200"
                        : isHovered
                        ? "bg-[#D4D4D8]"
                        : "bg-[#EAECEF]"
                    }`}
                  />
                </div>

                {/* Month label underneath */}
                <span
                  className={`text-[10px] mt-2 font-medium tracking-tight transition-colors ${
                    item.isPeak
                      ? "text-[#09090B] font-bold"
                      : isHovered
                      ? "text-[#09090B]"
                      : "text-neutral-400"
                  }`}
                >
                  {item.month}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom 4-Metric Grid (Preserving the 4 original intelligence metrics cleanly) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-3 border-t border-[#F4F4F5]">
        <div className="p-2 rounded-xl bg-neutral-50/80 border border-neutral-150 flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-white border border-neutral-200 flex items-center justify-center text-neutral-700 shrink-0">
            <Layers className="h-3 w-3" />
          </div>
          <div className="min-w-0">
            <div className="text-[9px] text-neutral-400 uppercase font-semibold truncate">Axes</div>
            <div className="text-xs font-bold text-[#09090B] truncate">12 Axes</div>
          </div>
        </div>

        <div className="p-2 rounded-xl bg-neutral-50/80 border border-neutral-150 flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-white border border-neutral-200 flex items-center justify-center text-neutral-700 shrink-0">
            <Target className="h-3 w-3" />
          </div>
          <div className="min-w-0">
            <div className="text-[9px] text-neutral-400 uppercase font-semibold truncate">Signals</div>
            <div className="text-xs font-bold text-[#09090B] truncate">{points}</div>
          </div>
        </div>

        <div className="p-2 rounded-xl bg-neutral-50/80 border border-neutral-150 flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-white border border-neutral-200 flex items-center justify-center text-neutral-700 shrink-0">
            <Award className="h-3 w-3" />
          </div>
          <div className="min-w-0">
            <div className="text-[9px] text-neutral-400 uppercase font-semibold truncate">Readiness</div>
            <div className="text-xs font-bold text-[#09090B] truncate">{readiness}</div>
          </div>
        </div>

        <div className="p-2 rounded-xl bg-neutral-50/80 border border-neutral-150 flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-white border border-neutral-200 flex items-center justify-center text-neutral-700 shrink-0">
            <Network className="h-3 w-3" />
          </div>
          <div className="min-w-0">
            <div className="text-[9px] text-neutral-400 uppercase font-semibold truncate">Engine</div>
            <div className="text-xs font-bold text-[#09090B] truncate">Two-Pass</div>
          </div>
        </div>
      </div>
    </div>
  );
}
export default SignalVelocityGraphWidget;
