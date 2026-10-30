"use client";

import React, { useState } from "react";
import { ChevronRight, Sparkles, Building2 } from "lucide-react";
import { CompanyLogo } from "@/components/talent-check/CompanyLogo";
import { cn } from "@/lib/utils";

export interface SampleJobItem {
  id: string;
  role: string;
  company: string;
  companyId: string;
  tier: string;
  type: string;
  fileName: string;
  content: string;
}

export const SAMPLE_JOBS: SampleJobItem[] = [
  {
    id: "swe-google",
    role: "Software Engineer III",
    company: "Google LLC",
    companyId: "google",
    tier: "L5 SWE Bar",
    type: "Cloud Infrastructure",
    fileName: "google_swe_l5.txt",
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
    role: "Senior Applied AI Scientist",
    company: "Microsoft",
    companyId: "microsoft",
    tier: "Senior SDE Bar",
    type: "Applied AI & LLMs",
    fileName: "microsoft_applied_ai.txt",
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
- Advanced proficiency in Python, SQL, and distributed data processing.
- Experience with RAG pipelines, Vector Databases (Pinecone, Milvus), and LangChain.`,
  },
  {
    id: "meta-e5",
    role: "Systems & Infra Engineer",
    company: "Meta",
    companyId: "meta",
    tier: "E5 Systems Bar",
    type: "Distributed Infra",
    fileName: "meta_systems_e5.txt",
    content: `Job Title: Production Engineer / Systems SWE
Company: Meta Platforms, Inc.
Location: Menlo Park, CA / Remote

About the Role:
Work on the foundational infrastructure powering billions of users. Design, scale, and optimize low-latency storage, caching, and RPC protocols.

Key Responsibilities:
- Build high-scale C++ and Rust services for caching, consensus (Raft/Paxos), and replication.
- Optimize Linux kernel tuning, memory allocators, network stack (eBPF, DPDK).
- Automate cluster lifecycle orchestration, capacity planning, and live fleet rollouts.
- Participate in on-call triage and post-incident architectural remediation.

Qualifications:
- 4+ years of systems programming with C++, Rust, or Go.
- Deep understanding of TCP/IP, multithreading, cache coherency, and kernel tracing.
- Experience with distributed datastores and async I/O (io_uring, epoll).`,
  },
  {
    id: "pm-amazon",
    role: "SDE-III Architecture Bar",
    company: "Amazon",
    companyId: "amazon",
    tier: "Amazon L6 Bar",
    type: "Logistics Platform",
    fileName: "amazon_sde3_logistics.txt",
    content: `Job Title: SDE-III, Logistics Intelligence Platforms
Company: Amazon.com Services LLC
Location: Seattle, WA / Hybrid

About the Role:
We are looking for a Principal / SDE-III to lead AWS Fulfillment and Logistics Optimization Platforms at global scale.

Key Responsibilities:
- Architect distributed event-driven systems utilizing AWS DynamoDB, SQS, SNS, and Lambda.
- Lead architectural reviews and author Operational Excellence standards across 8 squads.
- Drive zero-downtime database sharding and migration for petabyte-scale state machines.
- Mentor senior engineers on distributed consensus and high availability patterns.

Basic Qualifications:
- Bachelor's degree in Computer Science or equivalent.
- 5+ years of software design experience in Java, Kotlin, or Go.
- Proven track record with large-scale distributed architectures and 24x7 mission-critical systems.`,
  },
  {
    id: "oracle-cloud",
    role: "Principal Cloud Architect",
    company: "Oracle",
    companyId: "oracle",
    tier: "OCI IC4 Bar",
    type: "Cloud Infrastructure",
    fileName: "oracle_oci_principal.txt",
    content: `Job Title: Principal Cloud Infrastructure Engineer
Company: Oracle Corporation
Location: Austin, TX / Remote

About the Role:
Architect next-generation OCI bare-metal compute, RDMA high-bandwidth networking, and autonomous database engines for AI training clusters.

Key Responsibilities:
- Develop software-defined networking (SDN) and virtualization layers for OCI Gen-2 clusters.
- Design resilient storage backends using C/C++, NVMe-over-Fabrics, and RoCE v2.
- Lead security compliance, multi-tenant isolation, and automated telemetry collectors.

Qualifications:
- 6+ years hands-on cloud systems development.
- Deep expertise in Linux kernel internals, hypervisors (KVM), and distributed storage.
- Proficiency in Python, C, and Go.`,
  },
];

interface JDSampleJobsProps {
  onSelectSampleFile: (file: File) => void;
  isLoading?: boolean;
}

export function JDSampleJobs({ onSelectSampleFile, isLoading = false }: JDSampleJobsProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const handleSelect = (sample: SampleJobItem) => {
    setSelectedId(sample.id);
    const file = new File([sample.content], sample.fileName, { type: "text/plain" });
    onSelectSampleFile(file);
  };

  return (
    <div
      id="sample-jobs"
      className="w-full h-full rounded-2xl border border-neutral-200/90 bg-white p-5 flex flex-col justify-between shadow-2xs hover:border-neutral-300 transition-colors"
    >
      <div>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Building2 className="h-4 w-4 text-[#141414]" />
            <h3 className="text-sm sm:text-base font-bold text-[#141414] tracking-tight">
              Enterprise Benchmark Samples
            </h3>
          </div>
          <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-neutral-100 text-neutral-600 border border-neutral-200">
            <Sparkles className="h-2.5 w-2.5 text-neutral-500" />
            <span>5 Presets</span>
          </span>
        </div>

        <p className="text-xs text-neutral-500 mt-1 mb-3.5 font-normal">
          Click any role to test instant zero-shot extraction.
        </p>

        <div className="space-y-2">
          {SAMPLE_JOBS.map((sample) => {
            const isCurrent = selectedId === sample.id;
            return (
              <button
                key={sample.id}
                type="button"
                disabled={isLoading}
                onClick={() => handleSelect(sample)}
                className={cn(
                  "w-full text-left p-2.5 sm:p-3 rounded-xl border text-neutral-800 transition-all duration-150 flex items-center justify-between group cursor-pointer disabled:opacity-60 shadow-2xs",
                  isCurrent
                    ? "bg-[#141414] text-white border-[#141414] shadow-md shadow-black/10"
                    : "bg-white hover:bg-neutral-50/80 border-neutral-200/90 hover:border-neutral-400"
                )}
              >
                <div className="flex items-center gap-3 min-w-0">
                  {/* Real Official Company Logo */}
                  <div
                    className={cn(
                      "w-8 h-8 rounded-lg flex items-center justify-center p-1.5 shrink-0 transition-colors",
                      isCurrent
                        ? "bg-white/10 ring-1 ring-white/20"
                        : "bg-neutral-100 border border-neutral-200/90 group-hover:bg-white"
                    )}
                  >
                    <CompanyLogo companyId={sample.companyId} className="w-5 h-5 object-contain" />
                  </div>

                  <div className="min-w-0">
                    <h4
                      className={cn(
                        "text-xs sm:text-sm font-bold truncate leading-tight transition-colors",
                        isCurrent ? "text-white" : "text-[#141414] group-hover:text-black"
                      )}
                    >
                      {sample.role}
                    </h4>
                    <div className="flex items-center gap-1.5 mt-0.5 text-[11px] truncate">
                      <span
                        className={cn(
                          "font-semibold",
                          isCurrent ? "text-neutral-200" : "text-neutral-700"
                        )}
                      >
                        {sample.company}
                      </span>
                      <span className={isCurrent ? "text-neutral-400" : "text-neutral-300"}>·</span>
                      <span
                        className={cn(
                          "truncate font-medium",
                          isCurrent ? "text-neutral-300" : "text-neutral-500"
                        )}
                      >
                        {sample.tier}
                      </span>
                    </div>
                  </div>
                </div>

                <div
                  className={cn(
                    "shrink-0 ml-2 transition-transform duration-200 group-hover:translate-x-0.5",
                    isCurrent ? "text-white" : "text-neutral-400 group-hover:text-black"
                  )}
                >
                  <ChevronRight className="h-4 w-4" />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="pt-3 border-t border-neutral-100 mt-3 flex items-center justify-between text-[11px] text-neutral-400">
        <span>Pre-loaded FAANG specs</span>
        <span className="font-medium text-neutral-600">Click to run</span>
      </div>
    </div>
  );
}
