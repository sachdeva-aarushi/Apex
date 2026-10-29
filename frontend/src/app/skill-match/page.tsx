"use client";

import React, { useState } from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { PageWrapper } from "@/components/layout/PageWrapper";
import { MatchScoreBar } from "@/components/skill-match/MatchScoreBar";
import { MatchedSkillsList } from "@/components/skill-match/MatchedSkillsList";
import { MissingSkillsList } from "@/components/skill-match/MissingSkillsList";
import { useSkillMatch } from "@/hooks/useSkillMatch";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import {
  Sparkles,
  Loader2,
  Target,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Building2,
  Briefcase,
  Layers,
  Cpu,
  RefreshCw,
  BookOpen,
  Zap,
} from "lucide-react";

const SAMPLE_ROLES = [
  { id: "google-swe", name: "Google - Software Engineer III (Cloud Infra)" },
  { id: "microsoft-swe", name: "Microsoft - Software Engineer II (Azure Core)" },
  { id: "google-ds", name: "Google - Senior Data Scientist (Search)" },
  { id: "oracle-ase", name: "Oracle - Associate Software Engineer (OCI)" },
];

// Benchmark JD skills per role — fallback when no JD has been uploaded yet
const BENCHMARK_JD_SKILLS: Record<string, { name: string; category: string; confidence: number }[]> = {
  "google-swe": [
    { name: "Python", category: "COD", confidence: 1.0 },
    { name: "Distributed Systems", category: "SYSD", confidence: 1.0 },
    { name: "Kubernetes", category: "CLOUD", confidence: 1.0 },
    { name: "Algorithms", category: "DSA", confidence: 1.0 },
    { name: "System Design", category: "SYSD", confidence: 1.0 },
    { name: "Go", category: "COD", confidence: 1.0 },
  ],
  "microsoft-swe": [
    { name: "C#", category: "COD", confidence: 1.0 },
    { name: "Azure", category: "CLOUD", confidence: 1.0 },
    { name: "REST APIs", category: "SWE", confidence: 1.0 },
    { name: "SQL", category: "SQL", confidence: 1.0 },
    { name: "Object-Oriented Design", category: "OOD", confidence: 1.0 },
    { name: "CI/CD", category: "SWE", confidence: 1.0 },
  ],
  "google-ds": [
    { name: "Python", category: "COD", confidence: 1.0 },
    { name: "Machine Learning", category: "AI", confidence: 1.0 },
    { name: "SQL", category: "SQL", confidence: 1.0 },
    { name: "TensorFlow", category: "AI", confidence: 1.0 },
    { name: "Statistics", category: "APTI", confidence: 1.0 },
    { name: "BigQuery", category: "SQL", confidence: 1.0 },
  ],
  "oracle-ase": [
    { name: "Java", category: "COD", confidence: 1.0 },
    { name: "SQL", category: "SQL", confidence: 1.0 },
    { name: "OCI", category: "CLOUD", confidence: 1.0 },
    { name: "REST APIs", category: "SWE", confidence: 1.0 },
    { name: "Linux", category: "OS", confidence: 1.0 },
    { name: "Networking", category: "NETW", confidence: 1.0 },
  ],
};

