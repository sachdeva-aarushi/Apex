"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Zap,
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
  Layers,
  ChevronRight,
  ExternalLink,
  Sliders,
  Compass,
  FileCheck2,
  Check,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

export default function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeBenchmarkTab, setActiveBenchmarkTab] = useState<"google" | "microsoft" | "amazon">("google");

  const benchmarkPreviews = {
    google: {
      company: "Google",
      role: "Senior Software Engineer (L5 Infra)",
      overallScore: 84.5,
      skillScore: 86.0,
      cultureScore: 81.0,
      strengths: ["Backend Architecture (9/10)", "Algorithms & DS (9/10)", "System Design (8/10)"],
      gaps: ["Testing & QA (-2 pts)", "Security & Auth (-1 pt)"],
      cultureHint: "High technical autonomy & planetary scale problem solving",
    },
    microsoft: {
      company: "Microsoft",
      role: "Software Engineer II (Azure Core)",
      overallScore: 82.0,
      skillScore: 83.5,
      cultureScore: 78.5,
      strengths: ["Cloud & DevOps (9/10)", "Backend Architecture (8/10)", "Database Systems (8/10)"],
      gaps: ["Security & Auth (-2 pts)", "Data Engineering (-1 pt)"],
      cultureHint: "Customer obsession & cross-group collaborative execution",
    },
    amazon: {
      company: "Amazon",
      role: "Software Development Engineer II (AWS)",
      overallScore: 80.5,
      skillScore: 82.0,
      cultureScore: 77.0,
      strengths: ["System Design (9/10)", "Leadership Principles (8/10)", "Cloud Services (9/10)"],
      gaps: ["Testing & QA (-2 pts)", "Machine Learning (-2 pts)"],
      cultureHint: "Ownership, high bias for action, and frugality",
    },
  };

  const currentBenchmark = benchmarkPreviews[activeBenchmarkTab];

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-slate-900 selection:bg-indigo-100 selection:text-indigo-950 flex flex-col font-sans">
      {/* ── TOP STICKY NAVBAR ────────────────────────────────────────────── */}
      <header className="sticky top-0 z-50 bg-[#FAF9F6]/85 backdrop-blur-xl border-b border-slate-200/80 transition-all">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          {/* Brand Logo */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-violet-500 flex items-center justify-center shadow-md shadow-indigo-500/20 group-hover:scale-105 transition-transform duration-200">
              <Zap className="h-5 w-5 text-white" />
            </div>
            <div>
              <span className="font-black text-xl tracking-tight text-slate-900 group-hover:text-indigo-600 transition-colors">
                APEX
              </span>
              <span className="block text-[9.5px] uppercase font-bold text-indigo-600 tracking-widest -mt-1">
                Career Intelligence
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-2">
            <Link
              href="/"
              className="px-3 py-2 text-sm font-semibold text-slate-900 rounded-xl hover:text-indigo-600 hover:bg-slate-100/60 transition-colors"
            >
              Home
            </Link>
            <Link
              href="/jd-analytics"
              className="px-3 py-2 text-sm font-medium text-slate-600 rounded-xl hover:text-slate-900 hover:bg-slate-100/60 transition-colors"
            >
              JD Analytics
            </Link>
            <Link
              href="/resume-parser"
              className="px-3 py-2 text-sm font-medium text-slate-600 rounded-xl hover:text-slate-900 hover:bg-slate-100/60 transition-colors"
            >
              Resume Parsing
            </Link>
            <Link
              href="/profile"
              className="px-3 py-2 text-sm font-medium text-slate-600 rounded-xl hover:text-slate-900 hover:bg-slate-100/60 transition-colors"
            >
              Profile Builder
            </Link>
            <Link
              href="/talent-check"
              className="px-3 py-2 text-sm font-medium text-slate-600 rounded-xl hover:text-slate-900 hover:bg-slate-100/60 transition-colors"
            >
              Talent Check
            </Link>
            <Link
              href="/skill-match"
              className="px-3 py-2 text-sm font-medium text-slate-600 rounded-xl hover:text-slate-900 hover:bg-slate-100/60 transition-colors"
            >
              Skill Matching
            </Link>
          </nav>

          {/* Right Action CTAs */}
          <div className="hidden sm:flex items-center gap-3">
            <Link href="/dashboard">
              <Button variant="ghost" className="text-xs font-semibold text-slate-700 hover:text-slate-900 hover:bg-slate-100/80">
                Candidate Console
              </Button>
            </Link>
            <Link href="/dashboard">
              <Button className="bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm hover:shadow-md hover:shadow-indigo-500/20 text-xs font-semibold h-10 px-5 rounded-xl gap-2">
                <span>Explore Platform</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>

          {/* Mobile Hamburger Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
            aria-label="Toggle mobile menu"
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-b border-slate-200 bg-white/98 backdrop-blur-xl px-6 py-5 space-y-3 animate-fadeIn shadow-lg">
            <div className="space-y-1">
              <Link
                href="/"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-lg text-sm font-semibold text-indigo-600 bg-indigo-50/60"
              >
                Home
              </Link>
              <Link
                href="/jd-analytics"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                JD Analytics
              </Link>
              <Link
                href="/resume-parser"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Resume Parsing
              </Link>
              <Link
                href="/profile"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Profile Builder
              </Link>
              <Link
                href="/talent-check"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Talent Check (12-Axis Radar)
              </Link>
              <Link
                href="/skill-match"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Skill Matching (Two-Pass)
              </Link>
              <Link
                href="/chat"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                AI Career Advisor
              </Link>
            </div>

            <div className="pt-3 border-t border-slate-100 flex flex-col gap-2">
              <Link href="/dashboard" onClick={() => setMobileMenuOpen(false)}>
                <Button className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold">
                  Launch Candidate Console
                </Button>
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* ── HERO SECTION ───────────────────────────────────────────────── */}
      <section className="relative overflow-hidden pt-12 pb-20 lg:pt-20 lg:pb-32 px-6">
        {/* Subtle Ambient Background Gradients */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[350px] bg-gradient-to-tr from-indigo-200/30 via-violet-200/20 to-teal-100/30 rounded-full blur-3xl pointer-events-none -z-10" />

        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          {/* Left Column: Headline & Value Prop */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            {/* Eyebrow Label */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-indigo-50 via-violet-50 to-indigo-50 border border-indigo-200/80 shadow-xs">
              <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-900">
                AI-Powered Career Intelligence
              </span>
            </div>

            {/* Expressive Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-slate-900 leading-[1.12]">
              Turn{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-indigo-700 to-violet-600">
                Career Potential
              </span>{" "}
              Into Your Next{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-600">
                Opportunity.
              </span>
            </h1>

            {/* Concise Supporting Copy */}
            <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto lg:mx-0 leading-relaxed font-normal">
              Understand job requirements, uncover your skill gaps, build a stronger profile, and discover opportunities that match your potential.
            </p>

            {/* Primary & Secondary Call to Actions */}
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 pt-2">
              <Link href="/dashboard" className="w-full sm:w-auto">
                <Button size="lg" className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-700 text-white font-bold shadow-md hover:shadow-lg hover:shadow-indigo-500/25 gap-2.5 rounded-2xl h-13 px-8 text-sm">
                  <span>Explore the Platform</span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <a href="#how-it-works" className="w-full sm:w-auto">
                <Button size="lg" variant="outline" className="w-full sm:w-auto border-slate-200 text-slate-800 font-semibold rounded-2xl h-13 px-7 text-sm hover:bg-white hover:border-slate-300 shadow-xs">
                  See How It Works
                </Button>
              </a>
            </div>

            {/* Feature Trust Pills */}
            <div className="pt-4 flex flex-wrap items-center justify-center lg:justify-start gap-y-2 gap-x-5 text-xs text-slate-600 font-medium">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" /> 12 Core Competency Axes
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" /> Two-Pass Vector Semantic Matching
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" /> Enterprise Benchmark Calibrated
              </span>
            </div>
          </div>

          {/* Right Column: Premium Interactive Product Preview Card */}
          <div className="lg:col-span-5 relative">
            {/* Ambient Shadow / Glow */}
            <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500/20 to-violet-500/20 rounded-3xl blur-2xl -z-10" />

            <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xl overflow-hidden p-6 space-y-5">
              {/* Card Header & Sample Badge */}
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-600 flex items-center justify-center text-white font-bold text-sm shadow-xs">
                    AM
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">Alex Morgan</h3>
                    <p className="text-[11px] text-slate-500">Senior Full Stack Engineer • L5 Profile</p>
                  </div>
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                  Sample Content
                </span>
              </div>

              {/* Benchmark Readiness Snapshot */}
              <div className="p-4 rounded-2xl bg-gradient-to-br from-indigo-50/60 via-violet-50/40 to-slate-50 border border-indigo-100 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-indigo-600" />
                    <span className="text-xs font-bold text-slate-800">Target: Google Cloud SWE III</span>
                  </div>
                  <span className="text-xs font-black text-indigo-700 bg-white px-2 py-0.5 rounded-md border border-indigo-200 shadow-xs">
                    84.5% Ready
                  </span>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span>12-Axis Benchmark Convergence</span>
                    <span className="font-semibold text-slate-700">86% Skills • 81% Culture</span>
                  </div>
                  <div className="w-full bg-white h-2 rounded-full overflow-hidden border border-indigo-100">
                    <div className="h-full bg-gradient-to-r from-indigo-600 to-violet-600 rounded-full w-[84.5%]" />
                  </div>
                </div>
              </div>

              {/* Floating Extracted Skill Chips */}
              <div className="space-y-2">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                  Calibrated Competencies
                </span>
                <div className="flex flex-wrap gap-1.5">
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700">
                    <span>System Design</span>
                    <span className="text-[10px] bg-indigo-100 text-indigo-700 px-1 rounded font-bold">L8</span>
                  </span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700">
                    <span>Kubernetes</span>
                    <span className="text-[10px] bg-indigo-100 text-indigo-700 px-1 rounded font-bold">L8</span>
                  </span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700">
                    <span>PostgreSQL</span>
                    <span className="text-[10px] bg-indigo-100 text-indigo-700 px-1 rounded font-bold">L7</span>
                  </span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800">
                    <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                    <span>2-Pass Match: 92%</span>
                  </span>
                </div>
              </div>

              {/* Remediation Study Plan Preview */}
              <div className="p-3.5 rounded-2xl bg-amber-50/60 border border-amber-200/80 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-amber-700 shrink-0" />
                  <div>
                    <span className="font-bold text-amber-900 block">Gap Remediation Identified</span>
                    <span className="text-[11px] text-amber-700">Testing & QA (-2 pts) • 2 study topics</span>
                  </div>
                </div>
                <Link href="/talent-check">
                  <span className="text-[11px] font-bold text-indigo-600 hover:text-indigo-700 flex items-center">
                    Inspect <ChevronRight className="h-3.5 w-3.5" />
                  </span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 5 CORE PRODUCT MODULES SHOWCASE ────────────────────────────── */}
      <section id="modules" className="py-20 px-6 max-w-7xl mx-auto w-full">
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
          <Badge variant="brand" className="text-xs uppercase tracking-wider py-1 px-3">
            Core Intelligence Architecture
          </Badge>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
            5 Core Engines Built for Engineering Excellence
          </h2>
          <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
            Every module delivers concrete, verifiable insights—moving candidates from subjective guesswork to objective readiness.
          </p>
        </div>

        {/* Feature Grid: Asymmetric Layout with Feature Previews */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Card 1: JD Analytics */}
          <Link href="/jd-analytics" className="group">
            <Card className="h-full bg-white hover:border-violet-300 hover:shadow-card-hover transition-all duration-300 flex flex-col justify-between overflow-hidden">
              <CardContent className="p-7 space-y-5">
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-violet-50 to-indigo-50 border border-violet-100 flex items-center justify-center text-violet-600 group-hover:scale-105 transition-transform">
                    <FileSearch className="h-6 w-6" />
                  </div>
                  <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-violet-50 text-violet-700 border border-violet-200/60">
                    LangChain Parser
                  </span>
                </div>

                <div className="space-y-2">
                  <h3 className="text-lg font-bold text-slate-900 group-hover:text-violet-700 transition-colors">
                    1. JD Analytics
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Upload any job description. LangChain parses required skills into canonical categories and detects subtle culture signals.
                  </p>
                </div>

                {/* UI Preview inside Card */}
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2 text-xs">
                  <div className="flex items-center justify-between text-[11px] font-semibold text-slate-700">
                    <span>Parsed Role Signals:</span>
                    <span className="text-violet-600">6 Competencies</span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    <span className="px-2 py-0.5 rounded bg-white border text-[10.5px] text-slate-600">Kubernetes L8</span>
                    <span className="px-2 py-0.5 rounded bg-white border text-[10.5px] text-slate-600">Go L8</span>
                    <span className="px-2 py-0.5 rounded bg-violet-50 border border-violet-200 text-[10.5px] text-violet-700 font-semibold">
                      Async Cadence
                    </span>
                  </div>
                </div>

                <div className="pt-1 flex items-center text-xs font-bold text-violet-600 gap-1.5 group-hover:translate-x-1 transition-transform">
                  <span>Explore JD Analytics</span>
                  <ArrowRight className="h-4 w-4" />
                </div>
              </CardContent>
            </Card>
          </Link>

          {/* Card 2: Resume Parsing */}
          <Link href="/resume-parser" className="group">
            <Card className="h-full bg-white hover:border-blue-300 hover:shadow-card-hover transition-all duration-300 flex flex-col justify-between overflow-hidden">
              <CardContent className="p-7 space-y-5">
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-50 to-indigo-50 border border-blue-100 flex items-center justify-center text-blue-600 group-hover:scale-105 transition-transform">
                    <FileText className="h-6 w-6" />
                  </div>
                  <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200/60">
                    PyMuPDF + LLM
                  </span>
                </div>

                <div className="space-y-2">
                  <h3 className="text-lg font-bold text-slate-900 group-hover:text-blue-700 transition-colors">
                    2. Resume Parsing
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Upload a resume and extract its skills, experience, education, and contact metadata with automated confidence scores.
                  </p>
                </div>

                {/* UI Preview inside Card */}
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2 text-xs">
                  <div className="flex items-center justify-between text-[11px] font-semibold text-slate-700">
                    <span>Statistical Confidence:</span>
                    <span className="text-blue-600 font-bold">96% High</span>
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-[10px] text-slate-500">
                      <span>TypeScript</span>
                      <span>96%</span>
                    </div>
                    <div className="w-full bg-white h-1.5 rounded-full overflow-hidden border">
                      <div className="bg-blue-600 h-full w-[96%]" />
                    </div>
                  </div>
                </div>

                <div className="pt-1 flex items-center text-xs font-bold text-blue-600 gap-1.5 group-hover:translate-x-1 transition-transform">
                  <span>Explore Resume Parser</span>
                  <ArrowRight className="h-4 w-4" />
                </div>
              </CardContent>
            </Card>
          </Link>

          {/* Card 3: Profile Builder */}
          <Link href="/profile" className="group">
            <Card className="h-full bg-white hover:border-emerald-300 hover:shadow-card-hover transition-all duration-300 flex flex-col justify-between overflow-hidden">
              <CardContent className="p-7 space-y-5">
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-50 to-teal-50 border border-emerald-100 flex items-center justify-center text-emerald-600 group-hover:scale-105 transition-transform">
                    <UserCheck className="h-6 w-6" />
                  </div>
                  <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/60">
                    12 Disciplines
                  </span>
                </div>

                <div className="space-y-2">
                  <h3 className="text-lg font-bold text-slate-900 group-hover:text-emerald-700 transition-colors">
                    3. Profile Builder
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Build a comprehensive professional profile beyond the resume, including versioned accomplishments and culture preferences.
                  </p>
                </div>

                {/* UI Preview inside Card */}
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2 text-xs">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-slate-700">Specification:</span>
                    <span className="text-emerald-700 font-bold bg-white px-2 py-0.2 rounded border">v2 Active</span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span>Culture Weight:</span>
                    <span className="font-semibold text-slate-700">Remote 8/10 • Pace 7/10</span>
                  </div>
                </div>

                <div className="pt-1 flex items-center text-xs font-bold text-emerald-600 gap-1.5 group-hover:translate-x-1 transition-transform">
                  <span>Explore Profile Builder</span>
                  <ArrowRight className="h-4 w-4" />
                </div>
              </CardContent>
            </Card>
          </Link>

          {/* Card 4: Talent Check (Hero Card across 2 cols on lg screens or structured) */}
          <Link href="/talent-check" className="group lg:col-span-2">
            <Card className="h-full bg-gradient-to-br from-white via-rose-50/20 to-indigo-50/30 hover:border-rose-300 hover:shadow-card-hover transition-all duration-300 flex flex-col justify-between overflow-hidden">
              <CardContent className="p-7 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3.5">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-rose-50 to-indigo-50 border border-rose-100 flex items-center justify-center text-rose-600 group-hover:scale-105 transition-transform">
                      <ShieldCheck className="h-6 w-6" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-slate-900 group-hover:text-rose-700 transition-colors">
                        4. Talent Check Engine
                      </h3>
                      <p className="text-xs text-slate-500">
                        Evaluate how a candidate matches a specific company&apos;s bar across all 12 skillsets with radar visualization.
                      </p>
                    </div>
                  </div>
                  <span className="text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200 self-start sm:self-auto">
                    12-Axis Benchmark Radar
                  </span>
                </div>

                {/* Rich UI Preview inside Card */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-2xl bg-white border border-slate-200 text-xs">
                  <div className="space-y-1">
                    <span className="text-[10px] uppercase font-bold text-slate-400">Google L5 Bar</span>
                    <span className="text-lg font-black text-slate-900 block">84.5% Match</span>
                    <span className="text-[10.5px] text-emerald-700 font-medium">Strong Systems Alignment</span>
                  </div>
                  <div className="space-y-1">
                    <span className="text-[10px] uppercase font-bold text-slate-400">Microsoft SWE II</span>
                    <span className="text-lg font-black text-slate-900 block">82.0% Match</span>
                    <span className="text-[10.5px] text-indigo-700 font-medium">Cloud & DevOps Ready</span>
                  </div>
                  <div className="space-y-1">
                    <span className="text-[10px] uppercase font-bold text-slate-400">Concrete Remediation</span>
                    <span className="text-lg font-black text-rose-700 block">-2.0 pts</span>
                    <span className="text-[10.5px] text-slate-500">Testing & QA study roadmap</span>
                  </div>
                </div>

                <div className="pt-1 flex items-center text-xs font-bold text-rose-600 gap-1.5 group-hover:translate-x-1 transition-transform">
                  <span>Explore Talent Check & Radar</span>
                  <ArrowRight className="h-4 w-4" />
                </div>
              </CardContent>
            </Card>
          </Link>

          {/* Card 5: Skill Matching */}
          <Link href="/skill-match" className="group">
            <Card className="h-full bg-white hover:border-amber-300 hover:shadow-card-hover transition-all duration-300 flex flex-col justify-between overflow-hidden">
              <CardContent className="p-7 space-y-5">
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-50 to-orange-50 border border-amber-100 flex items-center justify-center text-amber-600 group-hover:scale-105 transition-transform">
                    <Sparkles className="h-6 w-6" />
                  </div>
                  <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200/60">
                    Vector Embeddings
                  </span>
                </div>

                <div className="space-y-2">
                  <h3 className="text-lg font-bold text-slate-900 group-hover:text-amber-700 transition-colors">
                    5. Skill Matching Engine
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Compare candidate skills with a specific job posting and reveal match scores, verified overlaps, and skill gaps.
                  </p>
                </div>

                {/* UI Preview inside Card */}
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2 text-xs">
                  <div className="flex items-center justify-between text-[11px] font-semibold">
                    <span className="text-slate-700">Semantic Alignment:</span>
                    <span className="text-amber-700 font-bold">88% Index</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[10.5px] text-slate-600">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                    <span>Exact canonical & vector matches</span>
                  </div>
                </div>

                <div className="pt-1 flex items-center text-xs font-bold text-amber-600 gap-1.5 group-hover:translate-x-1 transition-transform">
                  <span>Explore Skill Match</span>
                  <ArrowRight className="h-4 w-4" />
                </div>
              </CardContent>
            </Card>
          </Link>
        </div>
      </section>

      {/* ── HOW IT WORKS SECTION ────────────────────────────────────────── */}
      <section id="how-it-works" className="py-20 px-6 bg-slate-50/70 border-y border-slate-200/80">
        <div className="max-w-7xl mx-auto space-y-16">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
              Methodology & Workflow
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
              How the APEX Platform Works
            </h2>
            <p className="text-slate-600 text-sm leading-relaxed">
              A transparent, 5-stage intelligence pipeline engineered to help engineers objectively benchmark their qualifications.
            </p>
          </div>

          {/* 5-Step Progress Timeline */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-6 relative">
            {/* Step 1 */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-sm space-y-3.5 relative">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-700 font-black flex items-center justify-center text-sm border border-indigo-100 shadow-xs">
                1
              </div>
              <h4 className="text-base font-bold text-slate-900">Upload & Ingest</h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Upload your resume or any job posting in PDF, DOCX, or text format.
              </p>
            </div>

            {/* Step 2 */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-sm space-y-3.5 relative">
              <div className="w-10 h-10 rounded-xl bg-violet-50 text-violet-700 font-black flex items-center justify-center text-sm border border-violet-100 shadow-xs">
                2
              </div>
              <h4 className="text-base font-bold text-slate-900">Analyze Skills</h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Extract skills into 12 canonical taxonomies with confidence scoring and culture signals.
              </p>
            </div>

            {/* Step 3 */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-sm space-y-3.5 relative">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-700 font-black flex items-center justify-center text-sm border border-blue-100 shadow-xs">
                3
              </div>
              <h4 className="text-base font-bold text-slate-900">Identify Gaps</h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Benchmark against enterprise bars to discover exact points deficit and study curricula.
              </p>
            </div>

            {/* Step 4 */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-sm space-y-3.5 relative">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 font-black flex items-center justify-center text-sm border border-emerald-100 shadow-xs">
                4
              </div>
              <h4 className="text-base font-bold text-slate-900">Calibrate Profile</h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Fine-tune self-assessed levels, culture preferences, and versioned accomplishments.
              </p>
            </div>

            {/* Step 5 */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-sm space-y-3.5 relative">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 font-black flex items-center justify-center text-sm border border-amber-100 shadow-xs">
                5
              </div>
              <h4 className="text-base font-bold text-slate-900">Match & Accelerate</h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Execute semantic matching, rank best-fit companies, and consult the AI Career Advisor.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── INTERACTIVE BENCHMARK EXPLORER ───────────────────────────────── */}
      <section className="py-20 px-6 max-w-7xl mx-auto w-full">
        <div className="bg-white rounded-3xl border border-slate-200/90 p-8 sm:p-12 shadow-sm space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 block mb-1">
                Enterprise Benchmark Simulator
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                Inspect Real-Time Readiness Across Tech Giants
              </h2>
              <p className="text-slate-500 text-xs sm:text-sm mt-1 max-w-xl">
                Explore how the platform compares a candidate profile against distinct organizational bars.
              </p>
            </div>

            {/* Benchmark Tab Selector */}
            <div className="inline-flex p-1 rounded-2xl bg-slate-100 border border-slate-200 shrink-0 self-start md:self-auto">
              {(["google", "microsoft", "amazon"] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveBenchmarkTab(tab)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer capitalize ${
                    activeBenchmarkTab === tab
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          {/* Active Benchmark Highlight Card */}
          <div className="p-6 sm:p-8 rounded-2xl bg-slate-50/70 border border-slate-200/80 grid grid-cols-1 md:grid-cols-3 gap-6 animate-fadeIn">
            {/* Score Overview */}
            <div className="space-y-2 md:border-r md:border-slate-200 md:pr-6">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                {currentBenchmark.company} • Composite Fit
              </span>
              <h3 className="text-4xl font-black text-slate-900">
                {currentBenchmark.overallScore}%
              </h3>
              <p className="text-xs text-slate-600">
                Target Role: <span className="font-semibold">{currentBenchmark.role}</span>
              </p>
              <div className="pt-2 flex gap-2 text-xs">
                <span className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 font-semibold border border-indigo-200/60">
                  Skills: {currentBenchmark.skillScore}%
                </span>
                <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 font-semibold border border-emerald-200/60">
                  Culture: {currentBenchmark.cultureScore}%
                </span>
              </div>
            </div>

            {/* Strengths */}
            <div className="space-y-2 md:border-r md:border-slate-200 md:pr-6">
              <span className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> Primary Strength Overlaps
              </span>
              <div className="space-y-1.5 pt-1">
                {currentBenchmark.strengths.map((s, idx) => (
                  <div key={idx} className="text-xs font-semibold text-slate-800 flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    <span>{s}</span>
                  </div>
                ))}
              </div>
              <p className="text-[11px] text-slate-400 pt-2 italic">
                Culture signal: &ldquo;{currentBenchmark.cultureHint}&rdquo;
              </p>
            </div>

            {/* Gaps & Study topics */}
            <div className="space-y-2 flex flex-col justify-between">
              <div>
                <span className="text-[11px] font-bold text-rose-700 uppercase tracking-wider flex items-center gap-1.5">
                  <Target className="h-3.5 w-3.5 text-rose-600" /> Focus Gaps to Close
                </span>
                <div className="space-y-1.5 pt-1">
                  {currentBenchmark.gaps.map((g, idx) => (
                    <div key={idx} className="text-xs font-semibold text-rose-800 flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                      <span>{g}</span>
                    </div>
                  ))}
                </div>
              </div>

              <Link href="/talent-check" className="pt-4">
                <Button size="sm" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-xl shadow-xs">
                  Run Full 12-Axis Talent Check
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── KEY BENEFITS ─────────────────────────────────────────────────── */}
      <section className="py-20 px-6 max-w-7xl mx-auto w-full border-t border-slate-200/80">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="p-7 rounded-3xl bg-white border border-slate-200/90 shadow-sm space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 shadow-xs">
              <Award className="h-6 w-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Objective Readiness vs Guesswork</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Stop wondering if your profile meets the senior engineering bar. View exact ratings on 12 key disciplines from System Design to Leadership.
            </p>
          </div>

          <div className="p-7 rounded-3xl bg-white border border-slate-200/90 shadow-sm space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-violet-50 border border-violet-100 flex items-center justify-center text-violet-600 shadow-xs">
              <BookOpen className="h-6 w-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Curated Learning Curriculums</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Every identified skill deficit is automatically paired with hand-curated study roadmaps and production topics so you can close the gap efficiently.
            </p>
          </div>

          <div className="p-7 rounded-3xl bg-white border border-slate-200/90 shadow-sm space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 shadow-xs">
              <TrendingUp className="h-6 w-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Two-Pass Semantic Accuracy</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Pass 1 runs canonical exact match, and Pass 2 executes dense Sentence-Transformers vector similarity to capture nuanced experience that keyword scanners miss.
            </p>
          </div>
        </div>
      </section>

      {/* ── FINAL CALL TO ACTION ────────────────────────────────────────── */}
      <section className="py-20 px-6">
        <div className="max-w-5xl mx-auto rounded-3xl bg-gradient-to-tr from-indigo-900 via-indigo-800 to-violet-900 text-white p-10 sm:p-14 text-center space-y-6 relative overflow-hidden shadow-xl">
          {/* Decorative ambient elements */}
          <div className="absolute top-0 right-0 w-80 h-80 bg-violet-500/20 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-80 h-80 bg-indigo-400/20 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 space-y-3 max-w-2xl mx-auto">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-white/90 border border-white/20 text-xs font-semibold backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5 text-indigo-300" />
              Empowering Technical Professionals
            </span>
            <h2 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
              Ready to Benchmark Your Engineering Potential?
            </h2>
            <p className="text-indigo-100/80 text-sm sm:text-base leading-relaxed">
              Evaluate your readiness across 15+ tech giants, extract deep job requirements, and close skill deficits with tailored AI guidance.
            </p>
          </div>

          <div className="relative z-10 flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Link href="/dashboard" className="w-full sm:w-auto">
              <Button size="lg" className="w-full sm:w-auto bg-white hover:bg-slate-100 text-indigo-950 font-bold shadow-lg h-13 px-8 text-sm rounded-2xl gap-2 cursor-pointer">
                <span>Launch Candidate Console</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/talent-check" className="w-full sm:w-auto">
              <Button size="lg" variant="outline" className="w-full sm:w-auto border-white/30 text-white hover:bg-white/10 font-semibold h-13 px-7 text-sm rounded-2xl cursor-pointer">
                Run Talent Check Bar
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* ── FOOTER ──────────────────────────────────────────────────────── */}
      <footer className="mt-auto border-t border-slate-200/80 bg-white py-12 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 text-xs text-slate-500">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-bold shadow-xs">
              <Zap className="h-4 w-4" />
            </div>
            <div>
              <span className="font-bold text-slate-900 block text-sm">APEX Intelligence Platform</span>
              <span className="text-[11px] text-slate-400">Adaptive Profile & Experience eXaminer</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 font-medium text-slate-600">
            <Link href="/jd-analytics" className="hover:text-indigo-600 transition-colors">
              JD Analytics
            </Link>
            <Link href="/resume-parser" className="hover:text-indigo-600 transition-colors">
              Resume Parser
            </Link>
            <Link href="/profile" className="hover:text-indigo-600 transition-colors">
              Profile Builder
            </Link>
            <Link href="/talent-check" className="hover:text-indigo-600 transition-colors">
              Talent Check
            </Link>
            <Link href="/skill-match" className="hover:text-indigo-600 transition-colors">
              Skill Matching
            </Link>
            <Link href="/chat" className="hover:text-indigo-600 transition-colors">
              AI Career Advisor
            </Link>
            <Link href="/dashboard" className="hover:text-indigo-600 transition-colors">
              Dashboard
            </Link>
          </div>

          <p className="text-slate-400 text-center md:text-right">
            © 2026 APEX Intelligence Platform. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
