"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sparkles } from "lucide-react";

export function PathlyFloatingButton() {
  const pathname = usePathname();

  // Hide the floating trigger if already on Pathly
  if (pathname === "/chat" || pathname === "/pathly") {
    return null;
  }

  return (
    <div className="fixed bottom-6 right-6 z-40">
      <Link
        href="/chat"
        className="group relative flex items-center gap-2.5 px-4 py-2.5 rounded-full bg-[#141414] text-white border border-neutral-700 shadow-xl backdrop-blur-md hover:bg-black transition-all duration-300 hover:scale-105"
      >
        <div className="flex items-center justify-center w-6 h-6 rounded-full bg-white text-[#141414] shadow-xs shrink-0">
          <Sparkles className="w-3.5 h-3.5" />
        </div>

        <div className="flex flex-col text-left">
          <span className="text-xs font-bold tracking-tight text-white flex items-center gap-1.5">
            Pathly
            <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-neutral-800 border border-neutral-700 text-neutral-200 font-mono">
              Agent
            </span>
          </span>
          <span className="text-[10px] text-neutral-400 font-medium">Career Roadmap</span>
        </div>
      </Link>
    </div>
  );
}
