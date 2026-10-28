"use client";

import React, { useState } from "react";
import {
  Code2,
  Binary,
  Boxes,
  Brain,
  MessageSquare,
  Sparkles,
  Cloud,
  Database,
  GitBranch,
  Network,
  Cpu,
  Layers,
} from "lucide-react";
import ParallaxCards, { ParallaxCardData } from "@/components/ui/parallax-cards";

const RADIX_12_CARDS: readonly ParallaxCardData[] = [
  {
    id: "coding",
    code: "RADIX-01",
    title: "Coding Standards",
    weight: "65% Technical Depth",
    description:
      "Syntax fluency, idiomatic patterns, clean code & refactoring standards across production codebases.",
    skills: ["Clean Code", "Idiomatic Patterns", "Refactoring", "Unit Testing"],
    benchmarks: "Google L4 / Meta E4 Clean Code Standard",
    accentBg: "bg-white/10",
    accentColor: "text-white",
    badge: "bg-white/10 text-white border-white/20",
    icon: Code2,
  },
  {
    id: "dsa",
    code: "RADIX-02",
    title: "Data Structures & Alg",
    weight: "65% Technical Depth",
    description:
      "Algorithm efficiency, complex tree/graph traversal, dynamic programming & strict Big-O bounds.",
    skills: ["Trees & Graphs", "Dynamic Programming", "Big-O Bounds", "Sorting Algorithms"],
    benchmarks: "ICPC Regional / LC-Hard Optimization",
    accentBg: "bg-indigo-50",
    accentColor: "text-indigo-600",
    badge: "bg-blue-50 text-blue-700 border-blue-200",
    icon: Binary,
  },
  {
    id: "ood",
    code: "RADIX-03",
    title: "Object-Oriented Design",
    weight: "65% Technical Depth",
    description:
      "Domain modeling, SOLID principles, enterprise design patterns & decoupled system modularity.",
    skills: ["SOLID Principles", "Design Patterns", "Domain Modeling", "Modularity"],
    benchmarks: "Enterprise Clean Architecture",
    accentBg: "bg-violet-50",
    accentColor: "text-violet-600",
    badge: "bg-blue-50 text-blue-700 border-blue-200",
    icon: Boxes,
  },
  {
    id: "system-design",
    code: "RADIX-04",
    title: "Distributed Systems",
    weight: "65% Technical Depth",
    description:
      "Distributed architectures, horizontal scalability, multi-tier caching, consensus & partition tolerance.",
    skills: ["Microservices", "Event-Driven", "Caching Layers", "Raft Consensus"],
    benchmarks: "100k+ QPS / Multi-Region Active-Active",
    accentBg: "bg-cyan-50",
    accentColor: "text-cyan-600",
    badge: "bg-blue-50 text-blue-700 border-blue-200",
    icon: Layers,
  },
  {
    id: "cloud",
    code: "RADIX-05",
    title: "Cloud & Infrastructure",
    weight: "65% Technical Depth",
    description:
      "Cloud primitives (AWS/GCP/Azure), container orchestration, CI/CD automation & Infrastructure as Code.",
    skills: ["Docker & K8s", "Terraform / IaC", "Serverless", "Observability"],
    benchmarks: "Production Kubernetes & Zero-Downtime Deployments",
    accentBg: "bg-sky-50",
    accentColor: "text-sky-600",
    badge: "bg-blue-50 text-blue-700 border-blue-200",
    icon: Cloud,
  },
  {
    id: "swe",
    code: "RADIX-06",
    title: "Production SWE",
    weight: "65% Technical Depth",
    description:
      "Version control hygiene, code review rigor, telemetry, incident triage & zero-downtime reliability.",
    skills: ["Git Workflows", "Code Reviews", "CI/CD Pipelines", "Incident Response"],
    benchmarks: "99.99% SLO & Post-Mortem Rigor",
    accentBg: "bg-emerald-50",
    accentColor: "text-emerald-600",
    badge: "bg-blue-100 text-blue-700 border-blue-200",
    icon: GitBranch,
  },
  {
    id: "sql",
    code: "RADIX-07",
    title: "Data & Storage Systems",
    weight: "65% Technical Depth",
    description:
      "Relational schema normalization, indexing strategies, NoSQL stores & query execution plan tuning.",
    skills: ["PostgreSQL/MySQL", "Index Tuning", "NoSQL / Key-Value", "Replication & Sharding"],
    benchmarks: "B-Tree Optimization & Petabyte Partitions",
    accentBg: "bg-teal-50",
    accentColor: "text-teal-600",
    badge: "bg-blue-50 text-blue-700 border-blue-200",
    icon: Database,
  },
  {
    id: "networking",
    code: "RADIX-08",
    title: "Network & Security",
    weight: "65% Technical Depth",
    description:
      "OSI model, TCP/UDP transport, HTTP/3, gRPC, TLS cipher suites & identity tokens.",
    skills: ["HTTP/3 & gRPC", "TLS / SSL", "Load Balancing", "OAuth2 / JWT"],
    benchmarks: "Zero-Trust Architecture & Sub-10ms Gateway",
    accentBg: "bg-orange-50",
    accentColor: "text-orange-600",
    badge: "bg-blue-50 text-blue-700 border-blue-200",
    icon: Network,
  },
  {
    id: "os",
    code: "RADIX-09",
    title: "Operating Systems",
    weight: "65% Technical Depth",
    description:
      "Virtual memory allocation, thread synchronization, process schedulers & high-throughput syscalls.",
    skills: ["Concurrency & Locks", "Process Schedulers", "Syscalls", "I/O Multiplexing"],
    benchmarks: "Kernel Space & eBPF Telemetry",
    accentBg: "bg-red-50",
    accentColor: "text-red-600",
    badge: "bg-blue-50 text-blue-700 border-blue-200",
    icon: Cpu,
  },
  {
    id: "ai-ml",
    code: "RADIX-10",
    title: "AI & ML Integration",
    weight: "65% Technical Depth",
    description:
      "LLM orchestration, vector databases, high-dimensional embeddings & retrieval pipeline latency optimization.",
    skills: ["Embeddings & RAG", "Vector Search", "Prompt Engineering", "Fine-Tuning"],
    benchmarks: "Sub-50ms RAG Retrieval & Hybrid Reranking",
    accentBg: "bg-fuchsia-50",
    accentColor: "text-fuchsia-600",
    badge: "bg-blue-50 text-blue-700 border-blue-200",
    icon: Brain,
  },
  {
    id: "aptitude",
    code: "RADIX-11",
    title: "Critical Aptitude",
    weight: "65% Technical Depth",
    description:
      "First-principles analytical problem solving, root-cause diagnosis, quantitative estimation & logic under ambiguity.",
    skills: ["Fermi Estimation", "Root-Cause Analysis", "Data Interpretation", "First Principles"],
    benchmarks: "Ambiguous Failure Root-Cause Triage",
    accentBg: "bg-amber-50",
    accentColor: "text-amber-600",
    badge: "bg-blue-50 text-blue-700 border-blue-200",
    icon: Sparkles,
  },
  {
    id: "communication",
    code: "RADIX-12",
    title: "Team & Culture Fit",
    weight: "35% Culture Compatibility",
    description:
      "Cross-functional collaboration, technical RFC authorship, proactive mentorship & cultural leadership alignment.",
    skills: ["RFC Proposals", "Cross-Team Alignment", "Mentorship", "Culture Alignment"],
    benchmarks: "Staff/Principal Executive Communication",
    accentBg: "bg-purple-50",
    accentColor: "text-purple-600",
    badge: "bg-purple-50 text-purple-700 border-purple-200",
    icon: MessageSquare,
  },
] as const;

