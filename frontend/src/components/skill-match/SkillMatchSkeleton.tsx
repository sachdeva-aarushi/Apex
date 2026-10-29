"use client";

import React from "react";

export function SkillMatchSkeleton() {
  return (
    <div className="space-y-6 pt-2 animate-pulse" aria-busy="true" aria-label="Loading skill match alignment">
      {/* 2-Column Results Top Area */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Column: Role Summary + Profile Readiness */}
        <div className="lg:col-span-4 space-y-4">
          <div className="rounded-2xl border border-[#E4E4E7] bg-white p-6 shadow-xs space-y-4 dark:border-neutral-800 dark:bg-neutral-900">
            <div className="h-3 w-28 bg-neutral-200 dark:bg-neutral-800 rounded" />
            <div className="h-6 w-44 bg-neutral-200 dark:bg-neutral-800 rounded" />
            <div className="h-4 w-32 bg-neutral-200 dark:bg-neutral-800 rounded" />
            <div className="pt-4 border-t border-neutral-100 dark:border-neutral-800 flex items-center gap-4">
              <div className="w-20 h-20 rounded-full bg-neutral-200 dark:bg-neutral-800 shrink-0" />
              <div className="space-y-2 flex-1">
                <div className="h-4 w-24 bg-neutral-200 dark:bg-neutral-800 rounded" />
                <div className="h-3 w-36 bg-neutral-200 dark:bg-neutral-800 rounded" />
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Match Score + Chips + Similarity Bar */}
        <div className="lg:col-span-8 space-y-4">
          <div className="rounded-2xl border border-[#E4E4E7] bg-white p-6 shadow-xs space-y-5 dark:border-neutral-800 dark:bg-neutral-900">
            <div className="flex justify-between items-center">
              <div className="space-y-1.5">
                <div className="h-3 w-36 bg-neutral-200 dark:bg-neutral-800 rounded" />
                <div className="h-8 w-24 bg-neutral-200 dark:bg-neutral-800 rounded" />
              </div>
              <div className="h-6 w-32 bg-neutral-200 dark:bg-neutral-800 rounded-full" />
            </div>

            {/* Chips Placeholder */}
            <div className="space-y-2">
              <div className="h-3 w-28 bg-neutral-200 dark:bg-neutral-800 rounded" />
              <div className="flex flex-wrap gap-2">
                <div className="h-7 w-24 bg-neutral-200 dark:bg-neutral-800 rounded-full" />
                <div className="h-7 w-32 bg-neutral-200 dark:bg-neutral-800 rounded-full" />
                <div className="h-7 w-20 bg-neutral-200 dark:bg-neutral-800 rounded-full" />
                <div className="h-7 w-28 bg-neutral-200 dark:bg-neutral-800 rounded-full" />
              </div>
            </div>

            {/* Similarity Bar Placeholder */}
            <div className="space-y-2 pt-2">
              <div className="h-3 w-40 bg-neutral-200 dark:bg-neutral-800 rounded" />
              <div className="h-6 w-full bg-neutral-200 dark:bg-neutral-800 rounded-full" />
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Roadmap Skeletons */}
      <div className="space-y-3">
        <div className="h-4 w-36 bg-neutral-200 dark:bg-neutral-800 rounded" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="rounded-2xl border border-[#E4E4E7] bg-white p-5 shadow-xs space-y-3 dark:border-neutral-800 dark:bg-neutral-900"
            >
              <div className="h-4 w-28 bg-neutral-200 dark:bg-neutral-800 rounded" />
              <div className="h-3 w-full bg-neutral-200 dark:bg-neutral-800 rounded" />
              <div className="h-3 w-3/4 bg-neutral-200 dark:bg-neutral-800 rounded" />
              <div className="space-y-1 pt-2">
                <div className="h-2.5 w-full bg-neutral-200 dark:bg-neutral-800 rounded" />
                <div className="h-2.5 w-4/5 bg-neutral-200 dark:bg-neutral-800 rounded" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

