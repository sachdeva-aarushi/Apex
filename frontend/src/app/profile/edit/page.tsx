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
import { ArrowLeft } from "lucide-react";

export default function EditProfilePage() {
  const { candidateId } = useAuth();
  const { profile, updateProfile, isUpdating } = useProfile(candidateId);

  return (
    <div className="flex min-h-screen bg-[var(--page-shell-bg)] text-[#141414] selection:bg-neutral-200 selection:text-black">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Header />
        <PageWrapper
          title="Edit Profile Version"
          subtitle="Modifying existing profile parameters creates a new version increment (e.g. v2 -> v3) and refreshes company benchmarks."
          actions={
            <Link href="/profile">
              <Button variant="outline" className="gap-2 border-[#E4E4E7] text-xs font-semibold rounded-full hover:bg-neutral-100">
                <ArrowLeft className="h-4 w-4" /> Back to Overview
              </Button>
            </Link>
          }
        >
          <ProfileForm
            initialProfile={profile}
            onSave={async (updated) => {
              if (profile?.candidate_id) {
                await updateProfile({ profileId: profile.candidate_id, profile: updated });
              }
            }}
            isSaving={isUpdating}
          />
        </PageWrapper>
      </div>
    </div>
  );
}