export default function SkillMatchPage() {
  const { candidateId } = useAuth();
  const { runMatch, result, isMatching, error } = useSkillMatch();
  const [selectedJdId, setSelectedJdId] = useState(SAMPLE_ROLES[0].id);

  // Extract company and role from selected benchmark option
  const selectedRoleObj =
    SAMPLE_ROLES.find((r) => r.id === selectedJdId) || SAMPLE_ROLES[0];
  const [companyName, roleTitle] = selectedRoleObj.name.includes(" - ")
    ? selectedRoleObj.name.split(" - ")
    : ["Enterprise", selectedRoleObj.name];

  const handleRunMatch = async () => {
    try {
      const stored = localStorage.getItem("apex_profile");
      const storedProfile = stored ? JSON.parse(stored) : null;
      const candidateSkills = (storedProfile?.skills ?? []) as import("@/types/apex").Skill[];

      // Use JD skills from last upload, or fall back to benchmark skills for the selected role
      const lastJd = localStorage.getItem("apex_last_jd");
      const uploadedJdSkills = (lastJd ? JSON.parse(lastJd)?.skills ?? [] : []) as import("@/types/apex").Skill[];
      const jdSkills = uploadedJdSkills.length > 0
        ? uploadedJdSkills
        : (BENCHMARK_JD_SKILLS[selectedJdId] ?? BENCHMARK_JD_SKILLS["google-swe"]);

      const resolvedCandidateId = candidateId ?? localStorage.getItem("apex_candidate_id") ?? "demo-candidate-123e4567-e89b";
      await runMatch({ candidateId: resolvedCandidateId, candidateSkills, jdSkills });
    } catch (err) {
      console.error("Skill Match execution error:", err);
    }
  };

  return (
    <div className="flex min-h-screen bg-[#FAFAFA] text-[#141414] selection:bg-neutral-200 selection:text-black">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Header />
        <PageWrapper
          title="Two-Pass Skill Match Engine"
          subtitle="Pass 1 performs exact canonical matching; Pass 2 leverages dense Sentence-Transformers embeddings for semantic concept alignment."
        >
          {/* ── 1. TWO-STAGE METHODOLOGY PIPELINE STRIP ───────────────────── */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <SpotlightCard className="p-4 rounded-2xl bg-white border border-[#E4E4E7] shadow-xs flex items-center gap-3.5 transition-all hover:-translate-y-0.5">
              <div className="w-10 h-10 rounded-xl bg-neutral-100 border border-neutral-200/80 flex items-center justify-center text-[#141414] shrink-0 font-black text-xs">
                01
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-[#141414] tracking-tight">
                    Stage 1 • Exact Matching
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-neutral-100 text-neutral-700 border border-neutral-200 font-semibold">
                    Canonical Token
                  </span>
                </div>
                <p className="text-xs text-neutral-500 mt-0.5 truncate">
                  Normalizes technical taxonomy to identify direct competency overlaps.
                </p>
              </div>
            </SpotlightCard>

            <SpotlightCard className="p-4 rounded-2xl bg-white border border-[#E4E4E7] shadow-xs flex items-center gap-3.5 transition-all hover:-translate-y-0.5">
              <div className="w-10 h-10 rounded-xl bg-[#141414] text-white flex items-center justify-center shrink-0 font-black text-xs">
                02
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-[#141414] tracking-tight">
                    Stage 2 • Semantic Alignment
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-neutral-100 text-neutral-700 border border-neutral-200 font-semibold">
                    Dense Vectors
                  </span>
                </div>
                <p className="text-xs text-neutral-500 mt-0.5 truncate">
                  Sentence-Transformers embeddings compute concept proximity (threshold ≥ 0.72).
                </p>
              </div>
            </SpotlightCard>
          </div>

          {/* ── 2. TARGET ROLE SELECTION PANEL ────────────────────────────── */}
          <SpotlightCard className="p-6 rounded-2xl bg-white border border-[#E4E4E7] shadow-xs space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
              <div className="space-y-2.5 flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                    Target Job Benchmark Role
                  </span>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-neutral-100 text-neutral-700 border border-neutral-200">
                    Enterprise Rubric
                  </span>
                </div>

                <div className="w-full max-w-xl">
                  <Select
                    value={selectedJdId}
                    onChange={(e) => setSelectedJdId(e.target.value)}
                    disabled={isMatching}
                    className="bg-[#F4F4F5] border-[#E4E4E7] text-[#141414] font-medium rounded-xl px-4 h-11 text-xs sm:text-sm w-full transition-all focus:border-neutral-400"
                  >
                    {SAMPLE_ROLES.map((r) => (
                      <option key={r.id} value={r.id} className="bg-white text-[#141414]">
                        {r.name}
                      </option>
                    ))}
                  </Select>
                </div>

                {/* Role & Company Metadata Chips */}
                <div className="flex flex-wrap items-center gap-2 pt-1 text-xs text-neutral-500">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-neutral-50 border border-neutral-200 text-[#141414] font-medium">
                    <Building2 className="h-3.5 w-3.5 text-neutral-500" />
                    <span>Company: <strong className="font-semibold text-black">{companyName}</strong></span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-neutral-50 border border-neutral-200 text-[#141414] font-medium">
                    <Briefcase className="h-3.5 w-3.5 text-neutral-500" />
                    <span>Role: <strong className="font-semibold text-black">{roleTitle}</strong></span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-neutral-50 border border-neutral-200 text-neutral-600">
                    <Layers className="h-3.5 w-3.5 text-neutral-400" />
                    <span>Two-Pass Pipeline</span>
                  </span>
                </div>
              </div>

              {/* Action Button */}
              <div className="shrink-0 flex items-center gap-3">
                <Button
                  onClick={handleRunMatch}
                  disabled={isMatching}
                  className="gap-2 bg-[#141414] hover:bg-neutral-800 text-white shadow-xs h-11 px-7 font-semibold rounded-full text-xs sm:text-sm transition-all active:scale-95 disabled:opacity-50"
                >
                  {isMatching ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin text-white" />
                      <span>Computing Vector Alignment...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      <span>Run Semantic Alignment</span>
                    </>
                  )}
                </Button>
              </div>
            </div>
          </SpotlightCard>

          {/* ── 3. ERROR BANNER (If API encounters connectivity issue) ──────── */}
          {error && (
            <div className="p-4 rounded-2xl bg-neutral-100 border border-[#E4E4E7] text-[#141414] text-xs font-semibold shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-fadeIn">
              <div className="flex items-center gap-2.5">
                <AlertCircle className="h-4 w-4 text-neutral-700 shrink-0" />
                <span>
                  {error.message.includes("Failed to fetch") || error.message.includes("NetworkError")
                    ? "Backend embedding service is offline or unreachable at http://localhost:8000."
                    : error.message}
                </span>
              </div>
              <Button
                onClick={handleRunMatch}
                variant="outline"
                size="sm"
                className="gap-1.5 text-xs font-semibold rounded-full border-[#E4E4E7] hover:bg-white self-start sm:self-auto shrink-0"
              >
                <RefreshCw className="h-3 w-3" />
                <span>Retry Analysis</span>
              </Button>
            </div>
          )}

          {/* ── 4. RESULTS WORKSPACE OR ENGAGING EMPTY STATE ────────────────── */}
          {result ? (
            <div className="space-y-6 pt-2 animate-fadeIn">
              {/* Match Overview KPIs (3 Bento Spotlight Cards) */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
                {/* Hero KPI Card — Overall Match Index (6 cols) */}
                <div className="md:col-span-6">
                  <MatchScoreBar
                    score={result.overall_match_score}
                    totalSkillsCount={result.matched_skills.length + result.missing_skills.length}
                    matchedCount={result.matched_skills.length}
                  />
                </div>

                {/* Verified Skills KPI (3 cols) */}
                <SpotlightCard className="md:col-span-3 p-5 rounded-2xl bg-white border border-[#E4E4E7] shadow-xs flex flex-col justify-between space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-neutral-400">
                      Verified Matches
                    </span>
                    <div className="w-8 h-8 rounded-xl bg-neutral-100 border border-neutral-200/80 flex items-center justify-center text-[#141414]">
                      <CheckCircle2 className="h-4 w-4 text-neutral-800" />
                    </div>
                  </div>
                  <div>
                    <span className="text-3xl font-black text-[#141414] tracking-tight">
                      {result.matched_skills.length}
                    </span>
                    <span className="text-xs text-neutral-500 block mt-0.5">
                      Canonical &amp; vector overlaps
                    </span>
                  </div>
                </SpotlightCard>

                {/* Deficit Gaps KPI (3 cols) */}
                <SpotlightCard className="md:col-span-3 p-5 rounded-2xl bg-white border border-[#E4E4E7] shadow-xs flex flex-col justify-between space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-neutral-400">
                      Identified Gaps
                    </span>
                    <div className="w-8 h-8 rounded-xl bg-neutral-100 border border-neutral-200/80 flex items-center justify-center text-[#141414]">
                      <AlertCircle className="h-4 w-4 text-neutral-700" />
                    </div>
                  </div>
                  <div>
                    <span className="text-3xl font-black text-[#141414] tracking-tight">
                      {result.missing_skills.length}
                    </span>
                    <span className="text-xs text-neutral-500 block mt-0.5">
                      Target deficit competencies
                    </span>
                  </div>
                </SpotlightCard>
              </div>

              {/* Matched Skills vs Gaps & Study Roadmap 2-Column Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
                {/* Left: Verified Matching Skills */}
                <MatchedSkillsList skills={result.matched_skills} />

                {/* Right: Identified Deficits & Curated Study Roadmap */}
                <MissingSkillsList
                  skills={result.missing_skills}
                  studyTopics={result.study_topics}
                />
              </div>

              {/* Technical Methodology Footer Card */}
              <SpotlightCard className="p-5 rounded-2xl bg-white border border-[#E4E4E7] shadow-xs space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-[#141414] uppercase tracking-wider">
                  <Cpu className="h-4 w-4 text-[#141414]" />
                  <span>Two-Pass Algorithm Specification</span>
                </div>
                <p className="text-xs text-neutral-500 leading-relaxed font-normal">
                  Matching computed against target rubric <strong>{selectedRoleObj.name}</strong>. Pass 1 isolates exact normalized skill tokens. Pass 2 projects remaining requirements through dense 384-dimensional Sentence-Transformers embeddings, capturing semantic synonyms with cosine similarity ≥ 0.72.
                </p>
              </SpotlightCard>
            </div>
          ) : (
            /* ── ENGAGING ONBOARDING EMPTY STATE ─────────────────────────── */
            <SpotlightCard className="p-8 sm:p-12 rounded-2xl bg-white border border-[#E4E4E7] shadow-xs space-y-8">
              <div className="max-w-2xl mx-auto text-center space-y-3">
                <div className="w-16 h-16 rounded-2xl bg-neutral-100 border border-neutral-200/80 flex items-center justify-center text-[#141414] mx-auto shadow-xs">
                  <Target className="h-8 w-8 text-[#141414]" />
                </div>
                <div className="space-y-1.5">
                  <h2 className="text-xl sm:text-2xl font-black text-[#141414] tracking-tight">
                    Skill Intelligence Lab • Ready for Vector Alignment
                  </h2>
                  <p className="text-xs sm:text-sm text-neutral-500 leading-relaxed font-normal">
                    Evaluate how your calibrated competencies align with industry benchmark requirements. The APEX matching engine executes a two-pass pipeline comparing exact technical taxonomy and dense Sentence-Transformers embeddings.
                  </p>
                </div>
              </div>

              {/* 3-Step Visual Process Architecture */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-200/80 space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-white border border-neutral-300 text-[10px] font-bold text-neutral-800 flex items-center justify-center">
                      1
                    </span>
                    <span className="text-xs font-bold text-[#141414]">Target Benchmark</span>
                  </div>
                  <p className="text-[11px] text-neutral-500 leading-relaxed">
                    Selected role: <strong className="text-neutral-800 font-semibold">{companyName}</strong> ({roleTitle}).
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-200/80 space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-white border border-neutral-300 text-[10px] font-bold text-neutral-800 flex items-center justify-center">
                      2
                    </span>
                    <span className="text-xs font-bold text-[#141414]">Two-Pass Alignment</span>
                  </div>
                  <p className="text-[11px] text-neutral-500 leading-relaxed">
                    Pass 1 extracts canonical tokens; Pass 2 projects semantic embeddings (threshold ≥ 0.72).
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-200/80 space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-white border border-neutral-300 text-[10px] font-bold text-neutral-800 flex items-center justify-center">
                      3
                    </span>
                    <span className="text-xs font-bold text-[#141414]">Remediation Roadmap</span>
                  </div>
                  <p className="text-[11px] text-neutral-500 leading-relaxed">
                    Generates identified deficit competencies and curated, actionable study curriculums.
                  </p>
                </div>
              </div>

              {/* Action Trigger */}
              <div className="text-center pt-2 space-y-2">
                <Button
                  onClick={handleRunMatch}
                  disabled={isMatching}
                  className="gap-2 bg-[#141414] hover:bg-neutral-800 text-white shadow-xs h-11 px-8 font-semibold rounded-full text-xs sm:text-sm transition-all active:scale-95"
                >
                  {isMatching ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin text-white" />
                      <span>Computing Vector Alignment...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      <span>Run Semantic Alignment for {companyName}</span>
                    </>
                  )}
                </Button>
                <p className="text-[11px] text-neutral-400">
                  Select any target role from the control panel above to initiate real-time matching.
                </p>
              </div>
            </SpotlightCard>
          )}
        </PageWrapper>
      </div>
    </div>
  );
}
