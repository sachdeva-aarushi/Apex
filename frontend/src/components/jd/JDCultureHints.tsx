import React from "react";
import { Badge } from "@/components/ui/badge";
import { Compass } from "lucide-react";

interface JDCultureHintsProps {
  hints: string[];
}

export function JDCultureHints({ hints }: JDCultureHintsProps) {
  if (!hints || hints.length === 0) return null;

  return (
    <div className="p-4 rounded-xl border border-indigo-500/20 bg-indigo-500/5 space-y-3">
      <div className="flex items-center gap-2 text-indigo-400 text-sm font-semibold">
        <Compass className="h-4 w-4" />
        <span>Workplace Culture Signals Detected</span>
      </div>
      <div className="flex flex-wrap gap-2">
        {hints.map((hint, idx) => (
          <Badge
            key={idx}
            className="bg-indigo-950/60 text-indigo-300 border-indigo-700/50 text-xs py-1 px-3"
          >
            {hint}
          </Badge>
        ))}
      </div>
    </div>
  );
}
