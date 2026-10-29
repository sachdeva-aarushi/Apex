"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { PageWrapper } from "@/components/layout/PageWrapper";
import { ProfileForm } from "@/components/profile/ProfileForm";
import { useProfile } from "@/hooks/useProfile";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Edit3 } from "lucide-react";
import { CandidateProfile } from "@/types/apex";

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
          subtitle="Define and update your technical competencies across 12 disciplines, culture preferences, and key achievements beyond traditional resumes."
          actions={
            <Link href="/profile/edit">
              <Button variant="outline" className="gap-2 text-xs font-semibold rounded-full border-[#E4E4E7] hover:bg-neutral-100">
                <Edit3 className="h-4 w-4" /> Quick Edit Mode
              </Button>
            </Link>
          }
        >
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
