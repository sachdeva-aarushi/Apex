"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  FileSearch,
  FileText,
  UserCheck,
  Sparkles,
  Bot,
  ArrowRight,
  CheckCircle2,
  Menu,
  X,
  Target,
  Award,
  BookOpen,
  TrendingUp,
  ChevronRight,
  Layers,
  Building2,
  Cpu,
  Database,
  Terminal,
  Code2,
  Lock,
  GitBranch,
  Network,
  Users,
  Compass,
  ArrowUpRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SpotlightCard } from "@/components/ui/spotlight-card";

export default function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeBenchmarkTab, setActiveBenchmarkTab] = useState<"google" | "microsoft" | "amazon">("google");
  const [activeEngineTab, setActiveEngineTab] = useState<"talent-check" | "skill-match" | "rankings" | "advisor">("talent-check");

  const benchmarkPreviews = {
    google: {
      company: "Google",
      role: "Senior Software Engineer (L5 Infra)",
      overallScore: 84.5,
      skillScore: 86.0,
      cultureScore: 81.0,
      strengths: ["Backend Architecture (9/10)", "Algorithms & DS (9/10)", "System Design (8/10)"],
      gaps: ["Testing & QA (-2.0 pts)", "Security & Auth (-1.0 pt)"],
      cultureHint: "High technical autonomy & planetary scale problem solving",
      status: "Above Engineering Threshold",
    },
    microsoft: {
      company: "Microsoft",
      role: "Software Engineer II (Azure Core)",
      overallScore: 82.0,
      skillScore: 83.5,
      cultureScore: 78.5,
      strengths: ["Cloud & DevOps (9/10)", "Backend Architecture (8/10)", "Database Systems (8/10)"],
      gaps: ["Security & Auth (-2.0 pts)", "Data Engineering (-1.0 pt)"],
      cultureHint: "Customer obsession & cross-group collaborative execution",
      status: "Calibrated Alignment",
    },
    amazon: {
      company: "Amazon",
      role: "Software Development Engineer II (AWS)",
      overallScore: 80.5,
      skillScore: 82.0,
      cultureScore: 77.0,
      strengths: ["System Design (9/10)", "Leadership Principles (8/10)", "Cloud Services (9/10)"],
      gaps: ["Testing & QA (-2.0 pts)", "Machine Learning (-2.0 pts)"],
      cultureHint: "Ownership, high bias for action, and operational rigor",
      status: "Strong Technical Overlap",
    },
  };

  const currentBenchmark = benchmarkPreviews[activeBenchmarkTab];

  const radixDisciplines = [
    { id: "system_design", name: "System Design & Scalability", desc: "Distributed architectures, microservices, consistency, fault tolerance.", icon: Network },
    { id: "backend", name: "Backend Architecture", desc: "High-throughput APIs, concurrency, Go/Python, runtime profiling.", icon: Terminal },
    { id: "frontend", name: "Frontend Development", desc: "React, Next.js, Web Vitals, state orchestration, UI architecture.", icon: Code2 },
    { id: "cloud_devops", name: "Cloud & DevOps", desc: "Kubernetes, Docker, Terraform, CI/CD automation, cloud infrastructure.", icon: Cpu },
    { id: "database", name: "Database Systems", desc: "PostgreSQL, indexing patterns, query execution plans, distributed caching.", icon: Database },
    { id: "ml_ai", name: "Machine Learning & AI", desc: "PyTorch, transformer architectures, vector embeddings, RAG pipelines.", icon: Sparkles },
    { id: "data_engineering", name: "Data Engineering", desc: "Streaming pipelines, Kafka, Spark, real-time data warehousing.", icon: Layers },
    { id: "security", name: "Security & Authentication", desc: "OAuth 2.0, JWT, TLS, zero-trust patterns, threat modeling.", icon: Lock },
    { id: "testing_qa", name: "Testing & Reliability", desc: "Unit testing, integration testing, contract verification, resilience.", icon: CheckCircle2 },
    { id: "algorithms", name: "Algorithms & Data Structures", desc: "Algorithmic complexity, graph algorithms, dynamic programming.", icon: GitBranch },
    { id: "leadership", name: "Engineering Leadership", desc: "Technical RFCs, mentoring, cross-functional ownership, delivery.", icon: Users },
    { id: "product_thinking", name: "Product & Impact Thinking", desc: "Business metrics, user analytics, problem framing, scoping.", icon: Compass },
  ];

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#141414] selection:bg-neutral-200 selection:text-black flex flex-col font-sans">
      {/* ── TOP STICKY NAVBAR ────────────────────────────────────────────── */}
      <header className="sticky top-0 z-50 bg-[#FAFAFA]/90 backdrop-blur-xl border-b border-[#E4E4E7] transition-all">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          {/* Brand Logo with User-Provided APEX Image */}
          <Link href="/" className="flex items-center gap-3.5 group">
            <div className="h-10 w-10 rounded-xl bg-white border border-[#E4E4E7] shadow-xs flex items-center justify-center p-1 group-hover:scale-105 transition-transform duration-200">
              <img
                src="/apex-logo.png"
                alt="APEX Logo"
                className="h-full w-full object-contain"
              />
            </div>
            <div>
              <span className="font-black text-xl tracking-tight text-[#141414] block leading-tight">
                APEX
              </span>
              <span className="block text-[9.5px] uppercase font-bold text-neutral-400 tracking-widest">
                Career Intelligence
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1">
            <a
              href="#framework"
              className="px-4 py-2 text-xs font-semibold text-neutral-600 rounded-full hover:text-black hover:bg-neutral-100 transition-colors"
            >
              RADIX Framework
            </a>
            <a
              href="#how-it-works"
              className="px-4 py-2 text-xs font-semibold text-neutral-600 rounded-full hover:text-black hover:bg-neutral-100 transition-colors"
            >
              How It Works
            </a>
            <a
              href="#capabilities"
              className="px-4 py-2 text-xs font-semibold text-neutral-600 rounded-full hover:text-black hover:bg-neutral-100 transition-colors"
            >
              Core Capabilities
            </a>
            <a
              href="#benchmarks"
              className="px-4 py-2 text-xs font-semibold text-neutral-600 rounded-full hover:text-black hover:bg-neutral-100 transition-colors"
            >
              Benchmarks
            </a>
          </nav>

          {/* Desktop Call to Action */}
          <div className="hidden lg:flex items-center gap-3">
            <Link
              href="/dashboard"
              className="text-xs font-semibold text-neutral-600 hover:text-black px-4 py-2 rounded-full hover:bg-neutral-100 transition-colors"
            >
              Sign In
            </Link>
            <Link href="/dashboard">
              <Button className="bg-[#141414] hover:bg-neutral-800 text-white shadow-xs text-xs font-semibold h-10 px-5 rounded-full gap-2">
                <span>Get Started</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>

          {/* Mobile Menu Trigger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-xl text-neutral-700 hover:bg-neutral-100 focus:outline-none"
            aria-label="Toggle Navigation Menu"
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6 text-[#141414]" />}
          </button>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden px-6 pt-2 pb-6 bg-white border-b border-[#E4E4E7] space-y-2 animate-fadeIn">
            <a
              href="#framework"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-lg text-sm font-medium text-neutral-700 hover:bg-neutral-50"
            >
              RADIX Framework
            </a>
            <a
              href="#how-it-works"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-lg text-sm font-medium text-neutral-700 hover:bg-neutral-50"
            >
              How It Works
            </a>
            <a
              href="#capabilities"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-lg text-sm font-medium text-neutral-700 hover:bg-neutral-50"
            >
              Core Capabilities
            </a>
            <a
              href="#benchmarks"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-lg text-sm font-medium text-neutral-700 hover:bg-neutral-50"
            >
              Benchmarks
            </a>
            <div className="pt-2">
              <Link href="/dashboard" onClick={() => setMobileMenuOpen(false)}>
                <Button className="w-full bg-[#141414] hover:bg-neutral-800 text-white font-semibold rounded-full">
                  Get Started
                </Button>
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* ── HERO SECTION (ChronoTask-inspired Layout & Spacing) ─────────────── */}
      <section className="relative overflow-hidden pt-16 pb-24 lg:pt-24 lg:pb-36 px-6">
        <div className="max-w-6xl mx-auto text-center space-y-8">
          {/* Eyebrow Pill */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border border-[#E4E4E7] shadow-xs">
            <span className="w-2 h-2 rounded-full bg-[#141414] animate-pulse" />
            <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-700">
              RADIX 12-Axis Framework • Enterprise Benchmarks
            </span>
          </div>

          {/* Exact Requested Headline */}
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight text-[#141414] leading-[1.08] max-w-4xl mx-auto">
            Know Your Readiness. <br />
            <span className="text-neutral-400">Find Your Best Fit.</span>
          </h1>

          {/* Exact Requested Supporting Copy */}
          <p className="text-base sm:text-lg text-neutral-600 max-w-2xl mx-auto leading-relaxed font-normal">
            An AI-powered career intelligence platform that helps you measure your skills, identify gaps, discover your best-fit companies, and prepare strategically for your next opportunity.
          </p>

          {/* CTAs: Primary & Secondary */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
            <Link href="/dashboard" className="w-full sm:w-auto">
              <Button size="lg" className="w-full sm:w-auto bg-[#141414] hover:bg-neutral-800 text-white font-bold shadow-md h-13 px-8 text-sm rounded-full gap-2.5">
                <span>Get Started</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <a href="#capabilities" className="w-full sm:w-auto">
              <Button size="lg" variant="outline" className="w-full sm:w-auto border-[#E4E4E7] bg-white text-[#141414] font-semibold rounded-full h-13 px-7 text-sm hover:bg-neutral-100 shadow-xs">
                Explore the Platform
              </Button>
            </a>
          </div>

          {/* Feature Trust Pills */}
          <div className="pt-2 flex flex-wrap items-center justify-center gap-y-2 gap-x-6 text-xs text-neutral-500 font-medium">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#141414]" /> 12 Canonical Disciplines
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#141414]" /> Two-Pass Vector Semantic Matching
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#141414]" /> Enterprise Bar Calibration
            </span>
          </div>

          {/* ── HERO LAYERED PRODUCT VISUAL (ChronoTask-style Floating Composition) ── */}
          <div className="relative pt-12 max-w-5xl mx-auto">
            {/* Ambient diffuse drop glow */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[85%] h-[70%] bg-neutral-200/40 rounded-full blur-3xl pointer-events-none -z-10" />

            {/* Central Elevated Application Preview Window */}
            <div className="relative rounded-[32px] border border-[#E4E4E7] bg-white shadow-2xl overflow-hidden p-6 sm:p-8 text-left transition-all">
              {/* Window Header */}
              <div className="flex items-center justify-between border-b border-[#E4E4E7] pb-5 mb-6">
                <div className="flex items-center gap-3">
                  <div className="flex gap-1.5">
                    <div className="w-3 h-3 rounded-full bg-neutral-300" />
                    <div className="w-3 h-3 rounded-full bg-neutral-300" />
                    <div className="w-3 h-3 rounded-full bg-neutral-300" />
                  </div>
                  <div className="h-4 w-px bg-neutral-200 mx-1" />
                  <span className="text-xs font-semibold text-neutral-600">
                    APEX Candidate Command Center • Active Profile v2
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-neutral-100 text-[#141414] border border-neutral-200 text-xs font-semibold">
                    <span className="w-2 h-2 rounded-full bg-[#141414]" />
                    Calibrated
                  </span>
                </div>
              </div>

              {/* Main Inside Grid: Metrics & Rankings */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Left 7 cols: Candidate Overview & Rankings */}
                <div className="lg:col-span-7 space-y-6">
                  {/* High Level Readiness Bar */}
                  <div className="p-5 rounded-2xl bg-neutral-50 border border-[#E4E4E7] space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-xl bg-white border border-[#E4E4E7] flex items-center justify-center text-[#141414]">
                          <ShieldCheck className="h-5 w-5" />
                        </div>
                        <div>
                          <span className="text-[10px] uppercase font-semibold text-neutral-400 tracking-wider block">
                            Target Benchmark
                          </span>
                          <span className="text-sm font-bold text-[#141414]">
                            Google Cloud SWE III (Infrastructure Track)
                          </span>
                        </div>
                      </div>
                      <span className="text-sm font-black text-[#141414] bg-white px-3 py-1 rounded-full border border-[#E4E4E7] shadow-xs">
                        84.5% Ready
                      </span>
                    </div>

                    <div className="space-y-1.5 pt-1">
                      <div className="flex justify-between text-xs text-neutral-500">
                        <span>12-Axis Benchmark Convergence</span>
                        <span className="font-semibold text-neutral-800">86% Skills • 81% Culture</span>
                      </div>
                      <div className="w-full bg-neutral-200 h-2 rounded-full overflow-hidden">
                        <div className="bg-[#141414] h-full rounded-full w-[84.5%]" />
                      </div>
                    </div>
                  </div>

                  {/* Best-Fit Organizational Rankings Preview */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#141414] tracking-tight">
                        Best-Fit Enterprise Alignment
                      </span>
                      <span className="text-[11px] text-neutral-400">
                        Ranked by weighted composite score
                      </span>
                    </div>

                    <div className="rounded-2xl border border-[#E4E4E7] overflow-hidden bg-white text-xs divide-y divide-[#E4E4E7]">
                      <div className="p-3.5 flex items-center justify-between hover:bg-neutral-50 transition-colors">
                        <div className="flex items-center gap-3">
                          <span className="w-6 h-6 rounded-lg bg-neutral-100 flex items-center justify-center font-bold text-xs text-[#141414]">
                            1
                          </span>
                          <div>
                            <span className="font-bold text-[#141414] block">Google</span>
                            <span className="text-[10.5px] text-neutral-500">Cloud Infra L5</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="text-right hidden sm:block">
                            <span className="font-bold text-[#141414] block">84.5%</span>
                            <span className="text-[10px] text-neutral-400">+4.5 pts bar</span>
                          </div>
                          <span className="px-2.5 py-1 rounded-full bg-neutral-100 border border-neutral-200 font-semibold text-[#141414]">
                            Strong Fit
                          </span>
                        </div>
                      </div>

                      <div className="p-3.5 flex items-center justify-between hover:bg-neutral-50 transition-colors">
                        <div className="flex items-center gap-3">
                          <span className="w-6 h-6 rounded-lg bg-neutral-100 flex items-center justify-center font-bold text-xs text-[#141414]">
                            2
                          </span>
                          <div>
                            <span className="font-bold text-[#141414] block">Microsoft</span>
                            <span className="text-[10.5px] text-neutral-500">Azure Core SWE II</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="text-right hidden sm:block">
                            <span className="font-bold text-[#141414] block">82.0%</span>
                            <span className="text-[10px] text-neutral-400">+2.0 pts bar</span>
                          </div>
                          <span className="px-2.5 py-1 rounded-full bg-neutral-100 border border-neutral-200 font-semibold text-[#141414]">
                            Strong Fit
                          </span>
                        </div>
                      </div>

                      <div className="p-3.5 flex items-center justify-between hover:bg-neutral-50 transition-colors">
                        <div className="flex items-center gap-3">
                          <span className="w-6 h-6 rounded-lg bg-neutral-100 flex items-center justify-center font-bold text-xs text-[#141414]">
                            3
                          </span>
                          <div>
                            <span className="font-bold text-[#141414] block">Amazon</span>
                            <span className="text-[10.5px] text-neutral-500">AWS SDE II</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="text-right hidden sm:block">
                            <span className="font-bold text-[#141414] block">80.5%</span>
                            <span className="text-[10px] text-neutral-400">+0.5 pts bar</span>
                          </div>
                          <span className="px-2.5 py-1 rounded-full bg-neutral-100 border border-neutral-200 font-semibold text-[#141414]">
                            Aligned
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right 5 cols: 12-Axis Competencies Breakdown */}
                <div className="lg:col-span-5 space-y-4">
                  <div className="p-5 rounded-2xl bg-neutral-50 border border-[#E4E4E7] space-y-3">
                    <span className="text-[10px] uppercase font-semibold text-neutral-400 tracking-wider block">
                      Calibrated Competencies (Sample Profile)
                    </span>
                    <div className="space-y-2">
                      {[
                        { label: "Backend Architecture", score: 9 },
                        { label: "System Design", score: 8 },
                        { label: "Algorithms & DS", score: 9 },
                        { label: "Cloud & DevOps", score: 8 },
                        { label: "Database Systems", score: 7 },
                      ].map((item, idx) => (
                        <div key={idx} className="space-y-1">
                          <div className="flex justify-between text-xs">
                            <span className="font-medium text-[#141414]">{item.label}</span>
                            <span className="font-bold text-[#141414]">L{item.score} / 10</span>
                          </div>
                          <div className="w-full bg-neutral-200 h-1.5 rounded-full overflow-hidden">
                            <div
                              className="bg-[#141414] h-full rounded-full"
                              style={{ width: `${item.score * 10}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Curated Gap Notice */}
                  <div className="p-4 rounded-2xl bg-white border border-[#E4E4E7] space-y-2 shadow-xs">
                    <div className="flex items-center gap-2">
                      <Target className="h-4 w-4 text-neutral-600" />
                      <span className="text-xs font-bold text-[#141414]">
                        Remediation Focus Identified
                      </span>
                    </div>
                    <p className="text-[11px] text-neutral-500 leading-relaxed">
                      Testing & QA deficit (-2.0 pts) mapped to contract testing and fuzzing curricula.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* ── SATELLITE FLOATING CARD 1: Top-Left Profile Ring ── */}
            <div className="hidden sm:flex absolute -top-4 -left-6 z-20 p-4 rounded-2xl bg-white border border-[#E4E4E7] shadow-xl items-center gap-3.5 backdrop-blur-md animate-fadeIn">
              <div className="relative w-12 h-12 flex items-center justify-center shrink-0">
                <svg className="w-12 h-12 -rotate-90" viewBox="0 0 36 36">
                  <path
                    className="text-neutral-100"
                    strokeWidth="3.5"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                  <path
                    className="text-[#141414]"
                    strokeDasharray="88, 100"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                </svg>
                <span className="absolute text-[11px] font-black text-[#141414]">88%</span>
              </div>
              <div className="text-left">
                <span className="text-[9.5px] uppercase font-bold tracking-wider text-neutral-400 block">
                  Profile Status
                </span>
                <span className="text-xs font-bold text-[#141414] block">
                  Alex Morgan • L5
                </span>
                <span className="text-[10px] text-neutral-500 font-medium">
                  Verified Technical Calibration
                </span>
              </div>
            </div>

            {/* ── SATELLITE FLOATING CARD 2: Bottom-Right AI Advisor ── */}
            <div className="hidden sm:flex absolute -bottom-5 -right-6 z-20 p-4 rounded-2xl bg-[#0E0E11] text-white border border-[#27272A] shadow-2xl items-center gap-3.5 max-w-sm text-left animate-fadeIn">
              <div className="w-9 h-9 rounded-xl bg-white text-black flex items-center justify-center shrink-0 font-black">
                <Bot className="h-5 w-5 text-black" />
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold tracking-wider text-neutral-400 block">
                  AI Career Advisor
                </span>
                <p className="text-xs text-neutral-200 leading-snug font-medium">
                  “Your Kubernetes & Distributed Systems profile exceeds the L5 bar for Google Cloud.”
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── PRODUCT CREDIBILITY: 12-CATEGORY RADIX FRAMEWORK ─────────────── */}
      <section id="framework" className="py-24 px-6 max-w-7xl mx-auto w-full border-t border-[#E4E4E7]">
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
          <Badge variant="outline" className="text-xs uppercase tracking-wider py-1 px-3 rounded-full border-[#E4E4E7] text-[#141414] bg-neutral-100 font-semibold">
            Product Credibility
          </Badge>
          <h2 className="text-3xl sm:text-4xl font-black text-[#141414] tracking-tight">
            The 12-Category RADIX Framework
          </h2>
          <p className="text-neutral-600 text-sm sm:text-base leading-relaxed">
            Traditional keyword search misses true technical mastery. APEX measures candidate depth across 12 canonical engineering disciplines calibrated against real enterprise expectations.
          </p>
        </div>

        {/* 12 Disciplines Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {radixDisciplines.map((item) => {
            const Icon = item.icon;
            return (
              <SpotlightCard
                key={item.id}
                className="bg-white border-[#E4E4E7] shadow-xs p-5 rounded-2xl space-y-3 transition-all hover:border-neutral-400"
              >
                <div className="w-10 h-10 rounded-xl bg-neutral-100 border border-neutral-200/80 flex items-center justify-center text-[#141414]">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#141414] tracking-tight">
                    {item.name}
                  </h3>
                  <p className="text-xs text-neutral-500 mt-1 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </SpotlightCard>
            );
          })}
        </div>
      </section>

      {/* ── HOW IT WORKS: 4-STAGE PIPELINE (ChronoTask Modern SaaS Flow) ── */}
      <section id="how-it-works" className="py-24 px-6 bg-white border-y border-[#E4E4E7]">
        <div className="max-w-7xl mx-auto space-y-16">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-neutral-400">
              Methodology & Workflow
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-[#141414] tracking-tight">
              From Ingestion to Strategic Readiness
            </h2>
            <p className="text-neutral-600 text-sm leading-relaxed">
              A transparent, verifiable 4-stage pipeline that eliminates subjective hiring guesswork.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[
              {
                step: "01",
                title: "Resume & Job Ingestion",
                desc: "Upload technical resumes and job postings. PyMuPDF and LangChain extract structured experience, contact records, and canonical skill tags.",
                pill: "PyMuPDF + LangChain",
              },
              {
                step: "02",
                title: "12-Axis RADIX Calibration",
                desc: "Assess technical depth and culture preferences across 12 disciplines to generate a versioned candidate profile specification.",
                pill: "Versioned Specs",
              },
              {
                step: "03",
                title: "Enterprise Bar Simulation",
                desc: "Simulate candidate readiness against actual engineering bars at Google, Microsoft, Meta, Amazon, and Oracle with 12-axis radar visualization.",
                pill: "12-Axis Radar",
              },
              {
                step: "04",
                title: "Gap Remediation & AI Guidance",
                desc: "Identify point deficits, access hand-curated study roadmaps, and consult the RAG-grounded AI Career Advisor for interview strategy.",
                pill: "Personalized Roadmap",
              },
            ].map((s) => (
              <SpotlightCard
                key={s.step}
                className="bg-white p-7 rounded-3xl border border-[#E4E4E7] shadow-xs space-y-4 relative flex flex-col justify-between"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-2xl font-black text-neutral-300 font-mono">
                      {s.step}
                    </span>
                    <span className="text-[10px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-neutral-100 text-[#141414] border border-neutral-200">
                      {s.pill}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-[#141414] tracking-tight">
                    {s.title}
                  </h3>
                  <p className="text-xs text-neutral-500 leading-relaxed">
                    {s.desc}
                  </p>
                </div>
                <div className="pt-2 flex items-center gap-1 text-[11px] font-semibold text-neutral-400">
                  <span>Stage {s.step} Verified</span>
                </div>
              </SpotlightCard>
            ))}
          </div>
        </div>
      </section>

      {/* ── CORE CAPABILITIES SHOWCASE ─────────────────────────────────────── */}
      <section id="capabilities" className="py-24 px-6 max-w-7xl mx-auto w-full">
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
          <Badge variant="outline" className="text-xs uppercase tracking-wider py-1 px-3 rounded-full border-[#E4E4E7] text-[#141414] bg-neutral-100 font-semibold">
            Product Capabilities
          </Badge>
          <h2 className="text-3xl sm:text-4xl font-black text-[#141414] tracking-tight">
            Four Intelligent Engines. One Unified Platform.
          </h2>
          <p className="text-neutral-600 text-sm sm:text-base leading-relaxed">
            Explore the authentic capabilities built directly into the APEX platform.
          </p>

          {/* Engine Selector Tabs */}
          <div className="pt-4 flex flex-wrap items-center justify-center gap-2">
            {[
              { id: "talent-check", label: "Talent Check Engine" },
              { id: "skill-match", label: "Two-Pass Skill Matcher" },
              { id: "rankings", label: "Best-Fit Company Rankings" },
              { id: "advisor", label: "AI Career Advisor" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveEngineTab(tab.id as any)}
                className={`px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                  activeEngineTab === tab.id
                    ? "bg-[#141414] text-white shadow-xs"
                    : "bg-white border border-[#E4E4E7] text-neutral-600 hover:text-black hover:border-black"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Dynamic Engine Presentation */}
        <div className="mt-8">
          {activeEngineTab === "talent-check" && (
            <SpotlightCard className="p-8 sm:p-10 rounded-[32px] bg-white border border-[#E4E4E7] shadow-sm animate-fadeIn">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center w-full">
                <div className="lg:col-span-6 space-y-5">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-neutral-100 border border-neutral-200 text-xs font-semibold text-[#141414]">
                    <ShieldCheck className="h-4 w-4" />
                    <span>12-Discipline Competency Radar</span>
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-black text-[#141414] tracking-tight">
                    Talent Check Engine
                  </h3>
                  <p className="text-sm text-neutral-600 leading-relaxed">
                    Directly evaluates how a candidate’s profile compares against target engineering bars (e.g. Google L5, Microsoft SWE II). Identifies exact point deficits and pairs every deficit with curated study topics.
                  </p>
                  <div className="space-y-2 text-xs">
                    <div className="flex items-center gap-2 text-neutral-700">
                      <CheckCircle2 className="h-4 w-4 text-[#141414]" />
                      <span>Multi-axis radar comparing Candidate Rating against Enterprise Bar</span>
                    </div>
                    <div className="flex items-center gap-2 text-neutral-700">
                      <CheckCircle2 className="h-4 w-4 text-[#141414]" />
                      <span>Granular gap breakdown with deficit point calculation (-X pts)</span>
                    </div>
                    <div className="flex items-center gap-2 text-neutral-700">
                      <CheckCircle2 className="h-4 w-4 text-[#141414]" />
                      <span>Curated study curricula mapped to industry production patterns</span>
                    </div>
                  </div>
                  <div className="pt-2">
                    <Link href="/talent-check">
                      <Button className="bg-[#141414] hover:bg-neutral-800 text-white rounded-full font-semibold px-6 gap-2">
                        <span>Launch Talent Check</span>
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                    </Link>
                  </div>
                </div>

                <div className="lg:col-span-6 p-6 rounded-2xl bg-neutral-50 border border-[#E4E4E7] space-y-4">
                  <div className="flex items-center justify-between border-b border-[#E4E4E7] pb-3">
                    <span className="font-bold text-xs text-[#141414]">Benchmark: Google Cloud L5</span>
                    <span className="text-xs font-bold text-[#141414] bg-white px-2.5 py-0.5 rounded-full border border-neutral-200">
                      84.5% Overall
                    </span>
                  </div>
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between py-1 border-b border-neutral-200/60">
                      <span className="text-neutral-600">Backend Architecture</span>
                      <span className="font-bold text-[#141414]">Candidate 9/10 • Bar 8/10 (+1.0)</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-neutral-200/60">
                      <span className="text-neutral-600">System Design</span>
                      <span className="font-bold text-[#141414]">Candidate 8/10 • Bar 8/10 (Matched)</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-neutral-200/60">
                      <span className="text-neutral-600">Testing & QA</span>
                      <span className="font-bold text-neutral-800">Candidate 6/10 • Bar 8/10 (-2.0 pts)</span>
                    </div>
                  </div>
                  <div className="p-3 bg-white rounded-xl border border-[#E4E4E7] text-[11px] text-neutral-500">
                    <span className="font-bold text-[#141414] block">Remediation Roadmap:</span>
                    <span>Fuzz testing, contract verification, chaos engineering in distributed clusters.</span>
                  </div>
                </div>
              </div>
            </SpotlightCard>
          )}

          {activeEngineTab === "skill-match" && (
            <SpotlightCard className="p-8 sm:p-10 rounded-[32px] bg-white border border-[#E4E4E7] shadow-sm animate-fadeIn">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center w-full">
                <div className="lg:col-span-6 space-y-5">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-neutral-100 border border-neutral-200 text-xs font-semibold text-[#141414]">
                    <Sparkles className="h-4 w-4" />
                    <span>Two-Pass Semantic Vector Matcher</span>
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-black text-[#141414] tracking-tight">
                    Two-Pass Skill Matching
                  </h3>
                  <p className="text-sm text-neutral-600 leading-relaxed">
                    Pass 1 executes exact canonical matching. Pass 2 leverages dense Sentence-Transformers vector embeddings to detect semantic concept overlap that typical ATS keyword filters miss.
                  </p>
                  <div className="space-y-2 text-xs">
                    <div className="flex items-center gap-2 text-neutral-700">
                      <CheckCircle2 className="h-4 w-4 text-[#141414]" />
                      <span>Dense Sentence-Transformers vector embeddings for conceptual alignment</span>
                    </div>
                    <div className="flex items-center gap-2 text-neutral-700">
                      <CheckCircle2 className="h-4 w-4 text-[#141414]" />
                      <span>Exact canonical taxonomy resolution across 12 categories</span>
                    </div>
                    <div className="flex items-center gap-2 text-neutral-700">
                      <CheckCircle2 className="h-4 w-4 text-[#141414]" />
                      <span>Verified overlap list paired with deficit competencies</span>
                    </div>
                  </div>
                  <div className="pt-2">
                    <Link href="/skill-match">
                      <Button className="bg-[#141414] hover:bg-neutral-800 text-white rounded-full font-semibold px-6 gap-2">
                        <span>Launch Skill Match</span>
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                    </Link>
                  </div>
                </div>

                <div className="lg:col-span-6 p-6 rounded-2xl bg-neutral-50 border border-[#E4E4E7] space-y-4">
                  <div className="flex items-center justify-between border-b border-[#E4E4E7] pb-3">
                    <span className="font-bold text-xs text-[#141414]">Match Against Google SWE III</span>
                    <span className="text-xs font-bold text-[#141414] bg-white px-2.5 py-0.5 rounded-full border border-neutral-200">
                      88% Two-Pass Index
                    </span>
                  </div>
                  <div className="space-y-2">
                    <span className="text-[10px] uppercase font-semibold text-neutral-400 tracking-wider block">
                      Verified Overlapping Skills
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {["TypeScript", "React", "Python", "PostgreSQL", "Docker", "Kubernetes"].map((s, idx) => (
                        <span key={idx} className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white border border-[#E4E4E7] text-xs font-medium text-[#141414]">
                          <CheckCircle2 className="h-3 w-3 text-neutral-600" />
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="p-3 bg-white rounded-xl border border-[#E4E4E7] text-[11px] text-neutral-500">
                    <span className="font-bold text-[#141414] block">Semantic Vector Discovery:</span>
                    <span>Captured &apos;Distributed Systems Concurrency&apos; equivalence to &apos;High Throughput Microservices&apos;.</span>
                  </div>
                </div>
              </div>
            </SpotlightCard>
          )}

          {activeEngineTab === "rankings" && (
            <SpotlightCard className="p-8 sm:p-10 rounded-[32px] bg-white border border-[#E4E4E7] shadow-sm animate-fadeIn">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center w-full">
                <div className="lg:col-span-6 space-y-5">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-neutral-100 border border-neutral-200 text-xs font-semibold text-[#141414]">
                    <Building2 className="h-4 w-4" />
                    <span>Weighted Composite Alignment</span>
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-black text-[#141414] tracking-tight">
                    Best-Fit Company Rankings
                  </h3>
                  <p className="text-sm text-neutral-600 leading-relaxed">
                    Compares your candidate profile against enterprise engineering cultures and role bars to rank which companies align best with your technical depth and workplace preferences.
                  </p>
                  <div className="space-y-2 text-xs">
                    <div className="flex items-center gap-2 text-neutral-700">
                      <CheckCircle2 className="h-4 w-4 text-[#141414]" />
                      <span>Cosine similarity for workplace culture matching (autonomy, remote, pace)</span>
                    </div>
                    <div className="flex items-center gap-2 text-neutral-700">
                      <CheckCircle2 className="h-4 w-4 text-[#141414]" />
                      <span>Delta calculation against engineering hiring bars</span>
                    </div>
                    <div className="flex items-center gap-2 text-neutral-700">
                      <CheckCircle2 className="h-4 w-4 text-[#141414]" />
                      <span>Ranked enterprise list updated with every profile version change</span>
                    </div>
                  </div>
                  <div className="pt-2">
                    <Link href="/dashboard">
                      <Button className="bg-[#141414] hover:bg-neutral-800 text-white rounded-full font-semibold px-6 gap-2">
                        <span>View Company Rankings</span>
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                    </Link>
                  </div>
                </div>

                <div className="lg:col-span-6 p-6 rounded-2xl bg-neutral-50 border border-[#E4E4E7] space-y-3">
                  <span className="font-bold text-xs text-[#141414] block">
                    Top Best-Fit Companies (Ranked)
                  </span>
                  <div className="space-y-2">
                    {[
                      { rank: 1, name: "Google", role: "Cloud Infrastructure", score: 84.5, delta: "+4.5" },
                      { rank: 2, name: "Microsoft", role: "Azure Core", score: 82.0, delta: "+2.0" },
                      { rank: 3, name: "Amazon", role: "AWS Cloud Services", score: 80.5, delta: "+0.5" },
                      { rank: 4, name: "Oracle", role: "Cloud Infrastructure", score: 79.0, delta: "-1.0" },
                    ].map((c) => (
                      <div key={c.rank} className="p-3 bg-white rounded-xl border border-[#E4E4E7] flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2.5">
                          <span className="w-6 h-6 rounded-lg bg-neutral-100 text-[#141414] font-bold flex items-center justify-center">
                            {c.rank}
                          </span>
                          <div>
                            <span className="font-bold text-[#141414] block">{c.name}</span>
                            <span className="text-[10px] text-neutral-500">{c.role}</span>
                          </div>
                        </div>
                        <div className="text-right">
                          <span className="font-bold text-[#141414] block">{c.score}% Match</span>
                          <span className="text-[10px] text-neutral-400">{c.delta} pts bar</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </SpotlightCard>
          )}

          {activeEngineTab === "advisor" && (
            <SpotlightCard className="p-8 sm:p-10 rounded-[32px] bg-white border border-[#E4E4E7] shadow-sm animate-fadeIn">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center w-full">
                <div className="lg:col-span-6 space-y-5">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-neutral-100 border border-neutral-200 text-xs font-semibold text-[#141414]">
                    <Bot className="h-4 w-4" />
                    <span>RAG-Grounded Interactive LLM</span>
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-black text-[#141414] tracking-tight">
                    AI Career Intelligence Advisor
                  </h3>
                  <p className="text-sm text-neutral-600 leading-relaxed">
                    Interactive career advisor grounded directly in your candidate metrics, target enterprise bars, and remediation plans. Ask questions about closing gaps, interview prep, or culture tradeoffs.
                  </p>
                  <div className="space-y-2 text-xs">
                    <div className="flex items-center gap-2 text-neutral-700">
                      <CheckCircle2 className="h-4 w-4 text-[#141414]" />
                      <span>Grounded in your real profile metrics rather than generic career advice</span>
                    </div>
                    <div className="flex items-center gap-2 text-neutral-700">
                      <CheckCircle2 className="h-4 w-4 text-[#141414]" />
                      <span>Actionable interview strategies tailored to specific hiring expectations</span>
                    </div>
                    <div className="flex items-center gap-2 text-neutral-700">
                      <CheckCircle2 className="h-4 w-4 text-[#141414]" />
                      <span>Curated study recommendations for rapid gap remediation</span>
                    </div>
                  </div>
                  <div className="pt-2">
                    <Link href="/chat">
                      <Button className="bg-[#141414] hover:bg-neutral-800 text-white rounded-full font-semibold px-6 gap-2">
                        <span>Chat with Advisor</span>
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                    </Link>
                  </div>
                </div>

                <div className="lg:col-span-6 p-6 rounded-2xl bg-neutral-50 border border-[#E4E4E7] space-y-3">
                  <div className="space-y-2.5">
                    <div className="p-3.5 rounded-xl bg-white border border-[#E4E4E7] text-xs text-[#141414]">
                      <span className="font-bold text-[10px] text-neutral-400 uppercase tracking-wider block mb-1">You asked:</span>
                      “How can I close my System Design gap for Google L5?”
                    </div>
                    <div className="p-3.5 rounded-xl bg-[#0E0E11] text-white border border-[#27272A] text-xs space-y-1.5">
                      <span className="font-bold text-[10px] text-neutral-400 uppercase tracking-wider block mb-1">APEX Advisor:</span>
                      <p className="text-neutral-200 leading-relaxed">
                        “Your profile is at L8 for Backend and L8 for Kubernetes. To reach L9 for Google L5, focus on global data consistency patterns, Paxos/Raft consensus, and failure modes under network partition.”
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </SpotlightCard>
          )}
        </div>
      </section>

      {/* ── INTERACTIVE BENCHMARK SIMULATOR ───────────────────────────────── */}
      <section id="benchmarks" className="py-24 px-6 max-w-7xl mx-auto w-full border-t border-[#E4E4E7]">
        <div className="bg-white rounded-[32px] border border-[#E4E4E7] p-8 sm:p-12 shadow-sm space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400 block mb-1">
                Enterprise Benchmark Simulator
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-[#141414] tracking-tight">
                Inspect Real-Time Readiness Across Tech Giants
              </h2>
              <p className="text-neutral-500 text-xs sm:text-sm mt-1 max-w-xl">
                Explore how the platform compares a candidate profile against distinct organizational bars.
              </p>
            </div>

            {/* Benchmark Tab Selector */}
            <div className="inline-flex p-1 rounded-full bg-neutral-100 border border-[#E4E4E7] shrink-0 self-start md:self-auto">
              {(["google", "microsoft", "amazon"] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveBenchmarkTab(tab)}
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer capitalize ${
                    activeBenchmarkTab === tab
                      ? "bg-[#141414] text-white shadow-xs"
                      : "text-neutral-600 hover:text-black"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          {/* Active Benchmark Highlight Card */}
          <div className="p-6 sm:p-8 rounded-2xl bg-neutral-50 border border-[#E4E4E7] grid grid-cols-1 md:grid-cols-3 gap-6 animate-fadeIn">
            {/* Score Overview */}
            <div className="space-y-2 md:border-r md:border-[#E4E4E7] md:pr-6">
              <span className="text-[10px] font-semibold text-neutral-400 uppercase tracking-wider">
                {currentBenchmark.company} • Composite Fit
              </span>
              <h3 className="text-4xl font-black text-[#141414] tracking-tight">
                {currentBenchmark.overallScore}%
              </h3>
              <p className="text-xs text-neutral-600">
                Target Role: <span className="font-semibold text-black">{currentBenchmark.role}</span>
              </p>
              <div className="pt-2 flex gap-2 text-xs">
                <span className="px-2.5 py-0.5 rounded-full bg-neutral-100 text-[#141414] font-semibold border border-neutral-200">
                  Skills: {currentBenchmark.skillScore}%
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-neutral-100 text-[#141414] font-semibold border border-neutral-200">
                  Culture: {currentBenchmark.cultureScore}%
                </span>
              </div>
            </div>

            {/* Strengths */}
            <div className="space-y-2 md:border-r md:border-[#E4E4E7] md:pr-6">
              <span className="text-[10px] font-semibold text-[#141414] uppercase tracking-wider flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-neutral-600" /> Primary Strength Overlaps
              </span>
              <div className="space-y-1.5 pt-1">
                {currentBenchmark.strengths.map((s, idx) => (
                  <div key={idx} className="text-xs font-semibold text-[#141414] flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-neutral-400" />
                    <span>{s}</span>
                  </div>
                ))}
              </div>
              <p className="text-[11px] text-neutral-400 pt-2 italic">
                Culture signal: &ldquo;{currentBenchmark.cultureHint}&rdquo;
              </p>
            </div>

            {/* Gaps & Study topics */}
            <div className="space-y-2 flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-semibold text-neutral-500 uppercase tracking-wider flex items-center gap-1.5">
                  <Target className="h-3.5 w-3.5 text-neutral-400" /> Focus Gaps to Close
                </span>
                <div className="space-y-1.5 pt-1">
                  {currentBenchmark.gaps.map((g, idx) => (
                    <div key={idx} className="text-xs font-semibold text-neutral-700 flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-neutral-400" />
                      <span>{g}</span>
                    </div>
                  ))}
                </div>
              </div>

              <Link href="/talent-check" className="pt-4">
                <Button size="sm" className="w-full bg-[#141414] hover:bg-neutral-800 text-white font-semibold text-xs rounded-full shadow-xs">
                  Run Full 12-Axis Talent Check
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── FINAL CALL TO ACTION (ChronoTask High-Contrast Obsidian Container) ── */}
      <section className="py-24 px-6">
        <div className="max-w-5xl mx-auto rounded-[32px] bg-[#0E0E11] text-white p-12 sm:p-16 text-center space-y-6 relative overflow-hidden border border-[#27272A] shadow-2xl">
          <div className="relative z-10 space-y-4 max-w-2xl mx-auto">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/10 text-white/90 border border-white/20 text-xs font-semibold backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5 text-neutral-300" />
              Empowering Technical Professionals
            </span>
            <h2 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
              Ready to Benchmark Your Engineering Potential?
            </h2>
            <p className="text-neutral-400 text-sm sm:text-base leading-relaxed">
              Create your profile specification, measure your readiness against tech giants, uncover concrete skill deficits, and receive tailored AI guidance.
            </p>
          </div>

          <div className="relative z-10 flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Link href="/dashboard" className="w-full sm:w-auto">
              <Button size="lg" className="w-full sm:w-auto bg-white hover:bg-neutral-200 text-black font-bold shadow-xs h-13 px-8 text-sm rounded-full gap-2 cursor-pointer">
                <span>Get Started with APEX</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/talent-check" className="w-full sm:w-auto">
              <Button size="lg" variant="outline" className="w-full sm:w-auto border-neutral-700 text-white hover:bg-white/10 font-semibold h-13 px-7 text-sm rounded-full cursor-pointer">
                Explore Talent Check
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* ── FOOTER ──────────────────────────────────────────────────────── */}
      <footer className="mt-auto border-t border-[#E4E4E7] bg-white py-14 px-6">
        <div className="max-w-7xl mx-auto space-y-10">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-8 border-b border-[#E4E4E7]">
            {/* Logo and Tagline */}
            <div className="flex items-center gap-3.5">
              <div className="h-10 w-10 rounded-xl bg-white border border-[#E4E4E7] shadow-xs flex items-center justify-center p-1">
                <img
                  src="/apex-logo.png"
                  alt="APEX Logo"
                  className="h-full w-full object-contain"
                />
              </div>
              <div>
                <span className="font-black text-lg tracking-tight text-[#141414] block leading-tight">
                  APEX Intelligence Platform
                </span>
                <span className="text-xs text-neutral-400">
                  Adaptive Profile & Experience eXaminer
                </span>
              </div>
            </div>

            {/* Quick Action */}
            <div className="flex items-center gap-3">
              <Link href="/dashboard">
                <Button size="sm" className="bg-[#141414] hover:bg-neutral-800 text-white rounded-full px-5 text-xs font-semibold">
                  Launch Candidate Command Center
                </Button>
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-8 text-xs text-neutral-500">
            <div className="space-y-3">
              <span className="font-bold text-[#141414] uppercase tracking-wider block">Platform</span>
              <ul className="space-y-2">
                <li><Link href="/dashboard" className="hover:text-black transition-colors">Command Center</Link></li>
                <li><Link href="/profile" className="hover:text-black transition-colors">Profile Builder</Link></li>
                <li><Link href="/talent-check" className="hover:text-black transition-colors">Talent Check Engine</Link></li>
                <li><Link href="/skill-match" className="hover:text-black transition-colors">Two-Pass Skill Match</Link></li>
              </ul>
            </div>

            <div className="space-y-3">
              <span className="font-bold text-[#141414] uppercase tracking-wider block">Intelligence</span>
              <ul className="space-y-2">
                <li><Link href="/jd-analytics" className="hover:text-black transition-colors">Job Description Parser</Link></li>
                <li><Link href="/resume-parser" className="hover:text-black transition-colors">Resume Intelligence</Link></li>
                <li><Link href="/chat" className="hover:text-black transition-colors">AI Career Advisor</Link></li>
                <li><a href="#framework" className="hover:text-black transition-colors">RADIX 12 Framework</a></li>
              </ul>
            </div>

            <div className="space-y-3">
              <span className="font-bold text-[#141414] uppercase tracking-wider block">Benchmarks</span>
              <ul className="space-y-2">
                <li><span className="text-neutral-400">Google L5 Bar</span></li>
                <li><span className="text-neutral-400">Microsoft Azure SWE II</span></li>
                <li><span className="text-neutral-400">Amazon AWS SDE II</span></li>
                <li><span className="text-neutral-400">Oracle OCI Associate</span></li>
              </ul>
            </div>

            <div className="space-y-3">
              <span className="font-bold text-[#141414] uppercase tracking-wider block">Architecture</span>
              <p className="text-neutral-400 leading-relaxed text-[11px]">
                Built on Next.js 14, FastAPI, Sentence-Transformers vector embeddings, and LLM-grounded career intelligence.
              </p>
            </div>
          </div>

          <div className="pt-6 border-t border-[#E4E4E7] flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-neutral-400">
            <p>© 2026 APEX Intelligence Platform. All rights reserved.</p>
            <p>Strict Monochrome Design System • Mobbin DESIGN.md Calibrated</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
