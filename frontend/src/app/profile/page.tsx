"use client";

import React from "react";
import Link from "next/link";
import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { PageWrapper } from "@/components/layout/PageWrapper";
import { ProfileForm } from "@/components/profile/ProfileForm";
import { useProfile } from "@/hooks/useProfile";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Edit3, Sparkles } from "lucide-react";

export default function ProfilePage() {
  const { candidateId } = useAuth();
  const { profile, saveProfile, isSaving } = useProfile(candidateId);

  return (
    <div className="flex min-h-screen bg-[#FAF9F6] text-slate-900 selection:bg-indigo-100 selection:text-indigo-900">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Header />
        <PageWrapper
          title="Candidate Profile Builder"
          subtitle="Define and update your technical competencies across 12 disciplines, culture preferences, and key achievements beyond traditional resumes."
          actions={
            <Link href="/profile/edit">
              <Button variant="outline" className="gap-2 text-xs font-semibold">
                <Edit3 className="h-4 w-4" /> Quick Edit Mode
              </Button>
            </Link>
          }
        >
          <ProfileForm
            initialProfile={profile}
            onSave={async (updated) => {
              await saveProfile(updated);
            }}
            isSaving={isSaving}
          />
        </PageWrapper>
      </div>
    </div>
  );
}
