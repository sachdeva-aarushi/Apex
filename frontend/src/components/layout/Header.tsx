"use client";

import React from "react";
import Link from "next/link";
import { LogOut, User, Bell, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";

export function Header() {
  const { user, signOut } = useAuth();

  return (
    <header className="h-16 border-b border-slate-200/80 bg-white/80 backdrop-blur-md px-6 flex items-center justify-between sticky top-0 z-20">
      <div className="flex items-center gap-3">
        <span className="inline-flex items-center gap-1.5 text-xs px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200/80 font-semibold shadow-xs">
          <Sparkles className="h-3.5 w-3.5 text-indigo-500" />
          <span>APEX v1.2</span>
          <span className="text-slate-300">•</span>
          <span className="text-slate-600 font-normal">Candidate Intelligence</span>
        </span>
      </div>

      <div className="flex items-center gap-3">
        <Link href="/talent-check">
          <Button size="sm" variant="outline" className="hidden sm:inline-flex text-xs font-semibold border-slate-200 hover:border-indigo-300 hover:text-indigo-600">
            Quick Benchmark
          </Button>
        </Link>

        <Button variant="ghost" size="icon" className="text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl">
          <Bell className="h-4 w-4" />
        </Button>

        <div className="flex items-center gap-3 pl-3 border-l border-slate-200">
          <Link href="/profile" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-600 to-violet-600 flex items-center justify-center text-white text-xs font-bold shadow-xs group-hover:scale-105 transition-transform">
              {user?.email ? user.email.slice(0, 2).toUpperCase() : <User className="h-4 w-4" />}
            </div>
            <div className="hidden md:block text-left">
              <p className="text-xs font-semibold text-slate-800 group-hover:text-indigo-600 transition-colors">
                {user?.email || "Candidate"}
              </p>
              <p className="text-[10.5px] text-slate-500">Software Engineer</p>
            </div>
          </Link>

          <Button
            variant="ghost"
            size="sm"
            onClick={signOut}
            title="Sign out"
            className="text-slate-400 hover:text-rose-600 hover:bg-rose-50 p-2 h-8 w-8 rounded-lg ml-1"
          >
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </header>
  );
}
