import React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ProfileCompletionWidgetProps {
  percentage: number;
  completedTasks: string[];
  pendingTasks: string[];
}

export function ProfileCompletionWidget({
  percentage = 75,
  completedTasks = ["Resume uploaded", "Technical skills self-assessed"],
  pendingTasks = ["Complete culture preferences", "Add portfolio project links"],
}: ProfileCompletionWidgetProps) {
  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div className="p-6 rounded-2xl bg-gradient-to-br from-indigo-950/40 via-slate-900/60 to-slate-900 border border-indigo-500/20 backdrop-blur-md flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl">
      <div className="flex items-center gap-5">
        {/* Circular Progress SVG */}
        <div className="relative w-24 h-24 shrink-0 flex items-center justify-center">
          <svg className="w-full h-full -rotate-90">
            <circle
              cx="48"
              cy="48"
              r={radius}
              stroke="currentColor"
              strokeWidth="7"
              className="text-slate-800"
              fill="transparent"
            />
            <circle
              cx="48"
              cy="48"
              r={radius}
              stroke="currentColor"
              strokeWidth="7"
              className="text-indigo-500 transition-all duration-1000 ease-out"
              fill="transparent"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
            />
          </svg>
          <span className="absolute font-extrabold text-lg text-white">
            {percentage}%
          </span>
        </div>

        <div className="space-y-1">
          <h3 className="text-base font-bold text-white">Career Profile Completeness</h3>
          <p className="text-xs text-slate-400 max-w-sm">
            Profiles with 100% completion receive 3x more accurate Talent Check readiness and semantic match insights.
          </p>

          <div className="flex flex-wrap gap-x-4 gap-y-1 pt-1 text-xs">
            {completedTasks.map((t, idx) => (
              <span key={idx} className="flex items-center gap-1 text-emerald-400">
                <CheckCircle2 className="h-3.5 w-3.5" /> {t}
              </span>
            ))}
          </div>
        </div>
      </div>

      <Link href="/profile">
        <Button variant="default" className="gap-2 shrink-0">
          Complete Profile <ArrowRight className="h-4 w-4" />
        </Button>
      </Link>
    </div>
  );
}
