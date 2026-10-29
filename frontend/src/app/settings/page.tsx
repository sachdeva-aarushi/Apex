"use client";

import React from "react";
import Link from "next/link";
import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { PageShell } from "@/components/layout/PageShell";
import { Button } from "@/components/ui/button";
import {
  User,
  Sliders,
  Bell,
  Shield,
  ArrowRight,
} from "lucide-react";

interface SettingsCategory {
  id: string;
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  href: string;
}

const SETTINGS_CATEGORIES: SettingsCategory[] = [
  {
    id: "account",
    title: "Account & Identity",
    description: "Manage candidate personal details, professional headline, email, and ID.",
    icon: User,
    href: "/settings/account",
  },
  {
    id: "career",
    title: "Career & Operating Model",
    description: "Calibrate target role benchmarks, work arrangements, and workplace dynamics.",
    icon: Sliders,
    href: "/settings/career",
  },
  {
    id: "notifications",
    title: "Notifications & Alerts",
    description: "Configure automated benchmark alerts, readiness digests, and mentor suggestions.",
    icon: Bell,
    href: "/settings/notifications",
  },
  {
    id: "privacy",
    title: "Privacy, Data & Session",
    description: "Control profile data visibility, JSON archive exports, cache reset, and active sessions.",
    icon: Shield,
    href: "/settings/privacy",
  },
];

export default function SettingsOverviewPage() {
  return (
    <div className="flex min-h-screen bg-[var(--page-shell-bg)] text-[#141414] dark:text-neutral-100 selection:bg-neutral-200 selection:text-black">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <Header />

        <PageShell
          title="Settings"
          subtitle="Manage your account profile, career alignment parameters, notification preferences, and privacy controls."
          contentClassName="max-w-3xl"
        >
          {/* Settings Overview: Vertical List of Category Rows */}
          <div className="rounded-2xl border border-[#E4E4E7] bg-white divide-y divide-[#E4E4E7] dark:border-neutral-800 dark:bg-neutral-900 dark:divide-neutral-800 shadow-xs overflow-hidden animate-fadeIn">
            {SETTINGS_CATEGORIES.map((category) => {
              const Icon = category.icon;

              return (
                <div
                  key={category.id}
                  className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-neutral-50/70 dark:hover:bg-neutral-800/40 transition-colors group"
                >
                  <div className="flex items-start sm:items-center gap-4 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-neutral-100 dark:bg-neutral-800 text-[#141414] dark:text-white flex items-center justify-center border border-neutral-200 dark:border-neutral-700 shrink-0 group-hover:scale-105 transition-transform">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-[#141414] dark:text-white group-hover:text-black dark:group-hover:text-white transition-colors">
                        {category.title}
                      </h3>
                      <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5 leading-relaxed">
                        {category.description}
                      </p>
                    </div>
                  </div>

                  <Link href={category.href} className="self-start sm:self-auto shrink-0">
                    <Button
                      variant="outline"
                      size="sm"
                      className="gap-1.5 text-xs font-semibold rounded-full border-neutral-300 dark:border-neutral-700 hover:bg-[#141414] hover:text-white hover:border-[#141414] dark:hover:bg-white dark:hover:text-[#141414] transition-all"
                      aria-label={`Manage ${category.title}`}
                    >
                      <span>Manage</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Button>
                  </Link>
                </div>
              );
            })}
          </div>
        </PageShell>
      </div>
    </div>
  );
}
