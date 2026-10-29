"use client";

import React, { useState, useEffect, useMemo } from "react";
import { CandidateProfile, CulturePreferences } from "@/types/apex";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { SkillLevelSlider } from "./SkillLevelSlider";
import { CulturePreferenceForm } from "./CulturePreferenceForm";
import { ProfileVersionBadge } from "./ProfileVersionBadge";
import {
  Save,
  Plus,
  Trash2,
  CheckCircle2,
  User,
  Award,
  Layers,
  Edit3,
  Briefcase,
  GraduationCap,
  FolderGit2,
  ChevronDown,
  ChevronUp,
  X,
  Compass,
  TrendingUp,
  Sparkles,
  ExternalLink,
} from "lucide-react";

interface ProfileFormProps {
  initialProfile?: CandidateProfile;
  onSave: (profile: CandidateProfile) => Promise<void>;
  isSaving?: boolean;
}

const CATEGORIES = [
  { id: "frontend", label: "Frontend Development", desc: "React, Next.js, Web Vitals, CSS architecture" },
  { id: "backend", label: "Backend Architecture", desc: "APIs, microservices, concurrency, Go/Python" },
  { id: "cloud_devops", label: "Cloud & DevOps", desc: "Kubernetes, Docker, Terraform, CI/CD pipelines" },
  { id: "database", label: "Database Systems", desc: "PostgreSQL, indexing, caching, SQL tuning" },
  { id: "ml_ai", label: "Machine Learning & AI", desc: "PyTorch, LLMs, embeddings, RAG architectures" },
  { id: "data_engineering", label: "Data Engineering", desc: "Spark, Kafka, data pipelines, warehousing" },
  { id: "system_design", label: "System Design & Scalability", desc: "Distributed architectures, consistency, caching" },
  { id: "security", label: "Security & Authentication", desc: "OAuth, JWT, TLS, zero-trust patterns" },
  { id: "testing_qa", label: "Testing & QA", desc: "Unit testing, integration, contract testing, e2e" },
  { id: "algorithms", label: "Algorithms & Data Structures", desc: "Problem solving, graphs, trees, DP" },
  { id: "leadership", label: "Leadership & Collaboration", desc: "Mentorship, RFCs, cross-functional ownership" },
  { id: "product_thinking", label: "Product & Business Thinking", desc: "User impact, product metrics, requirement scoping" },
];

const CULTURE_ITEMS = [
  { id: "burnout_tolerance", label: "Sprint & Crunch Tolerance", desc: "Tolerance for fast-paced sprint crunch vs predictable work-life balance" },
  { id: "remote_preference", label: "Remote vs On-Site Dynamics", desc: "1 = Strict In-Office, 10 = Fully Remote / Async-First" },
  { id: "collaboration_level", label: "Collaboration vs Solo Autonomy", desc: "Preference for pair programming & team consensus vs solo execution" },
  { id: "pace_of_work", label: "Pace of Work & Velocity", desc: "High frequency rapid shipping vs methodical multi-quarter roadmaps" },
  { id: "innovation_appetite", label: "Nascent Tech & Bleeding-Edge Appetite", desc: "Desire to test nascent tech vs battle-tested enterprise stacks" },
];

function getLevelLabel(score: number): string {
  if (score >= 9) return "Principal / Staff";
  if (score >= 8) return "Lead / Advanced";
  if (score >= 7) return "Senior";
  if (score >= 5) return "Competent";
  if (score >= 3) return "Developing";
  return "Novice";
}

interface LocalSectionItem {
  id: string;
  title: string;
  organization: string;
  dates: string;
  description: string;
  link?: string;
}

