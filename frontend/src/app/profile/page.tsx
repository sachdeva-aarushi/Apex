"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { PageWrapper } from "@/components/layout/PageWrapper";
import { useProfile } from "@/hooks/useProfile";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { CandidateProfile } from "@/types/apex";

const ProfileForm = dynamic(
  () => import("@/components/profile/ProfileForm").then((mod) => mod.ProfileForm),
  {
    ssr: false,
    loading: () => (
      <div className="bg-white rounded-2xl border border-neutral-200/90 shadow-xs p-12 text-center text-sm text-neutral-400">
        Loading profile configuration...
      </div>
    ),
  }
);
import {
  Edit3,
  Cpu,
  ShieldCheck,
  Compass,
  ArrowRight,
  Sparkles,
  Layers,
} from "lucide-react";

export default function ProfilePage() {
  const { candidateId } = useAuth();
  const { profile: serverProfile, saveProfile, isSaving } = useProfile(candidateId);
  const [activeProfile, setActiveProfile] = useState<CandidateProfile | null>(null);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("apex_profile");
      const storedProfile = stored ? JSON.parse(stored) : null;
      if (storedProfile && (!serverProfile?.skills || serverProfile.skills.length === 0)) {
        setActiveProfile(storedProfile);
      } else if (serverProfile) {
        setActiveProfile(serverProfile);
      }
    } catch {
      if (serverProfile) setActiveProfile(serverProfile);
    }
  }, [serverProfile]);

  return (
    <div className="flex min-h-screen bg-[var(--page-shell-bg)] text-[#141414] selection:bg-neutral-200 selection:text-black">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Header />
        <PageWrapper
          title="Candidate Profile Builder"
          subtitle="Calibrate technical competencies across 12 disciplines, workplace dynamics, and engineering achievements used by the APEX Matching Engine."
          actions={
            <div className="flex items-center gap-2.5">
              <Link href="/talent-check">
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-2 text-xs font-semibold rounded-full border-neutral-300 hover:bg-neutral-100"
                >
                  <ShieldCheck className="h-3.5 w-3.5 text-neutral-800" />
                  <span>Test FAANG Benchmarks</span>
                </Button>
              </Link>
              <Link href="/skill-match">
                <Button
                  variant="default"
                  size="sm"
                  className="gap-2 text-xs font-semibold rounded-full bg-[#141414] hover:bg-neutral-800 text-white shadow-xs"
                >
                  <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
                  <span>Run Skill Match</span>
                </Button>
              </Link>
            </div>
          }
        >
          {/* Top capability pills strip */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-2 -mt-2">
            <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-600">
              <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/90 border border-neutral-200 shadow-2xs">
                <Cpu className="h-3.5 w-3.5 text-[#141414]" />
                <span className="font-semibold text-[#141414]">RADIX Architecture:</span>
                <span>12-Axis technical vector</span>
              </div>
              <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/90 border border-neutral-200 shadow-2xs">
                <ShieldCheck className="h-3.5 w-3.5 text-[#141414]" />
                <span className="font-semibold text-[#141414]">Tier Calibration:</span>
                <span>FAANG & Unicorn standards</span>
              </div>
              <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/90 border border-neutral-200 shadow-2xs">
                <Compass className="h-3.5 w-3.5 text-[#141414]" />
                <span className="font-semibold text-[#141414]">Culture Vectors:</span>
                <span>5-Dimensional dynamics</span>
              </div>
            </div>
          </div>

          <ProfileForm
            initialProfile={activeProfile || serverProfile || undefined}
            onSave={async (updated) => {
              await saveProfile(updated);
              setActiveProfile(updated);
            }}
            isSaving={isSaving}
          />
        </PageWrapper>
      </div>
    </div>
  );
}
