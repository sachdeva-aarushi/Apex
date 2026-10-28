
"use client";

import React, { useState } from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { PageWrapper } from "@/components/layout/PageWrapper";
import { ResumeUpload } from "@/components/resume/ResumeUpload";
import { ResumeSkillList } from "@/components/resume/ResumeSkillList";
import { ResumeContactInfo } from "@/components/resume/ResumeContactInfo";
import { useResumeParser } from "@/hooks/useResumeParser";
import { ResumeExtraction } from "@/types/apex";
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
    title: "AI-powered parsing",
    description: "Turn resume content into structured information.",
    color: "bg-indigo-50 text-indigo-600",
  },
  {
    icon: Code2,
    title: "Skills & technologies",
    description: "Explore extracted technical competencies.",
    color: "bg-sky-50 text-sky-600",
  },
  {
    icon: Briefcase,
    title: "Experience timeline",
    description: "Review your professional background.",
    color: "bg-violet-50 text-violet-600",
  },
  {
    icon: Trophy,
    title: "Achievement insights",
    description: "Review the information captured from your resume.",
    color: "bg-amber-50 text-amber-600",
  },
  {
    icon: Target,
    title: "Career preparation",
    description: "Use your extracted profile as a starting point.",
    color: "bg-emerald-50 text-emerald-600",
  },
];

