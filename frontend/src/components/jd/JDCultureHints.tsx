"use client";

import React from "react";
import { Compass, Sparkles, HeartHandshake, Zap, ShieldCheck } from "lucide-react";

interface JDCultureHintsProps {
  hints: string[];
}

export function JDCultureHints({ hints }: JDCultureHintsProps) {
  if (!hints || hints.length === 0) return null;

  return (
    <div className="p-5 sm:p-6 rounded-2xl border border-neutral-200/90 bg-white shadow-2xs space-y-3.5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-1 border-b border-neutral-100">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-neutral-100 border border-neutral-200 flex items-center justify-center text-[#141414] shadow-2xs">
            <Compass className="h-4 w-4" />
          </div>
          <div>
            <span className="text-xs sm:text-sm font-bold text-[#141414] tracking-tight">
              Workplace Culture & Engineering DNA Signals
            </span>
            <span className="text-[11px] text-neutral-400 block sm:inline sm:ml-2">
              (Vectorized for candidate culture fit cosine matching)
            </span>
          </div>
        </div>

        <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-neutral-100 border border-neutral-200 text-neutral-700 w-fit">
          {hints.length} Signals Extracted
        </span>
      </div>

      <div className="flex flex-wrap gap-2.5 pt-1">
        {hints.map((hint, idx) => (
          <div
            key={idx}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-neutral-100/90 border border-neutral-200 text-xs font-semibold text-neutral-800 shadow-2xs hover:bg-neutral-200/70 transition-colors"
          >
            <Sparkles className="h-3.5 w-3.5 text-neutral-500 shrink-0" />
            <span>{hint}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
