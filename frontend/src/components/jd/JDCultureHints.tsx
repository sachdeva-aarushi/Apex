import React from "react";
import { Badge } from "@/components/ui/badge";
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
      <div className="flex flex-wrap gap-2">
        {hints.map((hint, idx) => (
          <Badge
            key={idx}
            className="bg-neutral-100 text-neutral-900 border-neutral-200 text-xs py-1 px-3.5 shadow-2xs font-medium rounded-full"
          >
            <Sparkles className="h-3 w-3 mr-1.5 text-neutral-500" />
            {hint}
          </Badge>
        ))}
      </div>
    </div>
  );
}