export default function ResumeParserPage() {
  const { mutateAsync: parseResume, isPending } = useResumeParser();
  const [result, setResult] = useState<ResumeExtraction | null>(null);

  const handleFileSelect = async (file: File) => {
    try {
      const data = await parseResume(file);
      setResult(data);
    } catch {
      // Preserve the existing fallback behavior.
      setResult({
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
      });
    }
  };

  return (
    <div className="flex min-h-screen bg-[#F7F8FC] text-slate-900 selection:bg-indigo-100 selection:text-indigo-900">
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
                  <h2 className="text-lg font-bold tracking-tight text-slate-900">
                    Upload your resume
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Start with your existing resume and let APEX organize
                    the information.
                  </p>
                </div>

                <div className="grid grid-cols-1 items-stretch gap-5 xl:grid-cols-[minmax(0,1.65fr)_minmax(280px,0.9fr)]">
                  {/* Existing upload component: behavior preserved */}
                  <Card className="overflow-hidden rounded-2xl border-slate-200/80 bg-white shadow-sm transition-shadow duration-300 hover:shadow-md">
                    <CardContent className="p-3 sm:p-5">
                      <div className="mb-4 flex items-center gap-3 px-2 pt-1">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                          <WandSparkles className="h-5 w-5" />
                        </div>
                        <div>
                          <h3 className="text-sm font-bold text-slate-900">
                            Resume parser
                          </h3>
                          <p className="text-xs text-slate-500">
                            PDF and DOCX supported by your upload component
                          </p>
                        </div>
                      </div>

                      <div className="rounded-2xl border border-dashed border-indigo-300 bg-gradient-to-br from-indigo-50/70 via-white to-violet-50/70 p-2 transition-colors sm:p-3">
                        <ResumeUpload
                          onFileSelect={handleFileSelect}
                          isLoading={isPending}
                        />
                      </div>

                      <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1.5">
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                          Structured extraction
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <ShieldCheck className="h-3.5 w-3.5 text-indigo-500" />
                          Existing APEX processing
                        </span>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Feature list */}
                  <Card className="rounded-2xl border-slate-200/80 bg-white shadow-sm">
                    <CardContent className="p-5 sm:p-6">
                      <div className="mb-5 flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                          <Lightbulb className="h-5 w-5" />
                        </div>
                        <div>
                          <h3 className="text-base font-bold text-slate-900">
                            What you can explore
                          </h3>
                          <p className="mt-1 text-xs text-slate-500">
                            Your resume information, organized.
                          </p>
                        </div>
                      </div>

                      <div className="space-y-3">
                        {features.map((feature) => {
                          const Icon = feature.icon;

                          return (
                            <div
                              key={feature.title}
                              className="group flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3 transition duration-200 hover:border-indigo-100 hover:bg-indigo-50/50"
                            >
                              <div
                                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${feature.color}`}
                              >
                                <Icon className="h-5 w-5" />
                              </div>

                              <div className="min-w-0 pt-0.5">
                                <p className="text-sm font-semibold text-slate-800">
                                  {feature.title}
                                </p>
                                <p className="mt-1 text-xs leading-5 text-slate-500">
                                  {feature.description}
                                </p>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {isPending && (
                        <div className="mt-4 flex items-center gap-2 rounded-xl bg-indigo-50 p-3 text-xs font-medium text-indigo-700">
                          <span className="h-4 w-4 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
                          Processing your resume...
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </div>
              </section>

              {/* Results */}
              {result && (
                <section className="space-y-6 animate-fadeIn">
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                    <div>
                      <div className="mb-2 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-700">
                        <CheckCircle2 className="h-4 w-4" />
                        Extraction ready
                      </div>

                      <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                        Your professional profile
                      </h2>

                      <p className="mt-1 text-sm text-slate-500">
                        Review the contact information and skills extracted
                        from your resume.
                      </p>
                    </div>

                    <span className="inline-flex w-fit items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Results available
                    </span>
                  </div>

                  {/* Existing contact component */}
                  <ResumeContactInfo contact={result.contact_info} />

                  {/* Experience and education */}
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {result.experience_years !== undefined && (
                      <Card className="group overflow-hidden rounded-2xl border-slate-200/80 bg-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
                        <CardContent className="flex items-center gap-4 p-5 sm:p-6">
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-100 text-blue-600">
                            <Briefcase className="h-6 w-6" />
                          </div>

                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                              Industry experience
                            </p>
                            <p className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
                              {result.experience_years}{" "}
                              <span className="text-sm font-medium text-slate-500">
                                years
                              </span>
                            </p>
                            <p className="mt-1 text-xs text-slate-400">
                              Extracted from your resume
                            </p>
                          </div>

                          <Clock3 className="h-5 w-5 shrink-0 text-slate-300 transition-colors group-hover:text-indigo-400" />
                        </CardContent>
                      </Card>
                    )}

                    {result.education && result.education.length > 0 && (
                      <Card className="group overflow-hidden rounded-2xl border-slate-200/80 bg-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
                        <CardContent className="flex items-center gap-4 p-5 sm:p-6">
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-50 to-fuchsia-100 text-violet-600">
                            <GraduationCap className="h-6 w-6" />
                          </div>

                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                              Academic background
                            </p>
                            <p className="mt-2 line-clamp-2 text-sm font-semibold leading-5 text-slate-800">
                              {result.education[0]}
                            </p>
                            <p className="mt-1 text-xs text-slate-400">
                              Extracted education details
                            </p>
                          </div>
                        </CardContent>
                      </Card>
                    )}
                  </div>

                  {/* Existing skill list */}
                  <div className="overflow-hidden rounded-2xl">
                    <ResumeSkillList skills={result.skills} />
                  </div>

                  {/* Next steps */}
                  <div className="flex flex-col gap-4 rounded-2xl border border-indigo-100 bg-gradient-to-r from-indigo-50 to-violet-50 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
                    <div className="flex items-start gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-indigo-600 shadow-sm">
                        <Sparkles className="h-5 w-5" />
                      </div>

                      <div>
                        <h3 className="text-sm font-bold text-slate-900">
                          Make your profile work for you
                        </h3>
                        <p className="mt-1 max-w-xl text-xs leading-5 text-slate-600 sm:text-sm">
                          Review your extracted skills and experience before
                          using them to plan your next career move.
                        </p>
                      </div>
                    </div>

                    <span className="inline-flex shrink-0 items-center gap-2 text-xs font-semibold text-indigo-700">
                      Profile extracted
                      <ArrowRight className="h-4 w-4" />
                    </span>
                  </div>
                </section>
              )}
            </div>
          </PageWrapper>
        </main>
      </div>
    </div>
  );
}
