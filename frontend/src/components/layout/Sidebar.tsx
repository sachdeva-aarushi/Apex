"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  FileSearch,
  FileText,
  UserCheck,
  ShieldCheck,
  Sparkles,
  Bot,
  Zap,
  ChevronRight,
  Menu,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";
import { useProfile } from "@/hooks/useProfile";

const navigationItems = [
  {
    name: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
    badge: null,
  },
  {
    name: "JD Analytics",
    href: "/jd-analytics",
    icon: FileSearch,
    badge: "Core",
  },
  {
    name: "Resume Parser",
    href: "/resume-parser",
    icon: FileText,
    badge: "AI",
  },
  {
    name: "Profile Builder",
    href: "/profile",
    icon: UserCheck,
    badge: null,
  },
  {
    name: "Talent Check",
    href: "/talent-check",
    icon: ShieldCheck,
    badge: "Radar",
  },
  {
    name: "Skill Match",
    href: "/skill-match",
    icon: Sparkles,
    badge: "Vectors",
  },
  {
    name: "AI Career Advisor",
    href: "/chat",
    icon: Bot,
    badge: "RAG",
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { candidateId } = useAuth();
  const { profile } = useProfile(candidateId);

  // Dynamic Profile Status % sourced strictly from profile state (consistent with Profile Builder)
  const profilePercentage = React.useMemo(() => {
    let score = 0;
    if (profile) {
      if (profile.headline) score += 20;
      if (profile.summary) score += 20;
      if (profile.skill_levels && Object.keys(profile.skill_levels).length > 0) score += 20;
      if (profile.culture_preferences && Object.keys(profile.culture_preferences).length > 0) score += 20;
      if (profile.achievements && profile.achievements.length > 0) score += 20;
      return score;
    }
    // Default demo state matching Profile Builder's initial configuration
    return 100;
  }, [profile]);

  return (
<>
      {/* Mobile Floating Trigger Pill */}
      <div className="lg:hidden fixed bottom-5 left-1/2 -translate-x-1/2 z-50">
        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0E0E11] text-white border border-[#27272A] shadow-capsule text-xs font-semibold backdrop-blur-xl active:scale-95 transition-all cursor-pointer"
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          <span>{mobileOpen ? "Close Menu" : "Navigate APEX"}</span>
        </button>
      </div>

      {/* Mobile Drawer Backdrop & Capsule */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-40 animate-fadeIn"
          onClick={() => setMobileOpen(false)}
        >
          <div
            className="fixed inset-x-4 bottom-20 max-w-sm mx-auto bg-[#0E0E11] border border-[#27272A] rounded-3xl p-4 shadow-capsule text-white space-y-2 z-50 animate-fadeIn"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#27272A] px-2">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-white flex items-center justify-center p-0.5">
                  <img src="/apex-logo.png" alt="APEX" className="h-full w-full object-contain" />
                </div>
                <span className="font-bold text-sm tracking-tight">APEX Navigation</span>
              </div>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="p-1 rounded-full text-neutral-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-1 py-1 max-h-[55vh] overflow-y-auto">
              {navigationItems.map((item) => {
                const isActive =
                  pathname === item.href ||
                  (item.href !== "/dashboard" && pathname.startsWith(item.href));
                const Icon = item.icon;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "flex items-center justify-between px-3.5 py-2.5 rounded-full text-xs font-medium transition-all",
                      isActive
                        ? "bg-white text-black font-semibold shadow-xs"
                        : "text-neutral-300 hover:bg-[#1E1E22] hover:text-white"
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <Icon className="h-4 w-4" />
                      <span>{item.name}</span>
                    </div>
                    {item.badge && (
                      <span
                        className={cn(
                          "text-[10px] px-2 py-0.5 rounded-full",
                          isActive
                            ? "bg-neutral-100 text-neutral-800"
                            : "bg-[#1E1E22] text-neutral-400"
                        )}
                      >
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Desktop Floating Capsule Navigation */}
      <aside className="hidden lg:flex flex-col justify-between my-4 ml-4 h-[calc(100vh-2rem)] sticky top-4 w-60 rounded-[28px] bg-[#0E0E11]/95 border border-[#27272A] shadow-capsule z-30 shrink-0 backdrop-blur-2xl p-3.5 text-white">
        {/* Brand Lockup */}
        <div>
          <div className="flex items-center gap-3 px-3 py-2.5 rounded-2xl bg-[#16161A] border border-[#27272A] mb-3">
            <Link href="/" className="flex items-center gap-2.5 group w-full">
              <div className="w-8 h-8 rounded-xl bg-white flex items-center justify-center p-1 shadow-xs group-hover:scale-105 transition-transform duration-200">
                <img src="/apex-logo.png" alt="APEX" className="h-full w-full object-contain" />
              </div>
              <div className="flex-1 min-w-0">
                <span className="font-extrabold text-sm tracking-tight text-white block truncate">
                  APEX
                </span>
                <span className="block text-[9px] uppercase font-semibold text-neutral-400 tracking-wider truncate">
                  Career Intelligence
                </span>
              </div>
            </Link>
          </div>

          {/* Section Divider */}
          <div className="px-3 pt-2 pb-1.5 flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-neutral-500">
            <span>Modules</span>
          </div>

          {/* Nav List */}
          <nav className="space-y-1">
            {navigationItems.map((item) => {
              const isActive =
                pathname === item.href ||
                (item.href !== "/dashboard" && pathname.startsWith(item.href));
              const Icon = item.icon;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center justify-between px-3.5 py-2.5 rounded-full text-xs font-medium transition-all duration-200 group relative",
                    isActive
                      ? "bg-white text-black font-semibold shadow-xs"
                      : "text-neutral-400 hover:text-white hover:bg-[#1C1C20]"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <Icon
                      className={cn(
                        "h-4 w-4 transition-colors",
                        isActive ? "text-black" : "text-neutral-400 group-hover:text-white"
                      )}
                    />
                    <span className="truncate">{item.name}</span>
                  </div>

                  {item.badge && !isActive && (
                    <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-[#1C1C20] text-neutral-400 border border-[#27272A]">
                      {item.badge}
                    </span>
                  )}

                  {isActive && (
                    <span className="w-1.5 h-1.5 rounded-full bg-black shrink-0" />
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Profile Status Footer Capsule */}
        <div className="pt-2">
          <Link href="/profile" className="block group">
            <div className="bg-[#16161A] rounded-2xl p-3 border border-[#27272A] group-hover:border-neutral-600 transition-all shadow-xs">
              <div className="flex items-center justify-between text-[11px] mb-1.5 font-medium">
                <span className="text-neutral-400">Profile Status</span>
                <span className="text-white font-bold bg-[#27272A] px-2 py-0.5 rounded-full text-[10px]">
                  {profilePercentage}%
                </span>
              </div>
              <div className="w-full bg-[#27272A] h-1.5 rounded-full overflow-hidden">
                <div
                  className="bg-white h-full rounded-full transition-all duration-500"
                  style={{ width: `${profilePercentage}%` }}
                />
              </div>
              <div className="mt-2.5 pt-2 border-t border-[#27272A] flex items-center justify-between text-[10px] text-neutral-400 group-hover:text-neutral-200 transition-colors">
                <span>12 Benchmark Axes</span>
                <ChevronRight className="h-3 w-3" />
              </div>
            </div>
          </Link>
        </div>
      </aside>
    </>
  );
}

