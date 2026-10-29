"use client";

import React, { useState } from "react";
import { FileText, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SampleJobItem {
  id: string;
  role: string;
  company: string;
  type: string;
  fileName: string;
  content: string;
}

export const SAMPLE_JOBS: SampleJobItem[] = [
  {
    id: "swe-google",
    role: "Software Engineer",
    company: "Google",
    type: "Full-time",
    fileName: "google_swe.txt",
    content: `Job Title: Software Engineer III, Cloud Infrastructure
Company: Google LLC
Location: Mountain View, CA / Remote

About the Role:
As a Software Engineer in Cloud Infrastructure, you will build scalable distributed systems, high-throughput microservices, and reliable cloud-native platforms.

Key Responsibilities:
- Design, implement, and maintain distributed backend systems using Go, Java, or C++.
- Build resilient gRPC APIs and microservices deployed via Kubernetes and Docker.
- Implement automated CI/CD pipelines and infrastructure as code using Terraform.
- Monitor system reliability using Prometheus, Grafana, and OpenTelemetry.
- Collaborate with cross-functional teams across engineering, product management, and SRE.

Required Qualifications:
- Bachelor's degree in Computer Science or equivalent practical experience.
- 3+ years experience with distributed systems, concurrency, and cloud architectures.
- Strong proficiency in Go, Python, or Java.
- Hands-on experience with Kubernetes, Docker, and Linux internals.

Preferred Qualifications:
- Experience with Kafka, PostgreSQL, Redis, and high-availability database designs.
- Strong knowledge of algorithms, data structures, and system design patterns.
- Active contributor to open source cloud projects.
- Burnout resilience and collaborative mindset in fast-paced sprint cadences.`,
  },
  {
    id: "ds-microsoft",
    role: "Data Scientist",
    company: "Microsoft",
    type: "Full-time",
    fileName: "microsoft_data_scientist.txt",
    content: `Job Title: Senior Data Scientist, Applied AI
Company: Microsoft Corporation
Location: Redmond, WA / Hybrid

About the Role:
Microsoft is seeking an experienced Data Scientist to advance our search ranking algorithms, recommendation engines, and large-scale NLP pipelines.

Key Responsibilities:
- Develop deep learning models using PyTorch, TensorFlow, and Hugging Face Transformers.
- Design A/B experimentation frameworks, statistical hypothesis testing, and causal inference.
- Process petabyte-scale data using Apache Spark, BigQuery, and SQL.
- Deploy machine learning models with Kubeflow and Azure AI endpoints.

Requirements:
- MS or PhD in Computer Science, Statistics, Machine Learning, or related quantitative field.
- 4+ years practical experience in ML modeling, feature engineering, and statistical analysis.
- Advanced proficiency in Python, SQL, and distributed data processing.`,
  },
  {
    id: "pm-amazon",
    role: "Product Manager",
    company: "Amazon",
    type: "Full-time",
    fileName: "amazon_product_manager.txt",
    content: `Job Title: Technical Product Manager, Logistics Intelligence
Company: Amazon.com Services LLC
Location: Seattle, WA / Hybrid

About the Role:
We are looking for a Technical Product Manager to lead AWS Fulfillment and Logistics Optimization Platforms at global scale.

Key Responsibilities:
- Define product roadmaps, requirements documents (PRDs), and customer-facing service level agreements.
- Work with distributed engineering teams to prioritize high-scale system design and event-driven architectures.
- Analyze massive datasets using SQL, QuickSight, and customer telemetry to guide roadmap prioritization.
- Evangelize product strategy with cross-functional leadership, operations, and design stakeholders.

Basic Qualifications:
- Bachelor's degree in Engineering, Business, Computer Science or equivalent.
- 4+ years of technical product management experience delivering high-scale software systems.
- Strong experience with Agile roadmapping, telemetry KPIs, and Working Backwards customer planning.`,
  },
];

interface JDSampleJobsProps {
  onSelectSampleFile: (file: File) => void;
  isLoading?: boolean;
}

export function JDSampleJobs({ onSelectSampleFile, isLoading = false }: JDSampleJobsProps) {
  const handleSelect = (sample: SampleJobItem) => {
    const file = new File([sample.content], sample.fileName, { type: "text/plain" });
    onSelectSampleFile(file);
  };

  return (
    <div
      id="sample-jobs"
      className="w-full h-full rounded-2xl border border-[#E4E4E7] bg-white p-5 flex flex-col justify-between shadow-xs"
    >
      <div>
        <h3 className="text-sm sm:text-base font-bold text-[#141414] tracking-tight">
          Try a Sample Job Description
        </h3>
        <p className="text-xs text-neutral-500 mt-0.5 mb-3.5 font-normal">
          See how the analysis works with these examples.
        </p>

        <div className="space-y-2.5">
          {SAMPLE_JOBS.map((sample) => (
            <button
              key={sample.id}
              type="button"
              disabled={isLoading}
              onClick={() => handleSelect(sample)}
              className={cn(
                "w-full text-left p-3 rounded-xl border border-neutral-200/90 bg-white hover:border-neutral-900 hover:bg-neutral-50/70 active:bg-neutral-100 transition-all duration-150 flex items-center justify-between group cursor-pointer disabled:opacity-60 shadow-2xs",
                "focus:outline-none focus:ring-2 focus:ring-neutral-400"
              )}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-neutral-100 border border-neutral-200 flex items-center justify-center text-neutral-700 group-hover:text-black group-hover:bg-neutral-200 transition-colors shrink-0">
                  <FileText className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <h4 className="text-xs sm:text-sm font-bold text-[#141414] truncate group-hover:text-black transition-colors">
                    {sample.role}
                  </h4>
                  <p className="text-[11px] sm:text-xs text-neutral-500 truncate flex items-center gap-1 mt-0.5">
                    <span className="font-medium text-neutral-700">{sample.company}</span>
                    <span>·</span>
                    <span>{sample.type}</span>
                  </p>
                </div>
              </div>

              <div className="text-neutral-400 group-hover:text-black group-hover:translate-x-0.5 transition-all shrink-0 ml-2">
                <ChevronRight className="h-4 w-4" />
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="pt-3 border-t border-neutral-100 mt-3 text-right">
        <span className="text-[11px] text-neutral-400">
          Uploads sample directly to extraction engine
        </span>
      </div>
    </div>
  );
}