export function RadixTaxonomy() {
  const [activeCardIndex, setActiveCardIndex] = useState<number | null>(null);

  const activeCard = activeCardIndex !== null ? RADIX_12_CARDS[activeCardIndex] : null;

  return (
    <section
      id="methodology"
      className="relative w-full bg-[#f5f5f7] py-16 md:py-24 scroll-mt-12 text-[#1d1d1f] overflow-hidden border-t border-b border-black/[0.06]"
    >
      <div className="w-full max-w-[1500px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Apple Style Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-8">
          <h2 className="text-[34px] sm:text-[46px] font-semibold tracking-tight text-[#1d1d1f] leading-[1.10]">
            12 RADIX Architecture
          </h2>
          <p className="mt-3 text-[16px] sm:text-[19px] text-[#6e6e73] font-normal leading-[1.47]">
            The industry&apos;s first two-dimensional career taxonomy: 65% Technical skills, 35% Team and culture compatibility.
          </p>
        </div>

        {/* 3D Parallax Space (Dark Monochrome Cards Window) */}
        <div className="relative w-full h-[720px] md:h-[780px] rounded-3xl border border-black/[0.08] bg-[#121214] shadow-2xl overflow-hidden">
          {/* Subtle dark grid canvas */}
          <div
            className="absolute inset-0 pointer-events-none opacity-20"
            style={{
              backgroundImage:
                "linear-gradient(to right, rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.08) 1px, transparent 1px)",
              backgroundSize: "40px 40px",
            }}
          />

          <ParallaxCards
            cards={[...RADIX_12_CARDS]}
            cardCount={12}
            theme="dark"
            perspective={2400}
            mouseSensitivity={3.2}
            animationDuration={1.0}
            enableDepthFog={true}
            fogIntensity={0.6}
            enableMagneticAttraction={true}
            magneticStrength={35}
            activeCardIndex={activeCardIndex}
            cardWidth="min(240px, 68vw)"
            cardHeight="min(270px, 42vh)"
            onCardClick={(idx) => {
              setActiveCardIndex(idx);
            }}
          />
        </div>
      </div>
    </section>
  );
}

export default RadixTaxonomy;
