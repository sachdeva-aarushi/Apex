"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { PageWrapper } from "@/components/layout/PageWrapper";
import { ResumeUpload } from "@/components/resume/ResumeUpload";
import { ResumeSkillList } from "@/components/resume/ResumeSkillList";
import { ResumeContactInfo } from "@/components/resume/ResumeContactInfo";
import { useResumeParser } from "@/hooks/useResumeParser";
import { ResumeExtraction } from "@/types/apex";
import { api } from "@/lib/api";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { Card, CardContent } from "@/components/ui/card";
import {
  Sparkles,
  FileText,
  Code2,
  Trophy,
  Target,
  Briefcase,
  GraduationCap,
  ShieldCheck,
  Clock3,
  Lightbulb,
  CheckCircle2,
  BrainCircuit,
  ArrowRight,
  WandSparkles,
} from "lucide-react";

const features = [
  {
    icon: BrainCircuit,
    title: "AI-Powered Parsing",
    description: "Turn resume content into structured vector signals.",
  },
  {
    icon: Code2,
    title: "Skills & Technologies",
    description: "Explore extracted technical competencies mapped to taxonomy.",
  },
  {
    icon: Briefcase,
    title: "Experience Timeline",
    description: "Review professional tenure and leadership trajectory.",
  },
  {
    icon: Target,
    title: "Career Preparation",
    description: "Ground APEX benchmark assessments with live signals.",
  },
];

