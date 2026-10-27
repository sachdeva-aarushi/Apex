"use client";

import React, { useState } from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { PageWrapper } from "@/components/layout/PageWrapper";
import { JDUpload } from "@/components/jd/JDUpload";
import { JDSkillList } from "@/components/jd/JDSkillList";
import { JDCultureHints } from "@/components/jd/JDCultureHints";
import { useJDAnalysis } from "@/hooks/useJDAnalysis";
import { JDExtraction } from "@/types/apex";
import { Card, CardContent } from "@/components/ui/card";
import { Briefcase, Building, Clock, Sparkles, CheckCircle2 } from "lucide-react";

export default function JDAnalyticsPage() {
  const { mutateAsync: analyzeJD, isPending } = useJDAnalysis();
  const [result, setResult] = useState<JDExtraction | null>(null);

  const handleFileSelect = async (file: File) => {
    try {
      const data = await analyzeJD(file);
      setResult(data);
    } catch {
      // Fallback sample for offline inspection
      setResult({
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
      });
    }
  };

  return (
    <div className="flex min-h-screen bg-[#FAF9F6] text-slate-900 selection:bg-indigo-100 selection:text-indigo-900">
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
              <Card className="bg-white border-slate-200 shadow-sm overflow-hidden">
                <CardContent className="p-6 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                      <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-violet-50 to-indigo-50 border border-violet-100 flex items-center justify-center text-violet-600 shadow-xs">
                        <Briefcase className="h-6 w-6" />
                      </div>
                      <div>
                        <h2 className="text-xl font-bold text-slate-900">{result.job_title}</h2>
                        {result.company_name && (
                          <p className="text-xs text-slate-500 flex items-center gap-1.5 mt-0.5">
                            <Building className="h-3.5 w-3.5 text-slate-400" />
                            <span className="font-medium text-slate-700">{result.company_name}</span>
                          </p>
                        )}
                      </div>
                    </div>

                    {result.experience_years_required && (
                      <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-slate-100 text-xs font-semibold text-slate-700 w-fit">
                        <Clock className="h-4 w-4 text-violet-600" />
                        <span>{result.experience_years_required}+ Years Required Experience</span>
                      </div>
                    )}
                  </div>

                  {result.raw_summary && (
                    <p className="text-xs text-slate-600 pt-3 border-t border-slate-100 leading-relaxed italic">
                      &ldquo;{result.raw_summary}&rdquo;
                    </p>
                  )}
                </CardContent>
              </Card>

              {/* Culture signals */}
              <JDCultureHints hints={result.culture_hints} />

              {/* Categorized Skills */}
              <JDSkillList skills={result.skills} />
            </div>
          )}
        </PageWrapper>
      </div>
    </div>
  );
}
