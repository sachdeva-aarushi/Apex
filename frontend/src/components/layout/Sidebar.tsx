"use client";

import React from "react";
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
  Sparkle,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navigationItems = [
  { 
    name: "Dashboard", 
    href: "/dashboard", 
    icon: LayoutDashboard,
    badge: null,
    accent: "text-indigo-600",
  },
  { 
    name: "JD Analytics", 
    href: "/jd-analytics", 
    icon: FileSearch,
    badge: "Core",
    accent: "text-violet-600",
  },
  { 
    name: "Resume Parser", 
    href: "/resume-parser", 
    icon: FileText,
    badge: "AI",
    accent: "text-blue-600",
  },
  { 
    name: "Profile Builder", 
    href: "/profile", 
    icon: UserCheck,
    badge: null,
    accent: "text-emerald-600",
  },
  { 
    name: "Talent Check", 
    href: "/talent-check", 
    icon: ShieldCheck,
    badge: "Benchmark",
    accent: "text-rose-600",
  },
  { 
    name: "Skill Match", 
    href: "/skill-match", 
    icon: Sparkles,
    badge: "Vectors",
    accent: "text-amber-600",
  },
  { 
    name: "AI Career Advisor", 
    href: "/chat", 
    icon: Bot,
    badge: "RAG",
    accent: "text-cyan-600",
  },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 border-r border-slate-200/80 bg-white/90 flex flex-col backdrop-blur-xl h-screen sticky top-0 shrink-0 shadow-xs z-30">
      {/* Brand Header */}
      <div className="flex items-center gap-3 px-6 h-16 border-b border-slate-200/80 bg-white/50">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center shadow-xs overflow-hidden p-1 group-hover:scale-105 transition-transform duration-200">
            <Image
              src="/images/apex-logo.png"
              alt="APEX Logo"
              width={28}
              height={28}
              className="w-full h-full object-contain"
            />
          </div>
          <div>
            <span className="font-extrabold text-lg tracking-tight text-slate-900 group-hover:text-indigo-600 transition-colors">
              APEX
            </span>
            <span className="block text-[9.5px] uppercase font-bold text-indigo-600 -mt-1 tracking-widest">
              Career Intel
            </span>
          </div>
        </Link>
      </div>

      {/* Nav List */}
      <nav className="flex-1 p-3.5 space-y-1 overflow-y-auto">
        <div className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400 px-3 py-2 flex items-center justify-between">
          <span>Platform Modules</span>
          <Sparkle className="h-3 w-3 text-indigo-400" />
        </div>
        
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
                "flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group relative",
                isActive
                  ? "bg-indigo-50/90 text-indigo-700 font-semibold border border-indigo-200/70 shadow-xs"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/70"
              )}
            >
              <div className="flex items-center gap-3">
                <div
                  className={cn(
                    "w-7 h-7 rounded-lg flex items-center justify-center transition-colors",
                    isActive
                      ? "bg-indigo-600 text-white shadow-xs"
                      : "bg-slate-100 text-slate-500 group-hover:bg-slate-200 group-hover:text-slate-700"
                  )}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <span>{item.name}</span>
              </div>

              {item.badge && !isActive && (
                <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-500 border border-slate-200/60">
                  {item.badge}
                </span>
              )}
              {isActive && (
                <ChevronRight className="h-4 w-4 text-indigo-500" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Profile Snapshot Footer */}
      <div className="p-4 border-t border-slate-200/80 bg-slate-50/60">
        <Link href="/profile" className="block group">
          <div className="bg-white rounded-xl p-3 border border-slate-200/90 shadow-xs hover:border-indigo-200 hover:shadow-sm transition-all">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="font-semibold text-slate-700">Profile Strength</span>
              <span className="text-emerald-700 font-bold bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-200/60">
                85% Ready
              </span>
            </div>
            <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
              <div className="bg-gradient-to-r from-indigo-500 to-emerald-500 h-full w-[85%] rounded-full transition-all duration-500" />
            </div>
            <span className="text-[11px] text-slate-400 group-hover:text-indigo-600 mt-2 flex items-center justify-between transition-colors">
              <span>View 12 Skill Axes</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </span>
          </div>
        </Link>
      </div>
    </aside>
  );
}
