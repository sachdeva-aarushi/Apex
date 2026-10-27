import React from "react";
import { Badge } from "@/components/ui/badge";
import { Compass, Sparkles } from "lucide-react";

interface JDCultureHintsProps {
  hints: string[];
}

export function JDCultureHints({ hints }: JDCultureHintsProps) {
  if (!hints || hints.length === 0) return null;

  return (
    <div className="p-5 rounded-2xl border border-violet-100 bg-gradient-to-r from-violet-50/50 via-indigo-50/30 to-white shadow-xs space-y-3">
      <div className="flex items-center gap-2 text-violet-800 text-sm font-bold">
        <Compass className="h-4 w-4 text-violet-600" />
        <span>Workplace Culture Signals Detected</span>
      </div>
      <div className="flex flex-wrap gap-2">
        {hints.map((hint, idx) => (
          <Badge
            key={idx}
            className="bg-white text-violet-700 border-violet-200/80 text-xs py-1 px-3 shadow-xs font-semibold"
          >
            <Sparkles className="h-3 w-3 mr-1.5 text-violet-500" />
            {hint}
          </Badge>
        ))}
      </div>
    </div>
  );
}
