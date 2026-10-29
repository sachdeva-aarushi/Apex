"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { LogOut, User, Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { ApexLogo } from "@/components/ui/ApexLogo";

export function Header() {
  const { user, signOut } = useAuth();
  const [profileName, setProfileName] = useState<string>("");

  useEffect(() => {
    try {
      const stored = localStorage.getItem("apex_profile");
      if (stored) {
        const parsed = JSON.parse(stored);
        const name = parsed.name || parsed.contact_info?.name;
        if (name) setProfileName(name);
      }
    } catch {
      // ignore
    }
  }, []);

  const userAny = user as any;
  const displayName =
    profileName ||
    userAny?.user_metadata?.full_name ||
    userAny?.user_metadata?.name ||
    user?.email?.split("@")[0] ||
    "Candidate";

  const initials = React.useMemo(() => {
    if (!displayName || displayName === "Candidate") {
      return user?.email ? user.email.slice(0, 2).toUpperCase() : "AP";
    }
    const parts = displayName.trim().split(/\s+/);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return displayName.slice(0, 2).toUpperCase();
  }, [displayName, user?.email]);

  return (
    <>
      <header
        style={{
          backgroundColor: "#09090B",
          backdropFilter: "blur(24px)",
          WebkitBackdropFilter: "blur(24px)",
        }}
        className="h-16 w-full fixed top-0 left-0 right-0 border-b border-[#27272A] px-4 sm:px-6 flex items-center justify-between z-30 text-white shadow-md"
      >
        {/* Left: APEX Logo & Brand */}
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-xl bg-white flex items-center justify-center p-1 shadow-sm shrink-0 transition-transform duration-200 group-hover:scale-105">
              <ApexLogo size={20} />
            </div>
            <span className="font-black text-sm tracking-widest text-white uppercase font-sans">
              APEX
            </span>
          </Link>
        </div>

        {/* Right controls */}
        <div className="flex items-center gap-3">
          <Link href="/talent-check">
            <Button
              size="sm"
              variant="outline"
              className="hidden sm:inline-flex text-xs font-semibold bg-[#18181B] text-neutral-200 border-[#27272A] hover:bg-[#222226] hover:text-white hover:border-neutral-600 rounded-full shadow-2xs"
            >
              Quick Benchmark
            </Button>
          </Link>

          <button
            type="button"
            aria-label="Notifications"
            className="p-2 text-neutral-400 hover:text-white hover:bg-[#1E1E22] rounded-full transition-colors cursor-pointer"
          >
            <Bell className="h-4 w-4" />
          </button>

          <div className="flex items-center gap-3 pl-3 border-l border-[#27272A]">
            <Link href="/profile" className="flex items-center gap-2.5 group">
              <div className="w-8 h-8 rounded-full bg-[#1F1F24] border border-[#2E2E34] flex items-center justify-center text-white text-xs font-bold shadow-2xs group-hover:border-neutral-500 transition-all">
                {initials}
              </div>
              <div className="hidden md:block text-left">
                <p className="text-xs font-semibold text-neutral-200 group-hover:text-white transition-colors">
                  {displayName}
                </p>
                <p className="text-[10px] text-neutral-500 uppercase tracking-wider font-medium">Software Engineer</p>
              </div>
            </Link>

            <button
              type="button"
              onClick={signOut}
              title="Sign out"
              aria-label="Sign out"
              className="text-neutral-400 hover:text-red-400 hover:bg-red-500/15 p-2 h-8 w-8 rounded-full flex items-center justify-center transition-colors ml-1 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Spacer to prevent page content overlap under fixed navbar */}
      <div className="h-16 w-full shrink-0" aria-hidden="true" />
    </>
  );
}
