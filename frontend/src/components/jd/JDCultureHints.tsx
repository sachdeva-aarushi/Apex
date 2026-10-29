"use client";

import React from "react";
import { Compass, Sparkles } from "lucide-react";

interface JDCultureHintsProps {
  hints: string[];
}

export function JDCultureHints({ hints }: JDCultureHintsProps) {
  if (!hints || hints.length === 0) return null;

  return (
    <div className="p-5 rounded-2xl border border-[#E4E4E7] bg-white shadow-xs space-y-3">
      <div className="flex items-center gap-2 text-[#141414] text-xs font-bold uppercase tracking-wider">
        <Compass className="h-4 w-4 text-[#141414]" />
        <span>Workplace Culture Signals Detected</span>
      </div>

      <div className="flex flex-wrap gap-2 pt-0.5">
        {hints.map((hint, idx) => (
          <span
            key={idx}
            className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-neutral-100 border border-neutral-200/90 text-xs font-medium text-neutral-900 shadow-2xs"
          >
            <Sparkles className="h-3.5 w-3.5 text-neutral-500" />
            <span>{hint}</span>
          </span>
        ))}
      </div>
    </div>
  );
}
