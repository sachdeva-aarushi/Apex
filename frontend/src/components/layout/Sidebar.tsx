"use client";

import React from "react";
import Link from "next/link";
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
} from "lucide-react";
import { cn } from "@/lib/utils";

const navigationItems = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "JD Analytics", href: "/jd-analytics", icon: FileSearch },
  { name: "Resume Parser", href: "/resume-parser", icon: FileText },
  { name: "Profile Builder", href: "/profile", icon: UserCheck },
  { name: "Talent Check", href: "/talent-check", icon: ShieldCheck },
  { name: "Skill Match", href: "/skill-match", icon: Sparkles },
  { name: "AI Career Advisor", href: "/chat", icon: Bot },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 border-r border-slate-800 bg-slate-950/80 flex flex-col backdrop-blur-xl h-screen sticky top-0 shrink-0">
      {/* Brand Header */}
      <div className="flex items-center gap-3 px-6 h-16 border-b border-slate-800/80">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-500 to-cyan-400 flex items-center justify-center shadow-lg shadow-indigo-500/20">
          <Zap className="h-5 w-5 text-white" />
        </div>
        <div>
          <span className="font-bold text-lg tracking-wider text-white">APEX</span>
          <span className="block text-[10px] uppercase font-semibold text-indigo-400 -mt-1 tracking-widest">
            Career Intel
          </span>
        </div>
      </div>

      {/* Nav List */}
      <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 px-3 py-2">
          Intelligence Modules
        </div>
        {navigationItems.map((item) => {
          const isActive = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all group",
                isActive
                  ? "bg-indigo-600/15 text-indigo-400 border border-indigo-500/30 shadow-sm"
                  : "text-slate-400 hover:text-slate-100 hover:bg-slate-900"
              )}
            >
              <Icon
                className={cn(
                  "h-4 w-4 transition-colors",
                  isActive ? "text-indigo-400" : "text-slate-500 group-hover:text-slate-300"
                )}
              />
              {item.name}
            </Link>
          );
        })}
      </nav>

      {/* Footer Profile Snapshot */}
      <div className="p-4 border-t border-slate-800/80">
        <div className="bg-slate-900/90 rounded-xl p-3 border border-slate-800">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>Profile Status</span>
            <span className="text-emerald-400 font-medium">85% Ready</span>
          </div>
          <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
            <div className="bg-gradient-to-r from-indigo-500 to-emerald-400 h-full w-[85%]" />
          </div>
        </div>
      </div>
    </aside>
  );
}
