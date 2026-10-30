"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { PageShell } from "@/components/layout/PageShell";
import { ReadinessRadar } from "@/components/talent-check/ReadinessRadar";
import { GapBreakdown } from "@/components/talent-check/GapBreakdown";
import { MatchedSkillsList } from "@/components/skill-match/MatchedSkillsList";
import { MissingSkillsList } from "@/components/skill-match/MissingSkillsList";
import { RemediationRoadmapCards } from "@/components/skill-match/RemediationRoadmapCards";
import { useSkillMatch } from "@/hooks/useSkillMatch";
import { useAuth } from "@/hooks/useAuth";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import {
  Skill,
  SkillMatchResult,
  SkillGapItem,
  JDExtraction,
  CandidateProfile,
} from "@/types/apex";
import {
  Briefcase,
  User,
  Sparkles,
  Loader2,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  UploadCloud,
  FileText,
  Target,
  RefreshCw,
} from "lucide-react";

export default function SkillMatchPage() {
  const { candidateId: authCandidateId } = useAuth();
  const { runMatch, isMatching } = useSkillMatch();

  // State for loaded entities from localStorage
  const [jdData, setJdData] = useState<JDExtraction | null>(null);
  const [profileData, setProfileData] = useState<CandidateProfile | null>(null);

  // Match result state
  const [result, setResult] = useState<SkillMatchResult | null>(null);
  const [matchError, setMatchError] = useState<string | null>(null);

  // Direct upload dropzone state
  const [isUploadingJd, setIsUploadingJd] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [showUploadZone, setShowUploadZone] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Core match runner
  const executeMatch = useCallback(
    async (profile: CandidateProfile, jd: JDExtraction) => {
      const candidateSkills: Skill[] = profile.skills || [];
      const jdSkills: Skill[] = jd.skills || [];

      if (candidateSkills.length === 0 || jdSkills.length === 0) {
        return;
      }

      setMatchError(null);
      try {
        const effectiveId =
          profile.candidate_id ||
          profile.id ||
          authCandidateId ||
          "demo-candidate-123e4567-e89b";

        const res = await runMatch({
          candidateSkills,
          jdSkills,
          candidateId: effectiveId,
        });
        setResult(res);
        try {
          localStorage.setItem("apex_skill_match_done", "true");
          localStorage.setItem("apex_last_match_result", JSON.stringify(res));
        } catch {
          // ignore
        }
      } catch (err: unknown) {
        const msg =
          err instanceof Error
            ? err.message
            : "Failed to compute skill match against Job Description.";
        setMatchError(msg);
      }
    },
    [authCandidateId, runMatch]
  );

  // On mount: load from localStorage and auto-run match if both are available
  useEffect(() => {
    let loadedJd: JDExtraction | null = null;
    let loadedProfile: CandidateProfile | null = null;

    try {
      const rawJd = localStorage.getItem("apex_last_jd");
      if (rawJd) {
        loadedJd = JSON.parse(rawJd) as JDExtraction;
        setJdData(loadedJd);
      }

      const rawProf = localStorage.getItem("apex_profile");
      if (rawProf) {
        loadedProfile = JSON.parse(rawProf) as CandidateProfile;
        setProfileData(loadedProfile);
      }
    } catch {
      // ignore JSON parse or storage errors
    }

    if (
      loadedJd?.skills &&
      loadedJd.skills.length > 0 &&
      loadedProfile?.skills &&
      loadedProfile.skills.length > 0
    ) {
      void executeMatch(loadedProfile, loadedJd);
    }
  }, [executeMatch]);

  // Handle direct file upload
  const handleDirectJdUpload = async (file: File) => {
    setIsUploadingJd(true);
    setUploadError(null);
    try {
      const parsed = await api.uploadJD(file);
      setJdData(parsed);
      try {
        localStorage.setItem("apex_last_jd", JSON.stringify(parsed));
      } catch {
        // ignore storage error
      }
      setShowUploadZone(false);

      if (profileData && profileData.skills && profileData.skills.length > 0) {
        void executeMatch(profileData, parsed);
      }
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Failed to parse job description.";
      setUploadError(msg);
    } finally {
      setIsUploadingJd(false);
    }
  };

  const handleManualRunMatch = () => {
    if (profileData && jdData) {
      void executeMatch(profileData, jdData);
    }
  };

  // Extract display variables
  const hasJd = Boolean(jdData && jdData.skills && jdData.skills.length > 0);
  const hasProfile = Boolean(
    profileData && profileData.skills && profileData.skills.length > 0
  );

  const candidateName =
    profileData?.name ||
    (profileData as unknown as { contact_info?: { name?: string } })
      ?.contact_info?.name ||
    "Candidate";

  const jdTitle = jdData?.job_title || "Job Description";
  const jdCompany = jdData?.company_name || "Target Role";

  // Compute gaps from radar_data where gap < 0 for GapBreakdown
  const gapsFromRadar: SkillGapItem[] = (result?.radar_data || [])
    .filter((r) => r.gap < 0)
    .map((r) => ({
      category_code: r.category_id,
      category: r.category_name || r.category_id,
      required_level: Math.round(r.company_benchmark),
      candidate_level: Math.round(r.candidate_score),
      current_level: Math.round(r.candidate_score),
      gap: true,
      gap_magnitude: Math.abs(Math.round(r.gap)),
      gap_delta: Math.round(r.gap),
      study_topics:
        (result?.study_topics && result.study_topics[r.category_id]) || [],
    }));

  return (
    <div className="flex min-h-screen bg-[var(--page-shell-bg)] text-[#141414] selection:bg-rose-200 selection:text-black">
      <Sidebar />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header />

        <PageShell
          title="Skill Match"
          subtitle="Compare your profile against any job description"
          actions={
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowUploadZone((prev) => !prev)}
                className="gap-2 rounded-full border-neutral-200 text-xs font-semibold hover:bg-neutral-100"
              >
                <UploadCloud className="h-3.5 w-3.5" />
                <span>{showUploadZone ? "Hide Dropzone" : "Upload Different JD"}</span>
              </Button>
            </div>
          }
        >
          <div className="space-y-6">
            {/* Optional Collapsible JD Direct Upload Dropzone */}
            {showUploadZone && (
              <SpotlightCard className="p-6 rounded-2xl bg-white border border-[#E4E4E7] shadow-sm animate-fadeIn">
                <div className="flex items-center justify-between pb-3 mb-3 border-b border-neutral-100">
                  <div className="flex items-center gap-2">
                    <UploadCloud className="h-4 w-4 text-[#BE185D]" />
                    <h3 className="text-sm font-bold text-[#141414]">
                      Upload Job Description File
                    </h3>
                  </div>
                  <span className="text-[11px] text-neutral-400">
                    PDF, DOCX, or TXT
                  </span>
                </div>

                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="cursor-pointer border-2 border-dashed border-neutral-200 hover:border-black/40 rounded-xl p-6 text-center space-y-2 transition-colors bg-neutral-50/50"
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.docx,.txt"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) void handleDirectJdUpload(file);
                    }}
                  />
                  {isUploadingJd ? (
                    <div className="flex items-center justify-center gap-2 text-xs text-neutral-700 py-4">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Parsing Job Description Requirements...</span>
                    </div>
                  ) : (
                    <>
                      <FileText className="h-6 w-6 text-neutral-400 mx-auto" />
                      <p className="text-xs font-semibold text-[#141414]">
                        Click to select or drop a JD file here
                      </p>
                      <p className="text-[11px] text-neutral-400">
                        Extracts technical requirements and benchmark levels automatically.
                      </p>
                    </>
                  )}
                </div>

                {uploadError && (
                  <p className="text-xs text-rose-600 mt-2 font-medium flex items-center gap-1.5">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    <span>{uploadError}</span>
                  </p>
                )}
              </SpotlightCard>
            )}

            {/* ── 2. TWO-COLUMN INPUT ROW ───────────────────────────────────── */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Left: JD Status Card */}
              <SpotlightCard className="p-5 sm:p-6 rounded-2xl bg-white border border-[#E4E4E7] shadow-xs flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex items-center justify-between border-b border-neutral-100 pb-2.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 flex items-center gap-1.5">
                      <Briefcase className="h-3.5 w-3.5 text-[#141414]" />
                      Target Job Description
                    </span>
                    {hasJd && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        <CheckCircle2 className="h-3 w-3" />
                        Active
                      </span>
                    )}
                  </div>

                  {hasJd ? (
                    <div className="space-y-1">
                      <h3 className="text-base font-bold text-[#141414] leading-tight">
                        JD Loaded: {jdTitle}
                      </h3>
                      <p className="text-xs text-neutral-600">
                        at <span className="font-semibold">{jdCompany}</span> &bull;{" "}
                        {jdData?.skills.length || 0} required skills extracted
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-1">
                      <h3 className="text-sm font-bold text-[#141414]">
                        No JD loaded
                      </h3>
                      <p className="text-xs text-neutral-500">
                        Upload a job description to evaluate your skill readiness.
                      </p>
                    </div>
                  )}
                </div>

                <div className="pt-4 mt-2">
                  {hasJd ? (
                    <Link
                      href="/jd-analytics"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-700 hover:text-black transition"
                    >
                      <span>View Full JD Breakdown in Analytics</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  ) : (
                    <Link href="/jd-analytics">
                      <Button
                        size="sm"
                        className="w-full sm:w-auto gap-2 bg-[#141414] hover:bg-black text-white text-xs font-semibold rounded-full px-5"
                      >
                        <span>Go to JD Analytics</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Button>
                    </Link>
                  )}
                </div>
              </SpotlightCard>

              {/* Right: Profile Status Card */}
              <SpotlightCard className="p-5 sm:p-6 rounded-2xl bg-white border border-[#E4E4E7] shadow-xs flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex items-center justify-between border-b border-neutral-100 pb-2.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 flex items-center gap-1.5">
                      <User className="h-3.5 w-3.5 text-[#141414]" />
                      Candidate Identity
                    </span>
                    {hasProfile && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        <CheckCircle2 className="h-3 w-3" />
                        Calibrated
                      </span>
                    )}
                  </div>

                  {hasProfile ? (
                    <div className="space-y-1">
                      <h3 className="text-base font-bold text-[#141414] leading-tight">
                        Profile: {candidateName}
                      </h3>
                      <p className="text-xs text-neutral-600">
                        {profileData?.skills?.length || 0} verified skills &bull;{" "}
                        {profileData?.headline || "Software Engineer"}
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-1">
                      <h3 className="text-sm font-bold text-[#141414]">
                        No profile found
                      </h3>
                      <p className="text-xs text-neutral-500">
                        Upload your resume to calibrate skills and extract experience.
                      </p>
                    </div>
                  )}
                </div>

                <div className="pt-4 mt-2">
                  {hasProfile ? (
                    <Link
                      href="/profile"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-700 hover:text-black transition"
                    >
                      <span>Manage Skills in Profile Builder</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  ) : (
                    <Link href="/resume-parser">
                      <Button
                        size="sm"
                        className="w-full sm:w-auto gap-2 bg-[#141414] hover:bg-black text-white text-xs font-semibold rounded-full px-5"
                      >
                        <span>Upload Resume First</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Button>
                    </Link>
                  )}
                </div>
              </SpotlightCard>
            </div>

            {/* ── 3. RUN MATCH BUTTON ───────────────────────────────────────── */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-white border border-[#E4E4E7] shadow-xs">
              <div className="text-xs text-neutral-600 font-medium">
                {hasJd && hasProfile ? (
                  <span>
                    Ready to compute two-pass semantic alignment and 12-axis competency readiness.
                  </span>
                ) : (
                  <span className="text-amber-800 flex items-center gap-1.5">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    Please ensure both a Job Description and a Candidate Profile are loaded.
                  </span>
                )}
              </div>

              <Button
                onClick={handleManualRunMatch}
                disabled={!hasJd || !hasProfile || isMatching}
                className="gap-2 bg-[#BE185D] hover:bg-[#9D174D] text-white shadow-md shadow-pink-900/15 h-10 px-7 font-bold rounded-full transition-all duration-200 active:scale-95 cursor-pointer disabled:opacity-50 shrink-0"
              >
                {isMatching ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin text-white" />
                    <span>Computing Alignment...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    <span>Run Match</span>
                  </>
                )}
              </Button>
            </div>

            {/* Match Error Display */}
            {matchError && (
              <div className="p-4 rounded-xl border border-rose-200 bg-rose-50 text-rose-900 text-xs flex items-center justify-between gap-3 animate-fadeIn">
                <div className="flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 text-rose-600 shrink-0" />
                  <span>{matchError}</span>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleManualRunMatch}
                  className="h-7 text-xs rounded-full border-rose-300"
                >
                  <RefreshCw className="h-3 w-3 mr-1" /> Retry
                </Button>
              </div>
            )}

            {/* ── 4. RESULTS SECTIONS ───────────────────────────────────────── */}
            {result && !isMatching && (
              <div className="space-y-6 animate-fadeIn">
                {/* a. Score Summary Row: 3 cards side by side */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Card 1: Match Score */}
                  <SpotlightCard className="p-5 sm:p-6 rounded-2xl bg-white border border-[#E4E4E7] shadow-xs space-y-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 flex items-center gap-1.5">
                      <Sparkles className="h-3.5 w-3.5 text-[#141414]" />
                      Match Score
                    </span>
                    <div className="flex items-baseline gap-2.5">
                      <span className="text-3xl sm:text-4xl font-extrabold text-[#141414] tracking-tight">
                        {Math.round(result.match_score)}%
                      </span>
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-neutral-100 text-neutral-800 border border-neutral-200">
                        {result.match_label || "Alignment"}
                      </span>
                    </div>
                    <p className="text-[11px] text-neutral-400">
                      Exact & semantic skill overlap index
                    </p>
                  </SpotlightCard>

                  {/* Card 2: Readiness Score */}
                  <SpotlightCard className="p-5 sm:p-6 rounded-2xl bg-white border border-[#E4E4E7] shadow-xs space-y-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 flex items-center gap-1.5">
                      <Target className="h-3.5 w-3.5 text-[#BE185D]" />
                      Readiness Score
                    </span>
                    <div className="flex items-baseline gap-2.5">
                      <span className="text-3xl sm:text-4xl font-extrabold text-[#BE185D] tracking-tight">
                        {Math.round(result.readiness_score ?? 0)}%
                      </span>
                      {result.readiness_label && (
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-pink-50 text-pink-700 border border-pink-200">
                          {result.readiness_label}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-neutral-400">
                      Against JD required proficiency levels
                    </p>
                  </SpotlightCard>

                  {/* Card 3: Skills Matched */}
                  <SpotlightCard className="p-5 sm:p-6 rounded-2xl bg-white border border-[#E4E4E7] shadow-xs space-y-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 flex items-center gap-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                      Skills Matched
                    </span>
                    <div className="flex items-baseline gap-2.5">
                      <span className="text-3xl sm:text-4xl font-extrabold text-[#141414] tracking-tight">
                        {result.total_matched} / {result.total_jd_skills}
                      </span>
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                        {result.missing_skills.length} gaps
                      </span>
                    </div>
                    <p className="text-[11px] text-neutral-400">
                      Confirmed technical competencies
                    </p>
                  </SpotlightCard>
                </div>

                {/* b. Radar Chart: Only if radar_data is populated */}
                {result.radar_data && result.radar_data.length > 0 && (
                  <SpotlightCard className="p-6 rounded-2xl bg-white border border-[#E4E4E7] shadow-xs space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-neutral-100 pb-3 gap-2">
                      <div>
                        <h3 className="text-base font-bold text-[#141414]">
                          Your Profile vs JD Requirements
                        </h3>
                        <p className="text-xs text-neutral-500 mt-0.5">
                          12-axis RADIX competency projection calibrated directly against extracted JD expectation levels.
                        </p>
                      </div>
                      <span className="self-start sm:self-auto text-xs font-semibold px-3 py-1 rounded-full bg-neutral-100 text-neutral-800 border border-neutral-200">
                        Calibrated vs {jdCompany}
                      </span>
                    </div>

                    <div className="pt-2">
                      <ReadinessRadar
                        radarData={result.radar_data}
                        companyName={jdTitle}
                      />
                    </div>
                  </SpotlightCard>
                )}

                {/* c. Skills Breakdown: Two Columns */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
                  <MatchedSkillsList skills={result.matched_skills} />
                  <MissingSkillsList
                    skills={result.missing_skills}
                    studyTopics={result.study_topics || {}}
                  />
                </div>

                {/* d. Gap Breakdown and Study Roadmap */}
                <div className="space-y-6">
                  {gapsFromRadar.length > 0 && (
                    <GapBreakdown gaps={gapsFromRadar} />
                  )}

                  {result.missing_skills.length > 0 && (
                    <RemediationRoadmapCards
                      missingSkills={result.missing_skills}
                      studyTopics={result.study_topics || {}}
                    />
                  )}
                </div>
              </div>
            )}
          </div>
        </PageShell>
      </div>
    </div>
  );
}