export function ProfileForm({ initialProfile, onSave, isSaving }: ProfileFormProps) {
  const { user } = useAuth();

  // Mode state: view vs edit
  const [isEditing, setIsEditing] = useState(false);
  const [showAllSkills, setShowAllSkills] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Form State
  const [headline, setHeadline] = useState(
    initialProfile?.headline ||
    (initialProfile?.preferred_roles && initialProfile.preferred_roles[0]) ||
    ""
  );
  const [summary, setSummary] = useState(initialProfile?.summary || "");
  const [skills, setSkills] = useState<Record<string, number>>(
    initialProfile?.skill_levels || {
      frontend: 7, backend: 8, cloud_devops: 6, database: 7,
      ml_ai: 5, data_engineering: 6, system_design: 7, security: 6,
      testing_qa: 7, algorithms: 7, leadership: 6, product_thinking: 7,
    }
  );
  const [culture, setCulture] = useState<CulturePreferences>(
    initialProfile?.culture_preferences || {
      burnout_tolerance: 6,
      remote_preference: 8,
      collaboration_level: 8,
      pace_of_work: 7,
      innovation_appetite: 8,
    }
  );
  const [achievements, setAchievements] = useState<string[]>(
    initialProfile?.achievements || []
  );
  const [newAchievement, setNewAchievement] = useState("");

  // Draft backup state for "Cancel" revert functionality
  const [draftHeadline, setDraftHeadline] = useState(headline);
  const [draftSummary, setDraftSummary] = useState(summary);
  const [draftSkills, setDraftSkills] = useState(skills);
  const [draftCulture, setDraftCulture] = useState(culture);
  const [draftAchievements, setDraftAchievements] = useState(achievements);

  // Sync state if initialProfile changes from query or localStorage
  useEffect(() => {
    let stored: any = null;
    try {
      const raw = localStorage.getItem("apex_profile");
      if (raw) stored = JSON.parse(raw);
    } catch {
      // ignore
    }

    const p: any = initialProfile || stored;
    if (p) {
      if (p.headline) setHeadline(p.headline);
      if (p.summary) setSummary(p.summary);
      if (p.skill_levels) setSkills(p.skill_levels);
      if (p.culture_preferences) setCulture(p.culture_preferences);
      if (p.achievements && Array.isArray(p.achievements) && p.achievements.length > 0) {
        setAchievements(p.achievements);
      }

      // Hydrate experiences from resume
      if (p.work_experience && Array.isArray(p.work_experience) && p.work_experience.length > 0) {
        setExperiences(
          p.work_experience.map((w: any, idx: number) => ({
            id: String(idx),
            title: w.title || "Software Engineer",
            organization: w.company || "",
            dates: [w.start_date, w.end_date].filter(Boolean).join(" - ") || "",
            description: w.description || "",
          }))
        );
      }

      // Hydrate education from resume
      if (p.education_details && Array.isArray(p.education_details) && p.education_details.length > 0) {
        setEducationList(
          p.education_details.map((e: any, idx: number) => ({
            id: String(idx),
            title: e.degree || "Degree",
            organization: e.institution || "",
            dates: e.graduation_year || "",
            description: e.field_of_study || "",
          }))
        );
      } else if (p.education && Array.isArray(p.education) && p.education.length > 0) {
        setEducationList(
          p.education.map((eduStr: string, idx: number) => ({
            id: String(idx),
            title: eduStr,
            organization: "",
            dates: "",
            description: "",
          }))
        );
      }

      // Hydrate projects from resume
      if (p.projects && Array.isArray(p.projects) && p.projects.length > 0) {
        setProjectsList(
          p.projects.map((proj: any, idx: number) => ({
            id: String(idx),
            title: proj.name || "Project",
            organization: Array.isArray(proj.technologies) ? proj.technologies.join(", ") : "",
            dates: "",
            description: proj.description || "",
            link: proj.link || "",
          }))
        );
      }
    }
  }, [initialProfile]);

  // TODO: Wire to backend candidate experience API once endpoint and schema are available
  const [experiences, setExperiences] = useState<LocalSectionItem[]>([]);
  // TODO: Wire to backend candidate education API once endpoint and schema are available
  const [educationList, setEducationList] = useState<LocalSectionItem[]>([]);
  // TODO: Wire to backend candidate projects API once endpoint and schema are available
  const [projectsList, setProjectsList] = useState<LocalSectionItem[]>([]);

  // Draft items for new additions
  const [newExp, setNewExp] = useState({ title: "", organization: "", dates: "", description: "" });
  const [newEdu, setNewEdu] = useState({ title: "", organization: "", dates: "", description: "" });
  const [newProj, setNewProj] = useState({ title: "", organization: "", dates: "", description: "", link: "" });

  // User display name & role derived from existing auth / profile state
  const userAny = user as any;
  let localStoredName = "";
  try {
    const raw = typeof window !== "undefined" ? localStorage.getItem("apex_profile") : null;
    if (raw) {
      const parsed = JSON.parse(raw);
      localStoredName = parsed.name || parsed.contact_info?.name || "";
    }
  } catch {
    // ignore
  }

  const userName =
    initialProfile?.name ||
    localStoredName ||
    userAny?.user_metadata?.full_name ||
    userAny?.user_metadata?.name ||
    userAny?.user_metadata?.user_name ||
    userAny?.user_metadata?.preferred_username ||
    (user?.email ? user.email.split("@")[0] : "") ||
    "Candidate";

  const userRole =
    (userAny?.user_metadata?.role as string) ||
    (userAny?.app_metadata?.role as string) ||
    "";

  const userInitials = useMemo(() => {
    if (!userName || userName === "Candidate") {
      if (user?.email) return user.email.slice(0, 2).toUpperCase();
      return "AP";
    }
    const parts = userName.trim().split(/\s+/);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return userName.slice(0, 2).toUpperCase();
  }, [userName, user?.email]);

  // Dynamic Profile Strength % derived from state
  const profilePercentage = useMemo(() => {
    let score = 0;
    if (headline) score += 20;
    if (summary) score += 20;
    if (Object.keys(skills).length > 0) score += 20;
    if (Object.keys(culture).length > 0) score += 20;
    if (achievements.length > 0) score += 20;
    return score;
  }, [headline, summary, skills, culture, achievements]);

  // Right sidebar computations: average technical score, strongest, growth
  const { avgScore, strongestCategory, growthCategory, sortedCategories } = useMemo(() => {
    const categoriesWithScores = CATEGORIES.map((c) => ({
      ...c,
      score: skills[c.id] || 5,
    }));
    const sorted = [...categoriesWithScores].sort((a, b) => b.score - a.score);
    const sum = sorted.reduce((acc, curr) => acc + curr.score, 0);
    const avg = (sum / (sorted.length || 1)).toFixed(1);

    return {
      avgScore: avg,
      strongestCategory: sorted[0],
      growthCategory: sorted[sorted.length - 1],
      sortedCategories: sorted,
    };
  }, [skills]);

  // Enter edit mode: save draft snapshot
  const handleEnterEdit = () => {
    setDraftHeadline(headline);
    setDraftSummary(summary);
    setDraftSkills({ ...skills });
    setDraftCulture({ ...culture });
    setDraftAchievements([...achievements]);
    setIsEditing(true);
  };

  // Cancel edits: restore from snapshot
  const handleCancel = () => {
    setHeadline(draftHeadline);
    setSummary(draftSummary);
    setSkills(draftSkills);
    setCulture(draftCulture);
    setAchievements(draftAchievements);
    setIsEditing(false);
  };

  // Save changes
  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setSavedSuccess(false);

    let fallbackProfile: CandidateProfile | null = null;
    try {
      const stored = localStorage.getItem("apex_profile");
      if (stored) fallbackProfile = JSON.parse(stored);
    } catch {
      // ignore
    }

    const baseProfile: Partial<CandidateProfile> = initialProfile || fallbackProfile || {};

    const payload: CandidateProfile = {
      ...baseProfile,
      candidate_id: baseProfile.candidate_id || user?.id || "demo-candidate-123e4567-e89b",
      name: baseProfile.name || localStoredName || ((user as any)?.user_metadata?.full_name as string) || "Candidate",
      email: baseProfile.email || user?.email || undefined,
      education: baseProfile.education || [],
      education_details: (baseProfile.education_details && baseProfile.education_details.length > 0)
        ? baseProfile.education_details
        : educationList.map(e => ({ degree: e.title, institution: e.organization, graduation_year: e.dates, field_of_study: e.description })),
      work_experience: (baseProfile.work_experience && baseProfile.work_experience.length > 0)
        ? baseProfile.work_experience
        : experiences.map(e => ({ title: e.title, company: e.organization, start_date: e.dates, description: e.description })),
      projects: (baseProfile.projects && baseProfile.projects.length > 0)
        ? baseProfile.projects
        : projectsList.map(p => ({ name: p.title, description: p.description, link: p.link })),
      skills: (baseProfile.skills && baseProfile.skills.length > 0) ? baseProfile.skills : (fallbackProfile?.skills || []),
      version: ((baseProfile.version || baseProfile.profile_version || 0) as number) + 1,
      profile_version: ((baseProfile.version || baseProfile.profile_version || 0) as number) + 1,
      headline,
      summary,
      skill_levels: skills,
      culture_preferences: culture,
      achievements,
    };

    try {
      localStorage.setItem("apex_profile", JSON.stringify(payload));
    } catch {
      // ignore
    }

    await onSave(payload);
    setIsEditing(false);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3500);
  };

  const handleSkillChange = (category: string, value: number) => {
    setSkills((prev) => ({ ...prev, [category]: value }));
  };

  const handleAddAchievement = () => {
    if (newAchievement.trim()) {
      setAchievements((prev) => [...prev, newAchievement.trim()]);
      setNewAchievement("");
    }
  };

  const handleRemoveAchievement = (index: number) => {
    setAchievements((prev) => prev.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-6 pb-24">
      {/* Success notification banner */}
      {savedSuccess && (
        <div className="p-4 rounded-2xl bg-neutral-100 border border-[#E4E4E7] text-[#141414] text-xs font-semibold shadow-xs flex items-center justify-between animate-fadeIn">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="h-4 w-4 text-neutral-800" />
            <span>Profile specification v{(initialProfile?.version || 1) + 1} successfully saved and calibrated!</span>
          </div>
          <span className="text-[11px] text-neutral-500 font-medium">All benchmarks refreshed</span>
        </div>
      )}

      {/* Main Grid: 2 columns on desktop (8 cols left / 4 cols right sidebar), stacks on mobile */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          {/* ── A. HERO CARD (LinkedIn Style) ─────────────────────────────────── */}
          <SpotlightCard className="bg-white border-[#E4E4E7] shadow-sm rounded-2xl overflow-visible p-0 relative">
            {/* Gradient Cover Banner with Top Rounded Clipping */}
            <div className="h-36 sm:h-48 bg-gradient-to-r from-neutral-900 via-neutral-800 to-neutral-950 rounded-t-2xl relative overflow-hidden">
              <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px]" />
              {/* Pencil icon on top-right */}
              {!isEditing && (
                <button
                  type="button"
                  onClick={handleEnterEdit}
                  className="absolute top-4 right-4 p-2 rounded-full bg-white/20 hover:bg-white/30 backdrop-blur-md text-white transition-all shadow-xs cursor-pointer z-10"
                  title="Edit profile"
                  aria-label="Edit profile"
                >
                  <Edit3 className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* Profile Info Section with Overlapping Avatar */}
            <div className="relative z-10 px-6 sm:px-8 pb-6 pt-0">
              {/* Avatar + Status Badge Row */}
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-14 sm:-mt-18 mb-5">
                {/* Large Circular Avatar: 100% visible, overlapping banner with high z-index and complete white border */}
                <div className="relative z-20 w-28 h-28 sm:w-36 sm:h-36 rounded-full border-4 border-white bg-[#141414] text-white flex items-center justify-center font-black text-2xl sm:text-4xl shadow-xl shrink-0 ring-1 ring-neutral-200/80 select-none">
                  {userInitials || "AP"}
                </div>

                {/* Profile Status Badge */}
                <div className="flex items-center gap-2 sm:mb-2">
                  <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-neutral-100 text-[#141414] border border-neutral-200 text-xs font-semibold shadow-2xs">
                    <span className="w-2 h-2 rounded-full bg-[#141414]" />
                    {profilePercentage}% Profile Status
                  </span>
                </div>
              </div>

              {/* Identity, Role & Live Headline */}
              <div className="space-y-2 mb-5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="text-2xl sm:text-3xl font-black text-[#141414] tracking-tight">
                    {userName}
                  </h1>
                  {userRole && (
                    <span className="text-xs font-bold uppercase tracking-wider text-neutral-600 bg-neutral-100 px-3 py-1 rounded-full border border-neutral-200">
                      {userRole}
                    </span>
                  )}
                </div>

                {/* Live Headline State (Updates live when editing) */}
                <p className="text-sm sm:text-base font-semibold text-neutral-800 leading-snug">
                  {headline || "Technical Professional"}
                </p>

                <p className="text-xs text-neutral-400 font-medium flex items-center gap-1.5">
                  <span>{user?.email || "Candidate"}</span>
                  <span>•</span>
                  <span>APEX Active Specification</span>
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-[#F4F4F5]">
                {!isEditing ? (
                  <>
                    <Button
                      type="button"
                      onClick={handleEnterEdit}
                      className="bg-[#141414] hover:bg-neutral-800 text-white rounded-full px-5 text-xs font-semibold gap-1.5 shadow-xs transition-all active:scale-95"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      <span>Edit profile</span>
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setShowAllSkills(!showAllSkills)}
                      className="rounded-full px-5 text-xs font-semibold border-[#E4E4E7] text-neutral-700 hover:bg-neutral-100 transition-all active:scale-95"
                    >
                      <span>Explore Competencies</span>
                    </Button>
                  </>
                ) : (
                  <Badge variant="outline" className="px-3 py-1 rounded-full text-xs font-semibold bg-neutral-100 text-[#141414] border-neutral-300">
                    Edit Mode Active
                  </Badge>
                )}
              </div>
            </div>
          </SpotlightCard>

          {/* ── B. "HEADLINE & EXECUTIVE SUMMARY" CARD (KEEP EXACT TITLE/BADGE) ── */}
          <SpotlightCard className="bg-white border-[#E4E4E7] shadow-xs p-6 space-y-4 rounded-2xl">
            <div className="flex items-center justify-between border-b border-[#E4E4E7] pb-3">
              <div className="flex items-center gap-2">
                <User className="h-4 w-4 text-[#141414]" />
                <h3 className="text-base font-bold text-[#141414] tracking-tight">Headline & Executive Summary</h3>
              </div>
              <div className="flex items-center gap-2">
                <ProfileVersionBadge version={initialProfile?.version || 1} />
                {!isEditing && (
                  <button
                    type="button"
                    onClick={handleEnterEdit}
                    className="p-1.5 text-neutral-400 hover:text-black rounded-lg hover:bg-neutral-100"
                    title="Edit summary"
                    aria-label="Edit summary"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>

            <div className="space-y-3.5">
              <div>
                <label className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400 mb-1.5 block">
                  Professional Headline
                </label>
                <Input
                  value={headline}
                  onChange={(e) => setHeadline(e.target.value)}
                  readOnly={!isEditing}
                  placeholder="e.g. Senior Software Engineer • Distributed Systems"
                  className={`bg-[#F4F4F5] border-[#E4E4E7] text-[#141414] rounded-xl transition-all ${
                    !isEditing ? "cursor-default select-text focus:ring-0 focus:border-[#E4E4E7]" : ""
                  }`}
                />
              </div>
              <div>
                <label className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400 mb-1.5 block">
                  Bio & Technical Summary
                </label>
                <textarea
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  readOnly={!isEditing}
                  rows={3}
                  className={`w-full rounded-xl border border-[#E4E4E7] bg-[#F4F4F5] px-3.5 py-2.5 text-sm text-[#141414] placeholder:text-neutral-400 leading-relaxed transition-all ${
                    !isEditing ? "cursor-default select-text focus:outline-none" : "focus:outline-none focus:ring-1 focus:ring-black"
                  }`}
                  placeholder="Highlight your domain strengths, key projects, and architecture specializations..."
                />
              </div>
            </div>
          </SpotlightCard>

          {/* ── D. SKILLS SECTION (12 Core Technical Competencies) ─────────────── */}
          <SpotlightCard className="bg-white border-[#E4E4E7] shadow-xs p-6 space-y-4 rounded-2xl">
            <div className="flex items-center justify-between border-b border-[#E4E4E7] pb-3">
              <div className="flex items-center gap-2">
                <Layers className="h-4 w-4 text-[#141414]" />
                <h3 className="text-base font-bold text-[#141414] tracking-tight">12 Core Technical Competencies</h3>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-neutral-100 text-[#141414] border border-neutral-200">
                  12 Axes
                </span>
                {!isEditing && (
                  <button
                    type="button"
                    onClick={handleEnterEdit}
                    className="p-1.5 text-neutral-400 hover:text-black rounded-lg hover:bg-neutral-100"
                    title="Edit skills"
                    aria-label="Edit skills"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* View Mode: LinkedIn-style Rows */}
            {!isEditing ? (
              <div className="space-y-4">
                <p className="text-xs text-neutral-500">
                  Calibrated competency depths used to simulate engineering bars across Google, Microsoft, Meta, and Amazon.
                </p>

                {/* Show top 3 by default, or all 12 if expanded */}
                <div className="space-y-3">
                  {(showAllSkills ? sortedCategories : sortedCategories.slice(0, 3)).map((item) => {
                    const score = skills[item.id] || 5;
                    const levelLabel = getLevelLabel(score);

                    return (
                      <div
                        key={item.id}
                        className="p-4 rounded-xl bg-neutral-50 border border-[#E4E4E7] space-y-2 hover:bg-neutral-100/60 transition-colors"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <span className="text-sm font-bold text-[#141414] block">
                              {item.label}
                            </span>
                            <span className="text-xs text-neutral-500 font-normal leading-relaxed">
                              {item.desc}
                            </span>
                          </div>
                          <span className="text-xs font-bold text-[#141414] bg-white px-2.5 py-0.5 rounded-full border border-neutral-200 shrink-0">
                            L{score} • {levelLabel}
                          </span>
                        </div>

                        {/* Thin Progress Bar */}
                        <div className="w-full bg-neutral-200 h-1.5 rounded-full overflow-hidden">
                          <div
                            className="bg-[#141414] h-full rounded-full transition-all duration-300"
                            style={{ width: `${score * 10}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Show All / Show Less Button */}
                <button
                  type="button"
                  onClick={() => setShowAllSkills(!showAllSkills)}
                  className="w-full py-2.5 px-4 rounded-xl border border-[#E4E4E7] text-xs font-semibold text-neutral-700 hover:text-black hover:bg-neutral-50 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>{showAllSkills ? "Show less ↑" : `Show all ${CATEGORIES.length} skills →`}</span>
                </button>
              </div>
            ) : (
              /* Edit Mode: Sliders */
              <div className="space-y-4">
                <p className="text-xs text-neutral-500">
                  Score yourself from 1 (Novice) to 10 (Principal). These ratings drive the Readiness Radar against top engineering benchmarks.
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {CATEGORIES.map((cat) => (
                    <SkillLevelSlider
                      key={cat.id}
                      label={cat.label}
                      description={cat.desc}
                      value={skills[cat.id] || 5}
                      onChange={(val) => handleSkillChange(cat.id, val)}
                    />
                  ))}
                </div>
              </div>
            )}
          </SpotlightCard>

          {/* ── E. WORKING STYLE SECTION (Culture & Alignment Preferences) ──── */}
          <SpotlightCard className="bg-white border-[#E4E4E7] shadow-xs p-6 space-y-4 rounded-2xl">
            <div className="flex items-center justify-between border-b border-[#E4E4E7] pb-3">
              <div className="flex items-center gap-2">
                <Compass className="h-4 w-4 text-[#141414]" />
                <h3 className="text-base font-bold text-[#141414] tracking-tight">Working Style & Culture Preferences</h3>
              </div>
              {!isEditing && (
                <button
                  type="button"
                  onClick={handleEnterEdit}
                  className="p-1.5 text-neutral-400 hover:text-black rounded-lg hover:bg-neutral-100"
                  title="Edit working style"
                  aria-label="Edit working style"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* View Mode: Progress-bar rows */}
            {!isEditing ? (
              <div className="space-y-3">
                <p className="text-xs text-neutral-500">
                  Evaluated via cosine similarity against engineering cultures (e.g. Google autonomy vs Amazon operational velocity).
                </p>

                {CULTURE_ITEMS.map((item) => {
                  const val = culture[item.id as keyof CulturePreferences] || 5;

                  return (
                    <div
                      key={item.id}
                      className="p-3.5 rounded-xl bg-neutral-50 border border-[#E4E4E7] space-y-2"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <div>
                          <span className="font-bold text-[#141414] block">{item.label}</span>
                          <span className="text-[11px] text-neutral-500">{item.desc}</span>
                        </div>
                        <span className="font-bold text-[#141414] bg-white px-2.5 py-0.5 rounded-full border border-neutral-200 shrink-0">
                          {val} / 10
                        </span>
                      </div>
                      <div className="w-full bg-neutral-200 h-1.5 rounded-full overflow-hidden">
                        <div
                          className="bg-[#141414] h-full rounded-full transition-all duration-300"
                          style={{ width: `${val * 10}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              /* Edit Mode: Culture Form Sliders */
              <CulturePreferenceForm preferences={culture} onChange={setCulture} />
            )}
          </SpotlightCard>

          {/* ── C. EXPERIENCE SECTION (LinkedIn Style List) ────────────────────── */}
          <SpotlightCard className="bg-white border-[#E4E4E7] shadow-xs p-6 space-y-4 rounded-2xl">
            <div className="flex items-center justify-between border-b border-[#E4E4E7] pb-3">
              <div className="flex items-center gap-2">
                <Briefcase className="h-4 w-4 text-[#141414]" />
                <h3 className="text-base font-bold text-[#141414] tracking-tight">Experience</h3>
              </div>
              <button
                type="button"
                onClick={handleEnterEdit}
                className="p-1.5 text-neutral-400 hover:text-black rounded-lg hover:bg-neutral-100"
                title="Edit experience"
                aria-label="Edit experience"
              >
                <Edit3 className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* List / Empty State */}
            {experiences.length === 0 ? (
              <div className="p-8 text-center rounded-xl bg-neutral-50 border border-dashed border-[#E4E4E7] space-y-1">
                <p className="text-xs font-semibold text-neutral-600">Nothing added yet</p>
                <p className="text-[11px] text-neutral-400">
                  {/* TODO: Wire to backend candidate experience API once endpoint is available */}
                  Experience records from resume parsing will appear here.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {experiences.map((exp, idx) => (
                  <div key={exp.id || idx} className="flex gap-3.5 items-start">
                    <div className="w-10 h-10 rounded-xl bg-neutral-100 border border-neutral-200 flex items-center justify-center font-bold text-sm text-[#141414] shrink-0">
                      {exp.organization ? exp.organization[0].toUpperCase() : "E"}
                    </div>
                    <div className="flex-1 space-y-1">
                      <h4 className="text-sm font-bold text-[#141414]">{exp.title}</h4>
                      <p className="text-xs text-neutral-700 font-medium">{exp.organization}</p>
                      <p className="text-[11px] text-neutral-400">{exp.dates}</p>
                      <p className="text-xs text-neutral-600 leading-relaxed">{exp.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Edit Mode Addition Controls */}
            {isEditing && (
              <div className="pt-2 border-t border-[#E4E4E7] space-y-3">
                <span className="text-[10px] uppercase font-bold text-neutral-400 block tracking-wider">
                  Add Experience Record (Draft)
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <Input
                    placeholder="Role Title (e.g. Senior Backend Engineer)"
                    value={newExp.title}
                    onChange={(e) => setNewExp({ ...newExp, title: e.target.value })}
                    className="bg-[#F4F4F5] border-[#E4E4E7] text-xs"
                  />
                  <Input
                    placeholder="Company / Organization"
                    value={newExp.organization}
                    onChange={(e) => setNewExp({ ...newExp, organization: e.target.value })}
                    className="bg-[#F4F4F5] border-[#E4E4E7] text-xs"
                  />
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    if (newExp.title) {
                      setExperiences((prev) => [...prev, { id: String(Date.now()), ...newExp }]);
                      setNewExp({ title: "", organization: "", dates: "", description: "" });
                    }
                  }}
                  className="rounded-full text-xs font-semibold border-[#E4E4E7]"
                >
                  <Plus className="h-3.5 w-3.5 mr-1" /> Add Experience Item
                </Button>
              </div>
            )}
          </SpotlightCard>

          {/* ── C. EDUCATION SECTION (LinkedIn Style List) ────────────────────── */}
          <SpotlightCard className="bg-white border-[#E4E4E7] shadow-xs p-6 space-y-4 rounded-2xl">
            <div className="flex items-center justify-between border-b border-[#E4E4E7] pb-3">
              <div className="flex items-center gap-2">
                <GraduationCap className="h-4 w-4 text-[#141414]" />
                <h3 className="text-base font-bold text-[#141414] tracking-tight">Education</h3>
              </div>
              <button
                type="button"
                onClick={handleEnterEdit}
                className="p-1.5 text-neutral-400 hover:text-black rounded-lg hover:bg-neutral-100"
                title="Edit education"
                aria-label="Edit education"
              >
                <Edit3 className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* List / Empty State */}
            {educationList.length === 0 ? (
              <div className="p-8 text-center rounded-xl bg-neutral-50 border border-dashed border-[#E4E4E7] space-y-1">
                <p className="text-xs font-semibold text-neutral-600">Nothing added yet</p>
                <p className="text-[11px] text-neutral-400">
                  {/* TODO: Wire to backend candidate education API once endpoint is available */}
                  Academic degrees and credentials will appear here.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {educationList.map((edu, idx) => (
                  <div key={edu.id || idx} className="flex gap-3.5 items-start">
                    <div className="w-10 h-10 rounded-xl bg-neutral-100 border border-neutral-200 flex items-center justify-center font-bold text-sm text-[#141414] shrink-0">
                      {edu.organization ? edu.organization[0].toUpperCase() : "U"}
                    </div>
                    <div className="flex-1 space-y-1">
                      <h4 className="text-sm font-bold text-[#141414]">{edu.title}</h4>
                      <p className="text-xs text-neutral-700 font-medium">{edu.organization}</p>
                      <p className="text-[11px] text-neutral-400">{edu.dates}</p>
                      <p className="text-xs text-neutral-600 leading-relaxed">{edu.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Edit Mode Addition Controls */}
            {isEditing && (
              <div className="pt-2 border-t border-[#E4E4E7] space-y-3">
                <span className="text-[10px] uppercase font-bold text-neutral-400 block tracking-wider">
                  Add Education Record (Draft)
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <Input
                    placeholder="Degree / Credential"
                    value={newEdu.title}
                    onChange={(e) => setNewEdu({ ...newEdu, title: e.target.value })}
                    className="bg-[#F4F4F5] border-[#E4E4E7] text-xs"
                  />
                  <Input
                    placeholder="School / University"
                    value={newEdu.organization}
                    onChange={(e) => setNewEdu({ ...newEdu, organization: e.target.value })}
                    className="bg-[#F4F4F5] border-[#E4E4E7] text-xs"
                  />
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    if (newEdu.title) {
                      setEducationList((prev) => [...prev, { id: String(Date.now()), ...newEdu }]);
                      setNewEdu({ title: "", organization: "", dates: "", description: "" });
                    }
                  }}
                  className="rounded-full text-xs font-semibold border-[#E4E4E7]"
                >
                  <Plus className="h-3.5 w-3.5 mr-1" /> Add Education Item
                </Button>
              </div>
            )}
          </SpotlightCard>

          {/* ── C. PROJECTS SECTION (LinkedIn Style List) ─────────────────────── */}
          <SpotlightCard className="bg-white border-[#E4E4E7] shadow-xs p-6 space-y-4 rounded-2xl">
            <div className="flex items-center justify-between border-b border-[#E4E4E7] pb-3">
              <div className="flex items-center gap-2">
                <FolderGit2 className="h-4 w-4 text-[#141414]" />
                <h3 className="text-base font-bold text-[#141414] tracking-tight">Featured Technical Projects</h3>
              </div>
              <button
                type="button"
                onClick={handleEnterEdit}
                className="p-1.5 text-neutral-400 hover:text-black rounded-lg hover:bg-neutral-100"
                title="Edit projects"
                aria-label="Edit projects"
              >
                <Edit3 className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* List / Empty State */}
            {projectsList.length === 0 ? (
              <div className="p-8 text-center rounded-xl bg-neutral-50 border border-dashed border-[#E4E4E7] space-y-1">
                <p className="text-xs font-semibold text-neutral-600">Nothing added yet</p>
                <p className="text-[11px] text-neutral-400">
                  {/* TODO: Wire to backend candidate projects API once endpoint is available */}
                  Production repositories and featured architectures will appear here.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {projectsList.map((proj, idx) => (
                  <div key={proj.id || idx} className="flex gap-3.5 items-start">
                    <div className="w-10 h-10 rounded-xl bg-neutral-100 border border-neutral-200 flex items-center justify-center font-bold text-sm text-[#141414] shrink-0">
                      <FolderGit2 className="h-4 w-4 text-neutral-700" />
                    </div>
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center justify-between">
                        <h4 className="text-sm font-bold text-[#141414]">{proj.title}</h4>
                        {proj.link && (
                          <a
                            href={proj.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-neutral-600 hover:text-black flex items-center gap-1 font-medium"
                          >
                            <span>View project</span>
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                      </div>
                      <p className="text-xs text-neutral-600 leading-relaxed">{proj.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Edit Mode Addition Controls */}
            {isEditing && (
              <div className="pt-2 border-t border-[#E4E4E7] space-y-3">
                <span className="text-[10px] uppercase font-bold text-neutral-400 block tracking-wider">
                  Add Project Record (Draft)
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <Input
                    placeholder="Project Name"
                    value={newProj.title}
                    onChange={(e) => setNewProj({ ...newProj, title: e.target.value })}
                    className="bg-[#F4F4F5] border-[#E4E4E7] text-xs"
                  />
                  <Input
                    placeholder="Repository / Architecture URL"
                    value={newProj.link}
                    onChange={(e) => setNewProj({ ...newProj, link: e.target.value })}
                    className="bg-[#F4F4F5] border-[#E4E4E7] text-xs"
                  />
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    if (newProj.title) {
                      setProjectsList((prev) => [...prev, { id: String(Date.now()), ...newProj }]);
                      setNewProj({ title: "", organization: "", dates: "", description: "", link: "" });
                    }
                  }}
                  className="rounded-full text-xs font-semibold border-[#E4E4E7]"
                >
                  <Plus className="h-3.5 w-3.5 mr-1" /> Add Project Item
                </Button>
              </div>
            )}
          </SpotlightCard>

          {/* ── VERIFIED ACHIEVEMENTS (Existing Data Contract) ─────────────────── */}
          <SpotlightCard className="bg-white border-[#E4E4E7] shadow-xs p-6 space-y-4 rounded-2xl">
            <div className="flex items-center justify-between border-b border-[#E4E4E7] pb-3">
              <div className="flex items-center gap-2">
                <Award className="h-4 w-4 text-[#141414]" />
                <h3 className="text-base font-bold text-[#141414] tracking-tight">Verified Career Highlights & Key Achievements</h3>
              </div>
              {!isEditing && (
                <button
                  type="button"
                  onClick={handleEnterEdit}
                  className="p-1.5 text-neutral-400 hover:text-black rounded-lg hover:bg-neutral-100"
                  title="Edit achievements"
                  aria-label="Edit achievements"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* In Edit Mode: Addition Input */}
            {isEditing && (
              <div className="flex gap-2">
                <Input
                  value={newAchievement}
                  onChange={(e) => setNewAchievement(e.target.value)}
                  placeholder="e.g. Architected Kubernetes cluster supporting 50k DAU with zero SLA breaches..."
                  className="bg-[#F4F4F5] border-[#E4E4E7] text-[#141414] rounded-xl text-xs"
                />
                <Button
                  type="button"
                  onClick={handleAddAchievement}
                  variant="outline"
                  className="shrink-0 font-semibold rounded-full border-[#E4E4E7] hover:bg-neutral-100 text-xs"
                >
                  <Plus className="h-4 w-4 mr-1" /> Add
                </Button>
              </div>
            )}

            {/* List of achievements */}
            <div className="space-y-2 pt-1">
              {achievements.length === 0 ? (
                <p className="text-xs text-neutral-400 italic">No accomplishments logged yet.</p>
              ) : (
                achievements.map((item, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3.5 rounded-xl bg-neutral-50 border border-neutral-200/80 text-xs text-[#141414] font-medium"
                  >
                    <span>• {item}</span>
                    {isEditing && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => handleRemoveAchievement(index)}
                        className="text-neutral-400 hover:text-black hover:bg-neutral-200 h-7 w-7 p-0 rounded-full"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    )}
                  </div>
                ))
              )}
            </div>
          </SpotlightCard>
        </div>

        {/* ── F. RIGHT SIDEBAR (Desktop only, stacks on mobile) ──────────────── */}
        <div className="lg:col-span-4 space-y-6">
          {/* Profile Strength Card (Computed strictly from existing scores) */}
          <SpotlightCard className="bg-white border-[#E4E4E7] shadow-xs p-6 space-y-4 rounded-2xl">
            <div className="flex items-center justify-between border-b border-[#E4E4E7] pb-3">
              <span className="text-xs font-bold text-[#141414] uppercase tracking-wider flex items-center gap-1.5">
                <TrendingUp className="h-4 w-4 text-[#141414]" /> Profile Status
              </span>
              <span className="text-xs font-black text-[#141414] bg-neutral-100 px-2.5 py-0.5 rounded-full border border-neutral-200">
                {profilePercentage}% Complete
              </span>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3 bg-neutral-50 rounded-xl border border-[#E4E4E7] space-y-1">
                <span className="text-[10px] uppercase font-bold text-neutral-400 tracking-wider block">
                  Average Technical Depth
                </span>
                <span className="text-xl font-black text-[#141414] block">
                  {avgScore} / 10
                </span>
                <span className="text-[11px] text-neutral-500">
                  Across all 12 RADIX competency axes
                </span>
              </div>

              {strongestCategory && (
                <div className="p-3 bg-neutral-50 rounded-xl border border-[#E4E4E7] space-y-1">
                  <span className="text-[10px] uppercase font-bold text-neutral-400 tracking-wider block">
                    Strongest Discipline
                  </span>
                  <span className="font-bold text-[#141414] block">
                    {strongestCategory.label} (L{strongestCategory.score})
                  </span>
                  <span className="text-[11px] text-neutral-500">
                    Highest calibrated competency rating
                  </span>
                </div>
              )}

              {growthCategory && (
                <div className="p-3 bg-neutral-50 rounded-xl border border-[#E4E4E7] space-y-1">
                  <span className="text-[10px] uppercase font-bold text-neutral-400 tracking-wider block">
                    Remediation Growth Area
                  </span>
                  <span className="font-bold text-neutral-800 block">
                    {growthCategory.label} (L{growthCategory.score})
                  </span>
                  <span className="text-[11px] text-neutral-500">
                    Recommended target for benchmark elevation
                  </span>
                </div>
              )}
            </div>
          </SpotlightCard>

          {/* Top Skills Chips (Top 5 Competencies strictly computed from scores) */}
          <SpotlightCard className="bg-white border-[#E4E4E7] shadow-xs p-6 space-y-4 rounded-2xl">
            <div className="flex items-center justify-between border-b border-[#E4E4E7] pb-3">
              <span className="text-xs font-bold text-[#141414] uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="h-4 w-4 text-[#141414]" /> Top 5 Competencies
              </span>
              <span className="text-[10px] text-neutral-400 font-semibold">Ranked</span>
            </div>

            <div className="space-y-2">
              {sortedCategories.slice(0, 5).map((item, idx) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-neutral-50 border border-neutral-200/80 text-xs"
                >
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-neutral-200 text-neutral-800 font-bold text-[10px] flex items-center justify-center">
                      {idx + 1}
                    </span>
                    <span className="font-semibold text-[#141414]">{item.label}</span>
                  </div>
                  <span className="font-bold text-[#141414] bg-white px-2 py-0.5 rounded-full border border-neutral-200 text-[11px]">
                    L{item.score}
                  </span>
                </div>
              ))}
            </div>
          </SpotlightCard>
        </div>
      </div>

      {/* ── G. STICKY BOTTOM BAR (Appears during Edit Mode) ─────────────────── */}
      {isEditing && (
        <div className="fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E4E4E7] p-4 shadow-lg animate-fadeIn">
          <div className="max-w-6xl mx-auto flex items-center justify-between px-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-neutral-600">
              <span className="w-2 h-2 rounded-full bg-[#141414] animate-pulse" />
              <span>Editing Profile Specification</span>
            </div>
            <div className="flex items-center gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={handleCancel}
                disabled={isSaving}
                className="rounded-full px-5 text-xs font-semibold border-[#E4E4E7] hover:bg-neutral-100"
              >
                Cancel
              </Button>
              <Button
                type="button"
                onClick={() => handleSave()}
                disabled={isSaving}
                className="bg-[#141414] hover:bg-neutral-800 text-white rounded-full px-6 text-xs font-semibold gap-2 shadow-xs"
              >
                <Save className="h-4 w-4" />
                {isSaving ? "Saving Version..." : "Save changes"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
