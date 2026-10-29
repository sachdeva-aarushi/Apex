import React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { cn } from "@/lib/utils";

interface ProfileCompletionWidgetProps {
  percentage?: number;
  completedTasks?: string[];
  pendingTasks?: string[];
  className?: string;
}

export function ProfileCompletionWidget({
  percentage = 75,
  completedTasks = ["Resume uploaded", "Technical skills self-assessed"],
  pendingTasks = ["Complete culture preferences", "Add portfolio project links"],
  className,
}: ProfileCompletionWidgetProps) {
  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <SpotlightCard
      className={cn(
        "p-5 sm:p-6 rounded-2xl bg-white border border-[#E4E4E7] shadow-xs relative overflow-hidden h-full",
        className
      )}
    >
      <div className="flex flex-col justify-between gap-5 h-full w-full">
        <div className="space-y-4 relative z-1">
          {/* Top block: Circular gauge + Title & Description */}
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 sm:gap-5 text-center sm:text-left">
            {/* Circular Progress SVG in clean monochrome */}
            <div className="relative w-20 h-20 sm:w-24 sm:h-24 shrink-0 flex items-center justify-center">
              <svg className="w-full h-full -rotate-90">
                <circle
                  cx="48"
                  cy="48"
                  r={radius}
                  stroke="#F4F4F5"
                  strokeWidth="6.5"
                  fill="transparent"
                />
                <circle
                  cx="48"
                  cy="48"
                  r={radius}
                  stroke="#141414"
                  strokeWidth="6.5"
                  className="transition-all duration-1000 ease-out"
                  fill="transparent"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute flex flex-col items-center">
                <span className="font-extrabold text-xl text-[#141414] tracking-tight">
                  {percentage}%
                </span>
                <span className="text-[9px] uppercase font-semibold text-neutral-400 -mt-0.5 tracking-wider">
                  Score
                </span>
              </div>
            </div>

            <div className="space-y-1.5 min-w-0 flex-1">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <h3 className="text-base font-bold text-[#141414] tracking-tight">
                  Career Profile Calibration
                </h3>
                <span className="text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-neutral-100 text-neutral-800 border border-neutral-200">
                  High Accuracy
                </span>
              </div>
              <p className="text-xs text-neutral-500 leading-relaxed font-normal">
                Profiles calibrated across all 12 disciplines provide structured signals for Talent Check readiness and two-pass semantic matching.
              </p>
            </div>
          </div>

          {/* Status checklist */}
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-4 gap-y-1.5 pt-1 text-xs">
            {completedTasks.map((t, idx) => (
              <span key={idx} className="flex items-center gap-1.5 text-neutral-800 font-medium">
                <CheckCircle2 className="h-3.5 w-3.5 text-neutral-900 shrink-0" /> {t}
              </span>
            ))}
            {pendingTasks.slice(0, 1).map((p, idx) => (
              <span key={idx} className="flex items-center gap-1.5 text-neutral-500 font-normal">
                <AlertCircle className="h-3.5 w-3.5 text-neutral-400 shrink-0" /> {p}
              </span>
            ))}
          </div>
        </div>

        {/* Footer action */}
        <div className="pt-3 border-t border-[#F4F4F5] flex flex-col sm:flex-row items-center justify-between gap-3 relative z-1">
          <span className="text-[11px] text-neutral-400 font-medium hidden sm:inline-block">
            Calibrate 12 competency dimensions
          </span>
          <Link href="/profile" className="shrink-0 w-full sm:w-auto ml-auto">
            <Button variant="default" className="gap-2 w-full sm:w-auto shadow-xs text-xs font-semibold rounded-full px-5">
              <span>Complete Profile</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>
      </div>
    </SpotlightCard>
  );
}
