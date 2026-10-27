import React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, AlertCircle, Sparkles } from "lucide-react";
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
    <div className="p-6 rounded-2xl bg-gradient-to-br from-white via-indigo-50/40 to-violet-50/50 border border-indigo-100 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
      {/* Decorative ambient corner glow */}
      <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-200/20 rounded-full blur-3xl pointer-events-none -mr-10 -mt-10" />

      <div className="flex flex-col sm:flex-row items-center sm:items-start md:items-center gap-5 text-center sm:text-left relative z-10">
        {/* Circular Progress SVG */}
        <div className="relative w-24 h-24 shrink-0 flex items-center justify-center">
          <svg className="w-full h-full -rotate-90">
            <circle
              cx="48"
              cy="48"
              r={radius}
              stroke="currentColor"
              strokeWidth="7"
              className="text-slate-200"
              fill="transparent"
            />
            <circle
              cx="48"
              cy="48"
              r={radius}
              stroke="url(#progressGradient)"
              strokeWidth="7"
              className="transition-all duration-1000 ease-out"
              fill="transparent"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
            />
            <defs>
              <linearGradient id="progressGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#4F46E5" />
                <stop offset="100%" stopColor="#8B5CF6" />
              </linearGradient>
            </defs>
          </svg>
          <div className="absolute flex flex-col items-center">
            <span className="font-extrabold text-xl text-slate-900 tracking-tight">
              {percentage}%
            </span>
            <span className="text-[9px] uppercase font-bold text-slate-400 -mt-0.5">
              Profile
            </span>
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-center sm:justify-start gap-2">
            <h3 className="text-base font-bold text-slate-900">Career Profile Calibration</h3>
            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700">
              High Accuracy Mode
            </span>
          </div>
          <p className="text-xs text-slate-600 max-w-lg leading-relaxed">
            Profiles calibrated across all 12 disciplines generate 3.4x more accurate Talent Check readiness and semantic match insights.
          </p>

          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-4 gap-y-1 pt-1.5 text-xs">
            {completedTasks.map((t, idx) => (
              <span key={idx} className="flex items-center gap-1.5 text-emerald-700 font-medium">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" /> {t}
              </span>
            ))}
            {pendingTasks.slice(0, 1).map((p, idx) => (
              <span key={idx} className="flex items-center gap-1.5 text-amber-700 font-medium">
                <AlertCircle className="h-3.5 w-3.5 text-amber-600 shrink-0" /> {p}
              </span>
            ))}
          </div>
        </div>
      </div>

      <Link href="/profile" className="shrink-0 relative z-10 w-full sm:w-auto">
        <Button variant="default" className="gap-2 w-full sm:w-auto shadow-sm">
          <span>Complete Profile</span>
          <ArrowRight className="h-4 w-4" />
        </Button>
      </Link>
    </div>
  );
}
