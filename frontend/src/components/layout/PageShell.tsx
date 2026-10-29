"use client";

import React from "react";
import { cn } from "@/lib/utils";

interface PageShellProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
  contentClassName?: string;
  transparentBackdrop?: boolean;
}

export function PageShell({
  title,
  subtitle,
  children,
  actions,
  className,
  contentClassName,
  transparentBackdrop = false,
}: PageShellProps) {
  return (
    <div className={cn("relative min-h-[calc(100vh-4rem)] flex-1 overflow-x-hidden", className)}>
      {/* ── UNIFORM SUBTLE LIGHT-GREY BACKDROP ───────────────────────────── */}
      {!transparentBackdrop && (
        <div
          className="pointer-events-none absolute inset-0 z-0 select-none overflow-hidden"
          aria-hidden="true"
        >
          {/* Soft textured gradient + fine dot-grid via CSS variables */}
          <div
            className="absolute inset-0 opacity-100 dark:opacity-40"
            style={{
              backgroundColor: "var(--page-shell-bg)",
              backgroundImage: "var(--page-shell-gradient), var(--page-shell-dots)",
              backgroundSize: "100% 100%, 24px 24px",
              backgroundAttachment: "fixed",
            }}
          />

          {/* Ambient blurred neutral radial depth glows */}
          <div className="absolute -top-24 left-1/4 h-[28rem] w-[28rem] rounded-full bg-neutral-300/40 dark:bg-neutral-800/30 blur-3xl transform-gpu" />
          <div className="absolute top-1/3 -right-20 h-[32rem] w-[32rem] rounded-full bg-neutral-400/30 dark:bg-neutral-700/25 blur-3xl transform-gpu" />
        </div>
      )}

      {/* ── MAX-WIDTH PAGE CONTAINER ────────────────────────────────────── */}
      <div
        className={cn(
          "relative z-10 mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8 space-y-6 sm:space-y-8 animate-fadeIn",
          contentClassName
        )}
      >
        {/* Header Block: Title, Subtitle, Divider, and Actions */}
        <header
          className={cn(
            "flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-5 border-b",
            transparentBackdrop
              ? "border-[#27272A]"
              : "border-[#E4E4E7] dark:border-neutral-800"
          )}
        >
          <div className="space-y-1">
            <h1
              className={cn(
                "text-2xl sm:text-3xl font-bold tracking-tight leading-tight",
                transparentBackdrop
                  ? "text-white"
                  : "text-[#141414] dark:text-white"
              )}
            >
              {title}
            </h1>
            {subtitle && (
              <p
                className={cn(
                  "text-xs sm:text-sm max-w-3xl leading-relaxed font-normal",
                  transparentBackdrop
                    ? "text-neutral-400"
                    : "text-neutral-500 dark:text-neutral-400"
                )}
              >
                {subtitle}
              </p>
            )}
          </div>

          {actions && (
            <div className="flex items-center gap-2.5 sm:gap-3 shrink-0 self-start sm:self-auto">
              {actions}
            </div>
          )}
        </header>

        {/* Main Page Content */}
        <main>{children}</main>
      </div>
    </div>
  );
}

