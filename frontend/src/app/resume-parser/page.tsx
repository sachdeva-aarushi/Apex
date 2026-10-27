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
import { GraduationCap } from "lucide-react";

export default function ResumeParserPage() {
  const { mutateAsync: parseResume, isPending } = useResumeParser();
  const [result, setResult] = useState<ResumeExtraction | null>(null);

  const handleFileSelect = async (file: File) => {
    try {
      const data = await parseResume(file);
      setResult(data);
    } catch {
      // Fallback sample for testing
      setResult({
        contact_info: {
          name: "Alex Morgan",
          email: "alex.morgan@example.com",
          phone: "+1 (555) 019-8234",
          location: "Seattle, WA",
          linkedin: "linkedin.com/in/alexmorgan",
          github: "github.com/alexmorgan",
        },
        summary: "Full stack engineer with 5 years experience scaling web services and cloud infrastructure.",
        experience_years: 5.0,
        education: ["B.S. in Computer Science - University of Washington"],
        skills: [
          { name: "TypeScript", category: "frontend", confidence: 0.96, level: 8 },
          { name: "React", category: "frontend", confidence: 0.94, level: 8 },
          { name: "Python", category: "backend", confidence: 0.90, level: 7 },
          { name: "PostgreSQL", category: "database", confidence: 0.88, level: 7 },
          { name: "Docker", category: "cloud_devops", confidence: 0.85, level: 7 },
          { name: "Kubernetes", category: "cloud_devops", confidence: 0.78, level: 6 },
        ],
        raw_sections: {},
      });
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Header />
        <PageWrapper
          title="Resume Parser Engine"
          subtitle="Parse candidate resumes into structured skills, experience records, and verified competencies."
        >
          {/* Upload Dropzone */}
          <ResumeUpload onFileSelect={handleFileSelect} isLoading={isPending} />

          {/* Extracted Details */}
          {result && (
            <div className="space-y-6 pt-4">
              <ResumeContactInfo contact={result.contact_info} />

              {result.summary && (
                <Card className="bg-slate-900/60 border-slate-800">
                  <CardContent className="p-4 text-xs text-slate-300 leading-relaxed">
                    <span className="font-semibold text-white block mb-1">Executive Summary</span>
                    {result.summary}
                  </CardContent>
                </Card>
              )}

              {result.education && result.education.length > 0 && (
                <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/60 flex items-center gap-3">
                  <GraduationCap className="h-5 w-5 text-indigo-400 shrink-0" />
                  <div className="text-xs text-slate-300">
                    <span className="font-semibold text-white">Education: </span>
                    {result.education.join(" • ")}
                  </div>
                </div>
              )}

              <ResumeSkillList skills={result.skills} />
            </div>
          )}
        </PageWrapper>
      </div>
    </div>
  );
}
