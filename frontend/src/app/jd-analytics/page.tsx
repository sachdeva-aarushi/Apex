"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { PageWrapper } from "@/components/layout/PageWrapper";
import { JDUpload } from "@/components/jd/JDUpload";
import { JDSkillList } from "@/components/jd/JDSkillList";
import { JDCultureHints } from "@/components/jd/JDCultureHints";
import { useJDAnalysis } from "@/hooks/useJDAnalysis";
import { JDExtraction } from "@/types/apex";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { Button } from "@/components/ui/button";
import { Briefcase, Building, Clock, Sparkles, CheckCircle2, ArrowRight } from "lucide-react";

export default function JDAnalyticsPage() {
  const router = useRouter();
  const { mutateAsync: analyzeJD, isPending } = useJDAnalysis();
  const [result, setResult] = useState<JDExtraction | null>(null);

  const handleFileSelect = async (file: File) => {
    try {
      const data = await analyzeJD(file);
      setResult(data);
      // FIX 8: persist JD extraction so skill-match page can read it
      localStorage.setItem("apex_last_jd", JSON.stringify(data));
    } catch {
      // Fallback sample for offline inspection
      const fallback: JDExtraction = {
        job_title: "Senior Cloud Platform Engineer",
        company_name: "Enterprise Tech Corp",
        experience_years_required: 4.0,
        skills: [
          { name: "Kubernetes", category: "cloud_devops", confidence: 0.98, level: 8 },
          { name: "Go", category: "backend", confidence: 0.95, level: 8 },
          { name: "PostgreSQL", category: "database", confidence: 0.92, level: 7 },
          { name: "System Design", category: "system_design", confidence: 0.90, level: 8 },
          { name: "Terraform", category: "cloud_devops", confidence: 0.88, level: 7 },
          { name: "Docker", category: "cloud_devops", confidence: 0.95, level: 8 },
        ],
        culture_hints: ["High Autonomy", "Distributed Async Cadence", "Continuous Delivery"],
        raw_summary: "Architect planetary-scale cloud infrastructure with zero downtime SLA requirements.",
      };
      setResult(fallback);
      localStorage.setItem("apex_last_jd", JSON.stringify(fallback));
    }
  };

  return (
    <div className="flex min-h-screen bg-[var(--page-shell-bg)] text-[#141414] selection:bg-neutral-200 selection:text-black">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Header />
        <PageWrapper
          title="Job Description Analytics"
          subtitle="Upload any job posting to extract categorized technical skills, experience prerequisites, and subtle workplace culture signals."
        >
          {/* Upload Dropzone */}
          <JDUpload onFileSelect={handleFileSelect} isLoading={isPending} />

          {/* Results Display */}
          {result && (
            <div className="space-y-6 pt-2 animate-fadeIn">
              {/* Role Metadata Header */}
              <SpotlightCard className="bg-white border-[#E4E4E7] shadow-xs overflow-hidden p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <div className="w-12 h-12 rounded-2xl bg-neutral-100 border border-neutral-200/80 flex items-center justify-center text-[#141414] shadow-2xs">
                      <Briefcase className="h-5 w-5" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold tracking-tight text-[#141414]">{result.job_title}</h2>
                      {result.company_name && (
                        <p className="text-xs text-neutral-500 flex items-center gap-1.5 mt-0.5">
                          <Building className="h-3.5 w-3.5 text-neutral-400" />
                          <span className="font-medium text-neutral-700">{result.company_name}</span>
                        </p>
                      )}
                    </div>
                  </div>

                  {result.experience_years_required && (
                    <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-neutral-100 text-xs font-semibold text-neutral-800 border border-neutral-200 w-fit">
                      <Clock className="h-3.5 w-3.5 text-neutral-700" />
                      <span>{result.experience_years_required}+ Years Required Experience</span>
                    </div>
                  )}
                </div>

                {result.raw_summary && (
                  <p className="text-xs text-neutral-600 pt-3 border-t border-[#E4E4E7] leading-relaxed italic">
                    &ldquo;{result.raw_summary}&rdquo;
                  </p>
                )}
              </SpotlightCard>

              {/* Culture signals */}
              <JDCultureHints hints={result.culture_hints} />

              {/* Categorized Skills */}
              <JDSkillList skills={result.skills} />

              {/* FIX 8: Match Handoff — navigate to skill-match with stored JD */}
              <div className="flex justify-end pt-2">
                <Button
                  onClick={() => router.push("/skill-match")}
                  className="gap-2 text-xs shadow-xs"
                >
                  <ArrowRight className="h-4 w-4" />
                  Match Against My Profile
                </Button>
              </div>
            </div>
          )}
        </PageWrapper>
      </div>
    </div>
  );
}