export default function ResumeParserPage() {
  const router = useRouter();
  const { mutateAsync: parseResume, isPending } = useResumeParser();
  const [result, setResult] = useState<ResumeExtraction | null>(null);

  const handleFileSelect = async (file: File) => {
    let parsedData: ResumeExtraction | null = null;
    try {
      parsedData = await parseResume(file);
      setResult(parsedData);
    } catch {
      // Preserve the existing fallback behavior.
      parsedData = {
        contact_info: {
          name: "Alex Morgan",
          email: "alex.morgan@example.com",
          phone: "+1 (555) 019-8234",
          location: "Seattle, WA",
          linkedin: "linkedin.com/in/alexmorgan",
          github: "github.com/alexmorgan",
        },
        summary:
          "Full stack engineer with 5 years experience scaling web services and cloud infrastructure.",
        experience_years: 5.0,
        education: [
          "B.S. in Computer Science - University of Washington",
        ],
        skills: [
          {
            name: "TypeScript",
            category: "frontend",
            confidence: 0.96,
            level: 8,
          },
          {
            name: "React",
            category: "frontend",
            confidence: 0.94,
            level: 8,
          },
          {
            name: "Python",
            category: "backend",
            confidence: 0.9,
            level: 7,
          },
          {
            name: "PostgreSQL",
            category: "database",
            confidence: 0.88,
            level: 7,
          },
          {
            name: "Docker",
            category: "cloud_devops",
            confidence: 0.85,
            level: 7,
          },
          {
            name: "Kubernetes",
            category: "cloud_devops",
            confidence: 0.78,
            level: 6,
          },
        ],
        raw_sections: {},
      };
      setResult(parsedData);
    }

    if (parsedData) {
      try {
        const draft = await api.createProfileDraft(parsedData);
        const saved = await api.saveProfile(draft);
        const candidateId = saved?.candidate_id;
        if (candidateId) {
          localStorage.setItem("apex_candidate_id", candidateId);
          localStorage.setItem("apex_profile", JSON.stringify(saved));
        }
      } catch (err) {
        console.error("Profile save failed after resume parse:", err);
        // Store the draft locally even if save fails
        localStorage.setItem("apex_profile", JSON.stringify(parsedData));
      }
      router.push("/profile");
    }
  };

  return (
    <div className="flex min-h-screen bg-[#FAFAFA] text-[#141414] selection:bg-neutral-200 selection:text-black">
      <Sidebar />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header />

        <main className="min-w-0 flex-1">
          <PageWrapper
            title="Resume Intelligence Parser"
            subtitle="Transform your resume into a structured professional profile with AI-powered skill and experience extraction."
          >
            <div className="mx-auto w-full max-w-7xl space-y-7 pb-10">
              {/* Upload and capabilities */}
              <section>
                <div className="mb-4">
                  <h2 className="text-base font-bold tracking-tight text-[#141414]">
                    Upload your resume
                  </h2>
                  <p className="mt-1 text-xs text-neutral-500">
                    Upload any technical resume in PDF or DOCX format to extract structured experience and skills.
                  </p>
                </div>

                <div className="grid grid-cols-1 items-stretch gap-5 xl:grid-cols-[minmax(0,1.65fr)_minmax(280px,0.9fr)]">
                  {/* Upload Dropzone Spotlight Card */}
                  <SpotlightCard className="p-5 sm:p-6 rounded-2xl bg-white border border-[#E4E4E7] shadow-xs">
                    <div className="mb-4 flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-neutral-100 text-[#141414]">
                        <WandSparkles className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-[#141414]">
                          Resume Ingestion Engine
                        </h3>
                        <p className="text-xs text-neutral-400">
                          PDF and DOCX supported
                        </p>
                      </div>
                    </div>

                    <div className="rounded-2xl border border-dashed border-[#E4E4E7] bg-neutral-50/50 p-2 sm:p-3">
                      <ResumeUpload
                        onFileSelect={handleFileSelect}
                        isLoading={isPending}
                      />
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs text-neutral-500">
                      <span className="inline-flex items-center gap-1.5">
                        <CheckCircle2 className="h-3.5 w-3.5 text-neutral-800" />
                        Structured extraction
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <ShieldCheck className="h-3.5 w-3.5 text-neutral-800" />
                        RADIX taxonomy mapping
                      </span>
                    </div>
                  </SpotlightCard>

                  {/* Feature list */}
                  <SpotlightCard className="p-5 sm:p-6 rounded-2xl bg-white border border-[#E4E4E7] shadow-xs">
                    <div className="mb-4 flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-neutral-100 text-[#141414]">
                        <Lightbulb className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-[#141414]">
                          What You Can Explore
                        </h3>
                        <p className="mt-0.5 text-xs text-neutral-400">
                          Extracted profile intelligence
                        </p>
                      </div>
                    </div>

                    <div className="space-y-2.5">
                      {features.map((feature) => {
                        const Icon = feature.icon;

                        return (
                          <div
                            key={feature.title}
                            className="group flex items-start gap-3 rounded-xl border border-[#E4E4E7] bg-neutral-50/50 p-3 transition duration-200 hover:border-black hover:bg-white"
                          >
                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white border border-[#E4E4E7] text-[#141414]">
                              <Icon className="h-4 w-4" />
                            </div>

                            <div className="min-w-0 pt-0.5">
                              <p className="text-xs font-semibold text-[#141414]">
                                {feature.title}
                              </p>
                              <p className="mt-0.5 text-[11px] leading-4 text-neutral-500">
                                {feature.description}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {isPending && (
                      <div className="mt-4 flex items-center gap-2 rounded-xl bg-neutral-100 p-3 text-xs font-medium text-[#141414]">
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#141414] border-t-transparent" />
                        Processing your resume vectors...
                      </div>
                    )}
                  </SpotlightCard>
                </div>
              </section>

              {/* Results */}
              {result && (
                <section className="space-y-6 animate-fadeIn">
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                    <div>
                      <div className="mb-1 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-neutral-500">
                        <CheckCircle2 className="h-3.5 w-3.5 text-[#141414]" />
                        Extraction Ready
                      </div>

                      <h2 className="text-xl font-bold tracking-tight text-[#141414]">
                        Extracted Candidate Profile
                      </h2>

                      <p className="mt-0.5 text-xs text-neutral-500">
                        Review the contact information, experience tenure, and competency signals extracted from your resume.
                      </p>
                    </div>

                    <span className="inline-flex w-fit items-center gap-2 rounded-full border border-[#E4E4E7] bg-neutral-100 px-3 py-1.5 text-xs font-semibold text-[#141414]">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Signals Normalized
                    </span>
                  </div>

                  {/* Experience and education highlights */}
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {result.experience_years !== undefined && (
                      <SpotlightCard className="p-5 sm:p-6 rounded-2xl bg-white border border-[#E4E4E7] shadow-xs flex items-center gap-4">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-neutral-100 border border-neutral-200/80 text-[#141414]">
                          <Briefcase className="h-5 w-5" />
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
                            Industry Experience
                          </p>
                          <p className="mt-1 text-2xl font-bold tracking-tight text-[#141414]">
                            {result.experience_years}{" "}
                            <span className="text-xs font-medium text-neutral-500">
                              years
                            </span>
                          </p>
                          <p className="mt-0.5 text-[11px] text-neutral-400">
                            Extracted from career chronology
                          </p>
                        </div>
                      </SpotlightCard>
                    )}

                    {result.education && result.education.length > 0 && (
                      <SpotlightCard className="p-5 sm:p-6 rounded-2xl bg-white border border-[#E4E4E7] shadow-xs flex items-center gap-4">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-neutral-100 border border-neutral-200/80 text-[#141414]">
                          <GraduationCap className="h-5 w-5" />
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
                            Academic Background
                          </p>
                          <p className="mt-1 text-sm font-semibold text-[#141414] line-clamp-1">
                            {result.education[0]}
                          </p>
                          <p className="mt-0.5 text-[11px] text-neutral-400">
                            Extracted degree credentials
                          </p>
                        </div>
                      </SpotlightCard>
                    )}
                  </div>

                  {/* Contact Component */}
                  <ResumeContactInfo contact={result.contact_info} />

                  {/* Parsed Skills */}
                  <ResumeSkillList skills={result.skills} />
                </section>
              )}
            </div>
          </PageWrapper>
        </main>
      </div>
    </div>
  );
}
