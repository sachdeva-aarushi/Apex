"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { CandidateProfile, CulturePreferences, Skill } from "@/types/apex";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { SkillLevelSlider } from "./SkillLevelSlider";
import { CulturePreferenceForm } from "./CulturePreferenceForm";
import { CompanyLogo } from "@/components/talent-check/CompanyLogo";
import { cn } from "@/lib/utils";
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
  Compass,
  TrendingUp,
  Sparkles,
  ExternalLink,
  ShieldCheck,
  Check,
  Copy,
  ArrowRight,
  Code2,
  Flame,
  Globe2,
  Cpu,
  BarChart3,
  Download,
  Share2,
  MessageSquare,
  Repeat,
  Tv,
  Users2,
  Star,
  Shield,
  Medal,
  Terminal,
  MapPin,
  Calendar,
  Building2,
  X,
} from "lucide-react";

interface ProfileFormProps {
  initialProfile?: CandidateProfile;
  onSave: (profile: CandidateProfile) => Promise<void>;
  isSaving?: boolean;
}

const CATEGORIES = [
  { id: "frontend", label: "Frontend Development", desc: "React, Next.js, Web Vitals, TypeScript, responsive architecture" },
  { id: "backend", label: "Backend Architecture", desc: "Distributed APIs, microservices, concurrency, Go/Python/Node" },
  { id: "cloud_devops", label: "Cloud & DevOps", desc: "Kubernetes, Docker, Terraform, AWS/GCP, CI/CD automated release" },
  { id: "database", label: "Database Systems", desc: "PostgreSQL, distributed SQL, indexing, caching & connection pooling" },
  { id: "ml_ai", label: "Machine Learning & AI", desc: "PyTorch, LLMs, fine-tuning, embeddings, vector indexing & RAG" },
  { id: "data_engineering", label: "Data Engineering", desc: "Spark, Kafka, data lakehouses, streaming pipelines & DBT" },
  { id: "system_design", label: "System Design & Scalability", desc: "Distributed architectures, consistency, CAP theorem, caching" },
  { id: "security", label: "Security & Authentication", desc: "OAuth 2.0, JWT, TLS, RBAC, zero-trust vulnerability remediation" },
  { id: "testing_qa", label: "Testing & QA", desc: "Unit testing, contract tests, integration suites, e2e Playwright" },
  { id: "algorithms", label: "Algorithms & Data Structures", desc: "Complex problem solving, graphs, trees, dynamic programming" },
  { id: "leadership", label: "Leadership & Collaboration", desc: "Mentorship, technical RFCs, sprint planning, cross-team alignment" },
  { id: "product_thinking", label: "Product & Business Impact", desc: "User metrics, ROI, trade-off analysis, feature scoping" },
];

const CULTURE_ITEMS = [
  { id: "burnout_tolerance", label: "Sprint & Velocity Tolerance", desc: "Fast-paced sprint crunch vs predictable sustainable rhythm" },
  { id: "remote_preference", label: "Workplace Dynamics", desc: "1 = Strict In-Office, 10 = Fully Remote / Async-First" },
  { id: "collaboration_level", label: "Autonomy vs Consensus", desc: "Preference for pair programming & team review vs solo execution" },
  { id: "pace_of_work", label: "Release Cadence", desc: "Continuous daily deployments vs multi-quarter milestone roadmaps" },
  { id: "innovation_appetite", label: "Bleeding-Edge Tech Appetite", desc: "Nascent experimental stacks vs battle-tested enterprise tools" },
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

  // Prevent SSR hydration mismatch
  const [mounted, setMounted] = useState(false);

  // Mode state: view vs edit
  const [isEditing, setIsEditing] = useState(false);
  const [showAllSkills, setShowAllSkills] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [copiedId, setCopiedId] = useState(false);
  const [activeTab, setActiveTab] = useState<"profile" | "skills" | "experience" | "education" | "projects" | "achievements" | "culture">("profile");

  // Dynamic candidate data states
  const [userName, setUserName] = useState<string>(initialProfile?.name || "Candidate");
  const [headline, setHeadline] = useState(
    initialProfile?.headline ||
    (initialProfile?.preferred_roles && initialProfile.preferred_roles[0]) ||
    ""
  );
  const [summary, setSummary] = useState(initialProfile?.summary || "");
  const [userLocation, setUserLocation] = useState(initialProfile?.location || "Remote");
  const [skillsList, setSkillsList] = useState<Skill[]>(initialProfile?.skills || []);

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

  const [experiences, setExperiences] = useState<LocalSectionItem[]>([]);
  const [educationList, setEducationList] = useState<LocalSectionItem[]>([]);
  const [projectsList, setProjectsList] = useState<LocalSectionItem[]>([]);

  // About interactive edit states
  const [newOrgTag, setNewOrgTag] = useState("");
  const [newExpertiseTag, setNewExpertiseTag] = useState("");
  const [newTechTag, setNewTechTag] = useState("");
  const [customTechStack, setCustomTechStack] = useState<string[]>([]);

  // Draft backup state for Cancel revert functionality
  const [draftUserName, setDraftUserName] = useState(userName);
  const [draftHeadline, setDraftHeadline] = useState(headline);
  const [draftSummary, setDraftSummary] = useState(summary);
  const [draftSkills, setDraftSkills] = useState(skills);
  const [draftSkillsList, setDraftSkillsList] = useState(skillsList);
  const [draftExperiences, setDraftExperiences] = useState(experiences);
  const [draftEducationList, setDraftEducationList] = useState(educationList);
  const [draftCulture, setDraftCulture] = useState(culture);
  const [draftAchievements, setDraftAchievements] = useState(achievements);

  // Hydrate client-side state safely after mounting to eliminate SSR hydration mismatch
  useEffect(() => {
    setMounted(true);

    let stored: any = null;
    try {
      const raw = localStorage.getItem("apex_profile");
      if (raw) stored = JSON.parse(raw);
    } catch {
      // ignore
    }

    const p: any = initialProfile || stored;
    if (p) {
      if (p.name) setUserName(p.name);
      else if (p.contact_info?.name) setUserName(p.contact_info.name);
      else if (user?.user_metadata?.full_name) setUserName(user.user_metadata.full_name);
      else if (user?.email) setUserName(user.email.split("@")[0]);

      if (p.location) setUserLocation(p.location);
      else if (p.contact_info?.location) setUserLocation(p.contact_info.location);

      if (p.headline) setHeadline(p.headline);
      if (p.summary) setSummary(p.summary);
      if (p.skills && Array.isArray(p.skills)) setSkillsList(p.skills);
      if (p.skill_levels) setSkills(p.skill_levels);
      if (p.culture_preferences) setCulture(p.culture_preferences);
      if (p.achievements && Array.isArray(p.achievements)) setAchievements(p.achievements);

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
  }, [initialProfile, user]);

  // Derived user handle & initials
  const userHandle = useMemo(() => {
    return userName.toLowerCase().replace(/[^a-z0-9]/g, "") || "candidate";
  }, [userName]);

  const userInitials = useMemo(() => {
    const trimmed = userName.trim();
    if (!trimmed || trimmed === "Candidate") return "AP";
    const parts = trimmed.split(/\s+/);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return trimmed.slice(0, 2).toUpperCase();
  }, [userName]);

  const candidateIdString = useMemo(() => {
    return initialProfile?.candidate_id || user?.id || "demo-candidate-123e4567-e89b";
  }, [initialProfile?.candidate_id, user?.id]);

  // Dynamic Profile Strength %
  const profilePercentage = useMemo(() => {
    let score = 0;
    if (headline) score += 20;
    if (summary) score += 20;
    if (Object.keys(skills).length > 0) score += 20;
    if (Object.keys(culture).length > 0) score += 20;
    if (achievements.length > 0) score += 20;
    return score;
  }, [headline, summary, skills, culture, achievements]);

  // Ranked skills calculation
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

  // Dynamic company list from actual experiences
  const dynamicCompanies = useMemo(() => {
    const orgs = experiences.map((e) => e.organization).filter(Boolean);
    return Array.from(new Set(orgs));
  }, [experiences]);

  // Dynamic expertise list from actual skills or categories
  const dynamicExpertise = useMemo(() => {
    if (skillsList && skillsList.length > 0) {
      return skillsList.slice(0, 8).map((s) => s.name);
    }
    return sortedCategories.slice(0, 8).map((c) => c.label);
  }, [skillsList, sortedCategories]);

  // Dynamic tech stack from projects, skills, and custom additions
  const dynamicTechStack = useMemo(() => {
    const set = new Set<string>();
    skillsList.forEach((s) => set.add(s.name));
    projectsList.forEach((p) => {
      if (p.organization) {
        p.organization.split(",").forEach((t) => set.add(t.trim()));
      }
    });
    customTechStack.forEach((t) => set.add(t));
    const arr = Array.from(set).filter(Boolean);
    if (arr.length > 0) return arr.slice(0, 14);
    return ["TypeScript", "Next.js", "Python", "SQL", "Docker", "PostgreSQL"];
  }, [skillsList, projectsList, customTechStack]);

  // Dynamic signal score
  const dynamicSignalScore = useMemo(() => {
    const sCount = skillsList.length || Object.keys(skills).length;
    const eCount = experiences.length;
    const pCount = projectsList.length;
    const aCount = achievements.length;
    const computed = (sCount * 120) + (eCount * 450) + (pCount * 300) + (aCount * 200) + 1200;
    return computed.toLocaleString();
  }, [skillsList.length, skills, experiences.length, projectsList.length, achievements.length]);

  const handleEnterEdit = () => {
    setDraftUserName(userName);
    setDraftHeadline(headline);
    setDraftSummary(summary);
    setDraftSkills({ ...skills });
    setDraftSkillsList([...skillsList]);
    setDraftExperiences([...experiences]);
    setDraftEducationList([...educationList]);
    setDraftCulture({ ...culture });
    setDraftAchievements([...achievements]);
    setIsEditing(true);
  };

  const handleCancel = () => {
    setUserName(draftUserName);
    setHeadline(draftHeadline);
    setSummary(draftSummary);
    setSkills(draftSkills);
    setSkillsList(draftSkillsList);
    setExperiences(draftExperiences);
    setEducationList(draftEducationList);
    setCulture(draftCulture);
    setAchievements(draftAchievements);
    setIsEditing(false);
  };

  // Education item handlers
  const handleAddEducation = () => {
    setEducationList((prev) => [
      ...prev,
      {
        id: String(Date.now()),
        title: "",
        organization: "",
        dates: "",
        description: "",
      },
    ]);
  };

  const handleUpdateEducation = (id: string, field: keyof LocalSectionItem, value: string) => {
    setEducationList((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: value } : item))
    );
  };

  const handleRemoveEducation = (id: string) => {
    setEducationList((prev) => prev.filter((item) => item.id !== id));
  };

  // Interactive About section tag handlers
  const handleAddOrganization = () => {
    const org = newOrgTag.trim();
    if (!org) return;
    if (!dynamicCompanies.some((c) => c.toLowerCase() === org.toLowerCase())) {
      setExperiences((prev) => [
        ...prev,
        {
          id: String(Date.now()),
          title: "Senior Professional",
          organization: org,
          dates: "Present",
          description: "",
        },
      ]);
    }
    setNewOrgTag("");
  };

  const handleRemoveOrganization = (orgToRemove: string) => {
    setExperiences((prev) => prev.filter((e) => e.organization.toLowerCase() !== orgToRemove.toLowerCase()));
  };

  const handleAddExpertise = () => {
    const tag = newExpertiseTag.trim();
    if (!tag) return;
    const currentNames = dynamicExpertise;
    if (!currentNames.some((n) => n.toLowerCase() === tag.toLowerCase())) {
      const newSkillItem: Skill = {
        name: tag,
        category: "technical",
        years_experience: 3,
        verified: true,
        last_used: new Date().getFullYear().toString(),
      };
      if (skillsList.length === 0) {
        const initialSkills: Skill[] = currentNames.map((name) => ({
          name,
          category: "technical",
          years_experience: 3,
          verified: true,
          last_used: new Date().getFullYear().toString(),
        }));
        setSkillsList([...initialSkills, newSkillItem]);
      } else {
        setSkillsList((prev) => [...prev, newSkillItem]);
      }
    }
    setNewExpertiseTag("");
  };

  const handleRemoveExpertise = (tagToRemove: string) => {
    const currentNames = dynamicExpertise;
    if (skillsList.length === 0) {
      const filtered = currentNames
        .filter((n) => n.toLowerCase() !== tagToRemove.toLowerCase())
        .map((name) => ({
          name,
          category: "technical",
          years_experience: 3,
          verified: true,
          last_used: new Date().getFullYear().toString(),
        }));
      setSkillsList(filtered);
    } else {
      setSkillsList((prev) => prev.filter((s) => s.name.toLowerCase() !== tagToRemove.toLowerCase()));
    }
  };

  const handleAddTech = () => {
    const tag = newTechTag.trim();
    if (!tag) return;
    if (!dynamicTechStack.some((t) => t.toLowerCase() === tag.toLowerCase())) {
      setCustomTechStack((prev) => [...prev, tag]);
      setSkillsList((prev) => [
        ...prev,
        {
          name: tag,
          category: "technical",
          years_experience: 2,
          verified: true,
          last_used: new Date().getFullYear().toString(),
        },
      ]);
    }
    setNewTechTag("");
  };

  const handleRemoveTech = (techToRemove: string) => {
    setCustomTechStack((prev) => prev.filter((t) => t.toLowerCase() !== techToRemove.toLowerCase()));
    setSkillsList((prev) => prev.filter((s) => s.name.toLowerCase() !== techToRemove.toLowerCase()));
  };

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
      name: userName,
      email: baseProfile.email || user?.email || undefined,
      location: userLocation,
      education: educationList.length > 0
        ? educationList.map((e) => e.title).filter(Boolean)
        : (baseProfile.education || []),
      education_details: educationList.length > 0
        ? educationList.map((e) => ({ degree: e.title, institution: e.organization, graduation_year: e.dates, field_of_study: e.description }))
        : (baseProfile.education_details || []),
      work_experience: experiences.length > 0
        ? experiences.map((e) => ({ title: e.title, company: e.organization, start_date: e.dates, description: e.description }))
        : (baseProfile.work_experience || []),
      projects: (baseProfile.projects && baseProfile.projects.length > 0)
        ? baseProfile.projects
        : projectsList.map((p) => ({ name: p.title, description: p.description, link: p.link })),
      skills: skillsList.length > 0
        ? skillsList
        : ((baseProfile.skills && baseProfile.skills.length > 0) ? baseProfile.skills : (fallbackProfile?.skills || [])),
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

  const handleCopyId = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(candidateIdString);
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 2000);
    }
  };

  const handleExportJSON = () => {
    let activeData: any = initialProfile;
    try {
      const stored = localStorage.getItem("apex_profile");
      if (stored) activeData = JSON.parse(stored);
    } catch {
      // ignore
    }
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(activeData || { name: userName, headline, skills, culture }, null, 2));
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `apex_profile_${userHandle}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="space-y-6 pb-24">
      {/* Success notification banner */}
      {savedSuccess && (
        <div className="p-4 rounded-2xl bg-neutral-900 text-white border border-neutral-800 text-xs font-semibold shadow-lg flex items-center justify-between animate-fadeIn">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            <span>Profile specification v{(initialProfile?.version || 1) + 1} successfully saved and calibrated!</span>
          </div>
          <span className="text-[11px] text-neutral-400 font-medium">All benchmarks refreshed</span>
        </div>
      )}

      {/* ── TOP HERO CONTAINER: SHOWWCASE / TWITTER STYLE CLEAN ARCHITECTURE ── */}
      <div className="bg-white rounded-2xl border border-neutral-200/90 shadow-xs overflow-hidden">
        {/* Cover Banner with "Our reality is your future." */}
        <div className="relative h-48 sm:h-60 w-full overflow-hidden bg-black border-b border-neutral-800">
          <div
            className="absolute inset-0 bg-cover bg-center transition-transform duration-700 hover:scale-[1.02]"
            style={{ backgroundImage: "url('/images/profile-banner.jpg')" }}
          />
          {/* Subtle gradient vignette */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20 pointer-events-none" />

          {/* Quick status pill top right */}
          <div className="absolute top-4 right-4 z-10">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-black/60 backdrop-blur-md text-white border border-white/20 text-xs font-semibold shadow-md">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>{profilePercentage}% Calibrated</span>
            </span>
          </div>
        </div>

        {/* Centered Identity Block with Overlapping Centered Avatar */}
        <div className="px-6 pb-6 pt-0 flex flex-col items-center text-center">
          {/* Centered Avatar */}
          <div className="-mt-14 sm:-mt-18 relative z-20">
            <div className="w-28 h-28 sm:w-36 sm:h-36 rounded-full border-4 border-white bg-[#141414] text-white flex items-center justify-center font-extrabold text-2xl sm:text-4xl shadow-md ring-1 ring-neutral-200/90 select-none overflow-hidden">
              <span suppressHydrationWarning>{userInitials}</span>
            </div>
            {/* Emerald active verification pulse dot */}
            <span
              className="absolute bottom-1 right-2 w-5 h-5 rounded-full bg-emerald-500 border-2 border-white shadow-xs"
              title="Verified Candidate Active"
            />
          </div>

          {/* Candidate Full Name */}
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#111827] tracking-tight mt-3" suppressHydrationWarning>
            {userName}
          </h1>

          {/* Bio / Professional Headline */}
          <p className="text-xs sm:text-sm text-neutral-600 max-w-xl text-center mt-1.5 leading-relaxed font-normal">
            {headline || "Engineering Professional • Calibrated RADIX Technical Competencies"}
          </p>

          {/* Metadata Row */}
          <p className="text-xs text-neutral-400 mt-2 flex flex-wrap items-center justify-center gap-2 font-medium">
            <span className="text-neutral-600 font-semibold" suppressHydrationWarning>@{userHandle}</span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <MapPin className="h-3 w-3 text-neutral-400" />
              <span suppressHydrationWarning>{userLocation}</span>
            </span>
            <span>•</span>
            <span className="text-emerald-700 font-semibold flex items-center gap-1">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" /> Verified Candidate
            </span>
          </p>

          {/* Dynamic Stats Row: Real Candidate Metrics */}
          <div className="flex items-center justify-center gap-6 sm:gap-8 mt-4 py-1 text-xs">
            <div className="text-center">
              <span className="font-extrabold text-[#111827] text-sm sm:text-base block">
                {skillsList.length || Object.keys(skills).length}
              </span>
              <span className="text-neutral-500 text-[11px] font-medium">Indexed Skills</span>
            </div>
            <div className="h-7 w-px bg-neutral-200" />
            <div className="text-center">
              <span className="font-extrabold text-[#111827] text-sm sm:text-base block">
                {profilePercentage}%
              </span>
              <span className="text-neutral-500 text-[11px] font-medium">Readiness Index</span>
            </div>
            <div className="h-7 w-px bg-neutral-200" />
            <div className="text-center">
              <span className="font-extrabold text-[#111827] text-sm sm:text-base block">{avgScore} / 10</span>
              <span className="text-neutral-500 text-[11px] font-medium">Avg RADIX Depth</span>
            </div>
          </div>

          {/* Action Buttons Row */}
          <div className="flex items-center justify-center gap-2.5 mt-5">
            {!isEditing ? (
              <>
                <Button
                  type="button"
                  onClick={handleEnterEdit}
                  className="bg-[#00B4D8] hover:bg-[#0096B4] text-white rounded-full px-6 text-xs font-bold shadow-xs h-9 cursor-pointer transition-all active:scale-95"
                >
                  <Edit3 className="h-3.5 w-3.5 mr-1" />
                  <span>Edit Profile</span>
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  onClick={handleExportJSON}
                  className="rounded-full px-5 text-xs font-semibold border-neutral-300 text-neutral-700 hover:bg-neutral-100 h-9 transition-all active:scale-95 cursor-pointer bg-white"
                >
                  <Download className="h-3.5 w-3.5 mr-1 text-neutral-500" />
                  <span>Export JSON</span>
                </Button>

                <button
                  type="button"
                  onClick={handleCopyId}
                  className="w-9 h-9 rounded-full border border-neutral-300 bg-white hover:bg-neutral-100 flex items-center justify-center text-neutral-600 transition-all cursor-pointer shadow-2xs"
                  title="Copy Candidate ID"
                >
                  {copiedId ? <Check className="h-4 w-4 text-emerald-600" /> : <span className="font-black text-xs">•••</span>}
                </button>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  onClick={() => handleSave()}
                  disabled={isSaving}
                  className="bg-[#141414] hover:bg-neutral-800 text-white rounded-full px-6 text-xs font-bold shadow-xs h-9"
                >
                  <Save className="h-3.5 w-3.5 mr-1" />
                  <span>{isSaving ? "Saving..." : "Save Changes"}</span>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleCancel}
                  className="rounded-full px-5 text-xs font-semibold border-neutral-300 text-neutral-700 hover:bg-neutral-100 h-9"
                >
                  Cancel
                </Button>
              </div>
            )}
          </div>

          {/* Centered Tab Navigation Bar */}
          <div className="flex items-center justify-center gap-6 sm:gap-10 border-b border-neutral-200 w-full mt-7 text-xs font-semibold">
            {[
              { id: "profile", label: "Profile" },
              { id: "skills", label: "Competencies" },
              { id: "experience", label: "Experience" },
              { id: "education", label: "Education" },
              { id: "projects", label: "Projects" },
              { id: "achievements", label: "Achievements & Features" },
              { id: "culture", label: "Culture & DNA" },
            ].map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id as any)}
                  className={cn(
                    "pb-3.5 px-2 transition-all relative cursor-pointer",
                    isActive
                      ? "text-[#111827] font-bold border-b-2 border-[#111827] -mb-px"
                      : "text-neutral-500 hover:text-neutral-900 font-medium"
                  )}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* ── TWO-COLUMN MAIN CONTENT ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column (8 cols ~ 67%) */}
        <div className="lg:col-span-8 space-y-6">
          {/* ── 1. ABOUT CARD ──────────────────────────────────────────────── */}
          {activeTab === "profile" && (
            <div className="bg-white rounded-2xl border border-neutral-200/90 shadow-xs p-6 space-y-6">
              {/* Header with Title and Edit/Save Actions */}
              <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
                <div className="flex items-center gap-2">
                  <h2 className="text-base font-bold text-[#111827] tracking-tight">About</h2>
                  {isEditing && (
                    <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                      Edit Mode
                    </span>
                  )}
                </div>
                {!isEditing ? (
                  <button
                    type="button"
                    onClick={handleEnterEdit}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold text-neutral-600 hover:text-black rounded-lg hover:bg-neutral-100 transition-colors border border-transparent hover:border-neutral-200"
                    title="Edit summary & details"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    <span>Edit</span>
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleCancel}
                      className="text-xs px-2.5 py-1 text-neutral-500 hover:text-neutral-900 rounded-lg hover:bg-neutral-100 font-medium transition-colors"
                    >
                      Cancel
                    </button>
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => handleSave()}
                      disabled={isSaving}
                      className="h-7 px-3 text-xs bg-neutral-900 hover:bg-black text-white font-semibold rounded-lg shadow-2xs gap-1.5"
                    >
                      <Save className="h-3.5 w-3.5" />
                      Save
                    </Button>
                  </div>
                )}
              </div>

              {/* Bio Narrative Section */}
              {!isEditing ? (
                <div className="space-y-2 text-xs sm:text-sm text-neutral-700 leading-relaxed font-normal">
                  <p className="font-semibold text-neutral-900">
                    Hi 👋,
                  </p>
                  <p>
                    I&apos;m <span className="font-semibold text-[#111827]" suppressHydrationWarning>{userName}</span> — {headline || "Engineering Professional"}.
                  </p>
                  <p className="text-neutral-600 whitespace-pre-line">
                    {summary || "Experienced in building scalable production architectures, distributed systems, and modern software applications."}
                  </p>
                </div>
              ) : (
                <div className="space-y-4 bg-neutral-50/60 p-4 rounded-xl border border-neutral-200/80">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[11px] font-bold uppercase tracking-wider text-neutral-600 block">
                        Full Name
                      </label>
                      <Input
                        value={userName}
                        onChange={(e) => setUserName(e.target.value)}
                        placeholder="Your full name"
                        className="h-9 text-xs sm:text-sm bg-white border-neutral-200 focus:border-neutral-900"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[11px] font-bold uppercase tracking-wider text-neutral-600 block">
                        Headline / Role
                      </label>
                      <Input
                        value={headline}
                        onChange={(e) => setHeadline(e.target.value)}
                        placeholder="e.g. Technical Product Manager & Data Strategist"
                        className="h-9 text-xs sm:text-sm bg-white border-neutral-200 focus:border-neutral-900"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <label className="text-[11px] font-bold uppercase tracking-wider text-neutral-600">
                        About / Bio Summary
                      </label>
                      <span className="text-[10px] text-neutral-400">Brief narrative overview</span>
                    </div>
                    <textarea
                      value={summary}
                      onChange={(e) => setSummary(e.target.value)}
                      rows={4}
                      placeholder="Describe your background, domain expertise, leadership impact, and platform architecture experience..."
                      className="w-full text-xs sm:text-sm leading-relaxed p-3 rounded-lg border border-neutral-200 bg-white focus:outline-none focus:ring-2 focus:ring-neutral-900/10 focus:border-neutral-900 transition-all font-normal text-neutral-800"
                    />
                  </div>
                </div>
              )}

              {/* Dynamic Organizations from Candidate History */}
              <div className="pt-1 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-400 block">
                    Previously collaborated with / Organizations
                  </span>
                  {isEditing && (
                    <span className="text-[10px] text-neutral-400">Companies & Clients</span>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {dynamicCompanies.length > 0 ? (
                    dynamicCompanies.map((comp) => (
                      <div
                        key={comp}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-neutral-50 border border-neutral-200 text-xs font-semibold text-neutral-800 shadow-2xs hover:bg-white hover:border-neutral-300 transition-all cursor-default"
                      >
                        <Building2 className="w-3.5 h-3.5 text-neutral-500 shrink-0" />
                        <span>{comp}</span>
                        {isEditing && (
                          <button
                            type="button"
                            onClick={() => handleRemoveOrganization(comp)}
                            className="ml-1 text-neutral-400 hover:text-red-500 transition-colors"
                            title="Remove organization"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    ))
                  ) : (
                    <div className="text-xs text-neutral-400 italic">
                      No organizations added yet.
                    </div>
                  )}
                </div>
                {isEditing && (
                  <div className="flex items-center gap-2 pt-1">
                    <Input
                      value={newOrgTag}
                      onChange={(e) => setNewOrgTag(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleAddOrganization();
                        }
                      }}
                      placeholder="Add company / client..."
                      className="h-8 text-xs bg-neutral-50/70 border-neutral-200 max-w-xs"
                    />
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={handleAddOrganization}
                      className="h-8 px-2.5 text-xs text-neutral-700 hover:bg-neutral-100"
                    >
                      <Plus className="w-3.5 h-3.5 mr-1" /> Add
                    </Button>
                  </div>
                )}
              </div>

              {/* Dynamic Expertise Pills with Up-Arrows ↑ */}
              <div className="pt-1 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-400 block">
                    Core Expertise & Disciplines
                  </span>
                  {isEditing && (
                    <span className="text-[10px] text-neutral-400">Click × to remove, or type to add</span>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {dynamicExpertise.map((exp, idx) => (
                    <span
                      key={`${exp}-${idx}`}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-neutral-200 bg-white text-xs font-semibold text-neutral-800 shadow-2xs hover:border-neutral-300 transition-all"
                    >
                      <span className="text-neutral-400 font-bold">↑</span>
                      <span>{exp}</span>
                      {isEditing && (
                        <button
                          type="button"
                          onClick={() => handleRemoveExpertise(exp)}
                          className="ml-0.5 text-neutral-400 hover:text-red-500 transition-colors"
                          title="Remove expertise"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      )}
                    </span>
                  ))}
                </div>
                {isEditing && (
                  <div className="flex items-center gap-2 pt-1">
                    <Input
                      value={newExpertiseTag}
                      onChange={(e) => setNewExpertiseTag(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleAddExpertise();
                        }
                      }}
                      placeholder="Add expertise (e.g. Distributed Systems, A/B Testing)..."
                      className="h-8 text-xs bg-neutral-50/70 border-neutral-200 max-w-sm"
                    />
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={handleAddExpertise}
                      className="h-8 px-2.5 text-xs text-neutral-700 hover:bg-neutral-100"
                    >
                      <Plus className="w-3.5 h-3.5 mr-1" /> Add
                    </Button>
                  </div>
                )}
              </div>

              {/* Dynamic Tech Stack */}
              <div className="pt-1 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-400 block">
                    Tech stack
                  </span>
                  {isEditing && (
                    <span className="text-[10px] text-neutral-400">Technologies & frameworks</span>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {dynamicTechStack.map((tech) => (
                    <span
                      key={tech}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-neutral-50 border border-neutral-200/80 text-[11px] font-mono text-neutral-800"
                    >
                      <span>{tech}</span>
                      {isEditing && (
                        <button
                          type="button"
                          onClick={() => handleRemoveTech(tech)}
                          className="ml-0.5 text-neutral-400 hover:text-red-500 transition-colors"
                          title="Remove technology"
                        >
                          <X className="w-2.5 h-2.5" />
                        </button>
                      )}
                    </span>
                  ))}
                </div>
                {isEditing && (
                  <div className="flex items-center gap-2 pt-1">
                    <Input
                      value={newTechTag}
                      onChange={(e) => setNewTechTag(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleAddTech();
                        }
                      }}
                      placeholder="Add tech (e.g. Next.js, Go, Kubernetes)..."
                      className="h-8 text-xs bg-neutral-50/70 border-neutral-200 max-w-xs"
                    />
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={handleAddTech}
                      className="h-8 px-2.5 text-xs text-neutral-700 hover:bg-neutral-100"
                    >
                      <Plus className="w-3.5 h-3.5 mr-1" /> Add
                    </Button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ── 2. 12-AXIS TECHNICAL COMPETENCIES (RADIX TAXONOMY) ───────────── */}
          {(activeTab === "profile" || activeTab === "skills") && (
            <div className="bg-white rounded-2xl border border-neutral-200/90 shadow-xs p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-neutral-100 border border-neutral-200 flex items-center justify-center text-neutral-800">
                    <Cpu className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[#111827] tracking-tight">12 Core Technical Competencies</h3>
                    <p className="text-[11px] text-neutral-500">RADIX multi-axis depth calibrated for FAANG & tier-1 benchmark bars</p>
                  </div>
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
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {!isEditing ? (
                <div className="space-y-3">
                  {(showAllSkills || activeTab === "skills" ? sortedCategories : sortedCategories.slice(0, 4)).map((item) => {
                    const score = skills[item.id] || 5;
                    const levelLabel = getLevelLabel(score);

                    return (
                      <div
                        key={item.id}
                        className="p-3.5 rounded-xl bg-neutral-50/70 border border-neutral-200/80 space-y-2 hover:bg-white hover:border-neutral-300 transition-all"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <span className="text-xs font-bold text-[#111827] block">
                              {item.label}
                            </span>
                            <span className="text-[11px] text-neutral-500 font-normal leading-relaxed">
                              {item.desc}
                            </span>
                          </div>
                          <span className="text-[11px] font-bold text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200 shrink-0">
                            L{score} • {levelLabel}
                          </span>
                        </div>

                        {/* Emerald Progress Bar */}
                        <div className="w-full bg-neutral-200/80 h-1.5 rounded-full overflow-hidden">
                          <div
                            className="bg-emerald-500 h-full rounded-full transition-all duration-300"
                            style={{ width: `${score * 10}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}

                  {activeTab !== "skills" && (
                    <button
                      type="button"
                      onClick={() => setShowAllSkills(!showAllSkills)}
                      className="w-full py-2.5 px-4 rounded-xl border border-neutral-200 text-xs font-semibold text-neutral-700 hover:text-black hover:bg-neutral-50 transition-all flex items-center justify-center gap-1.5 cursor-pointer mt-2"
                    >
                      <span>{showAllSkills ? "Show top 4 axes ↑" : `Show all ${CATEGORIES.length} technical axes →`}</span>
                    </button>
                  )}
                </div>
              ) : (
                <div className="space-y-4">
                  <p className="text-xs text-neutral-500">
                    Score yourself from 1 (Novice) to 10 (Principal). These ratings drive company readiness simulations on Talent Check and Job Discovery.
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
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
            </div>
          )}

          {/* ── 3. EXPERIENCE & CAREER HISTORY ──────────────────────────────── */}
          {(activeTab === "profile" || activeTab === "experience") && (
            <div className="bg-white rounded-2xl border border-neutral-200/90 shadow-xs p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-neutral-100 border border-neutral-200 flex items-center justify-center text-neutral-800">
                    <Briefcase className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[#111827] tracking-tight">Experience & Career History</h3>
                    <p className="text-[11px] text-neutral-500">Verified tenure, company roles, and impact achievements</p>
                  </div>
                </div>
                {!isEditing && (
                  <button
                    type="button"
                    onClick={handleEnterEdit}
                    className="p-1.5 text-neutral-400 hover:text-black rounded-lg hover:bg-neutral-100"
                    title="Edit experience"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {experiences.length === 0 ? (
                <div className="p-6 text-center text-neutral-400 text-xs italic bg-neutral-50 rounded-xl border border-dashed border-neutral-200">
                  No previous roles listed. Upload a resume via Resume Parser or add manually in Edit Mode.
                </div>
              ) : (
                <div className="space-y-3.5">
                  {experiences.map((exp, idx) => (
                    <div key={exp.id || idx} className="p-4 rounded-xl bg-neutral-50/70 border border-neutral-200/80 space-y-2">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                        <div>
                          <h4 className="text-xs font-bold text-[#111827]">{exp.title}</h4>
                          <p className="text-[11px] font-semibold text-neutral-600">{exp.organization}</p>
                        </div>
                        {exp.dates && (
                          <span className="text-[10px] font-medium text-neutral-500 bg-white px-2.5 py-0.5 rounded-md border border-neutral-200 w-fit">
                            {exp.dates}
                          </span>
                        )}
                      </div>
                      {exp.description && (
                        <p className="text-xs text-neutral-600 leading-relaxed">{exp.description}</p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ── 4. EDUCATION & ACADEMIC BACKGROUND ────────────────────────────── */}
          {(activeTab === "profile" || activeTab === "education") && (
            <div className="bg-white rounded-2xl border border-neutral-200/90 shadow-xs p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-neutral-100 border border-neutral-200 flex items-center justify-center text-neutral-800">
                    <GraduationCap className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[#111827] tracking-tight">Education & Academic Background</h3>
                    <p className="text-[11px] text-neutral-500">Academic degrees, university tenure, and verified credentials</p>
                  </div>
                </div>
                {!isEditing && (
                  <button
                    type="button"
                    onClick={handleEnterEdit}
                    className="p-1.5 text-neutral-400 hover:text-black rounded-lg hover:bg-neutral-100 transition-colors"
                    title="Edit education"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {!isEditing ? (
                educationList.length === 0 ? (
                  <div className="p-6 text-center text-neutral-400 text-xs italic bg-neutral-50 rounded-xl border border-dashed border-neutral-200">
                    No academic degrees or certifications listed. Upload a resume via Resume Parser or add manually in Edit Mode.
                  </div>
                ) : (
                  <div className="space-y-3.5">
                    {educationList.map((edu, idx) => (
                      <div key={edu.id || idx} className="p-4 rounded-xl bg-neutral-50/70 border border-neutral-200/80 space-y-2">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                          <div>
                            <h4 className="text-xs font-bold text-[#111827]">{edu.title || "Degree / Program"}</h4>
                            {edu.organization && (
                              <p className="text-[11px] font-semibold text-neutral-600">{edu.organization}</p>
                            )}
                          </div>
                          {edu.dates && (
                            <span className="text-[10px] font-medium text-neutral-500 bg-white px-2.5 py-0.5 rounded-md border border-neutral-200 w-fit">
                              {edu.dates}
                            </span>
                          )}
                        </div>
                        {edu.description && (
                          <p className="text-xs text-neutral-600 leading-relaxed">{edu.description}</p>
                        )}
                      </div>
                    ))}
                  </div>
                )
              ) : (
                <div className="space-y-4">
                  {educationList.map((edu, idx) => (
                    <div key={edu.id || idx} className="p-4 rounded-xl bg-neutral-50/80 border border-neutral-200 space-y-3 relative">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-neutral-500 uppercase tracking-wider">
                          Education #{idx + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemoveEducation(edu.id)}
                          className="text-neutral-400 hover:text-red-500 p-1 rounded-md transition-colors"
                          title="Remove degree"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-600">
                            Degree / Program
                          </label>
                          <Input
                            value={edu.title}
                            onChange={(e) => handleUpdateEducation(edu.id, "title", e.target.value)}
                            placeholder="e.g. Bachelor of Technology in Computer Science"
                            className="h-8 text-xs bg-white border-neutral-200"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-600">
                            Institution / University
                          </label>
                          <Input
                            value={edu.organization}
                            onChange={(e) => handleUpdateEducation(edu.id, "organization", e.target.value)}
                            placeholder="e.g. Delhi Technological University / Stanford"
                            className="h-8 text-xs bg-white border-neutral-200"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-600">
                            Year / Duration
                          </label>
                          <Input
                            value={edu.dates}
                            onChange={(e) => handleUpdateEducation(edu.id, "dates", e.target.value)}
                            placeholder="e.g. 2020 - 2024"
                            className="h-8 text-xs bg-white border-neutral-200"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-600">
                            Field of Study / Honors / Details
                          </label>
                          <Input
                            value={edu.description}
                            onChange={(e) => handleUpdateEducation(edu.id, "description", e.target.value)}
                            placeholder="e.g. Specialization in AI & Distributed Systems"
                            className="h-8 text-xs bg-white border-neutral-200"
                          />
                        </div>
                      </div>
                    </div>
                  ))}

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleAddEducation}
                    className="w-full text-xs font-semibold py-2 border-dashed border-neutral-300 hover:border-neutral-400 gap-1.5"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add Education / Degree</span>
                  </Button>
                </div>
              )}
            </div>
          )}

          {/* ── 4. PROJECTS & ARTIFACTS ──────────────────────────────────────── */}
          {(activeTab === "profile" || activeTab === "projects") && (
            <div className="bg-white rounded-2xl border border-neutral-200/90 shadow-xs p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-neutral-100 border border-neutral-200 flex items-center justify-center text-neutral-800">
                    <FolderGit2 className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[#111827] tracking-tight">Projects & Engineering Blueprints</h3>
                    <p className="text-[11px] text-neutral-500">Repositories, architecture diagrams, and deployed systems</p>
                  </div>
                </div>
                {!isEditing && (
                  <button
                    type="button"
                    onClick={handleEnterEdit}
                    className="p-1.5 text-neutral-400 hover:text-black rounded-lg hover:bg-neutral-100"
                    title="Edit projects"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {projectsList.length === 0 ? (
                <div className="p-6 text-center text-neutral-400 text-xs italic bg-neutral-50 rounded-xl border border-dashed border-neutral-200">
                  No standalone projects attached yet.
                </div>
              ) : (
                <div className="space-y-3">
                  {projectsList.map((proj, idx) => (
                    <div key={proj.id || idx} className="p-4 rounded-xl bg-neutral-50/70 border border-neutral-200/80 space-y-2">
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-bold text-[#111827]">{proj.title}</h4>
                        {proj.link && (
                          <a
                            href={proj.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-neutral-700 hover:text-black flex items-center gap-1 font-semibold"
                          >
                            <span>Repository</span>
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                      </div>
                      <p className="text-xs text-neutral-600 leading-relaxed">{proj.description}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ── 5. ACHIEVEMENTS & KEY TECHNICAL FEATURES ────────────────────── */}
          {(activeTab === "profile" || activeTab === "achievements") && (
            <div className="bg-white rounded-2xl border border-neutral-200/90 shadow-xs p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-neutral-100 border border-neutral-200 flex items-center justify-center text-neutral-800">
                    <Award className="h-4 w-4 text-neutral-800" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[#111827] tracking-tight">Achievements & Key Features</h3>
                    <p className="text-[11px] text-neutral-500">Distinguished honors, patents, architectural breakthroughs, and high-impact deliverables</p>
                  </div>
                </div>
                {!isEditing && (
                  <button
                    type="button"
                    onClick={handleEnterEdit}
                    className="p-1.5 text-neutral-400 hover:text-black rounded-lg hover:bg-neutral-100 transition-colors"
                    title="Edit achievements"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {!isEditing ? (
                achievements.length === 0 ? (
                  <div className="p-6 text-center text-neutral-400 text-xs italic bg-neutral-50 rounded-xl border border-dashed border-neutral-200">
                    No achievements or key features recorded yet. Add your patents, awards, and architectural highlights in Edit Mode.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-2.5">
                    {achievements.map((item, idx) => (
                      <div
                        key={idx}
                        className="flex items-start gap-3 p-3.5 rounded-xl bg-neutral-50/70 border border-neutral-200/80 hover:bg-white hover:border-neutral-300 transition-all duration-200"
                      >
                        <div className="w-6 h-6 rounded-lg bg-pink-100/70 border border-pink-200/80 flex items-center justify-center text-pink-700 shrink-0 mt-0.5">
                          <Sparkles className="w-3.5 h-3.5" />
                        </div>
                        <div className="space-y-0.5 flex-1 min-w-0">
                          <p className="text-xs font-semibold text-[#111827] leading-relaxed">
                            {item}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )
              ) : (
                <div className="space-y-3.5">
                  <div className="space-y-2">
                    {achievements.map((item, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-2 p-2.5 rounded-xl bg-neutral-50/80 border border-neutral-200"
                      >
                        <div className="w-5 h-5 rounded-md bg-neutral-200 text-neutral-700 flex items-center justify-center text-[10px] font-bold shrink-0">
                          {idx + 1}
                        </div>
                        <Input
                          value={item}
                          onChange={(e) => {
                            const val = e.target.value;
                            setAchievements((prev) => prev.map((a, i) => (i === idx ? val : a)));
                          }}
                          className="h-8 text-xs bg-white border-neutral-200 flex-1"
                          placeholder="e.g. Architected streaming ingestion pipeline processing 2M events/sec"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveAchievement(idx)}
                          className="text-neutral-400 hover:text-red-500 p-1.5 rounded-md transition-colors shrink-0"
                          title="Remove item"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <Input
                      value={newAchievement}
                      onChange={(e) => setNewAchievement(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleAddAchievement();
                        }
                      }}
                      placeholder="Add an achievement, patent, award, or key technical highlight..."
                      className="h-9 text-xs bg-neutral-50/70 border-neutral-200"
                    />
                    <Button
                      type="button"
                      size="sm"
                      onClick={handleAddAchievement}
                      className="h-9 px-4 text-xs bg-neutral-900 hover:bg-black text-white shrink-0 font-semibold rounded-lg shadow-2xs gap-1"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Add</span>
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ── 6. CULTURE & WORKPLACE DYNAMICS ──────────────────────────────── */}
          {(activeTab === "profile" || activeTab === "culture") && (
            <div className="bg-white rounded-2xl border border-neutral-200/90 shadow-xs p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-neutral-100 border border-neutral-200 flex items-center justify-center text-neutral-800">
                    <Compass className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[#111827] tracking-tight">Working Style & Culture Preferences</h3>
                    <p className="text-[11px] text-neutral-500">Evaluated via cosine vector similarity against organizational engineering DNA</p>
                  </div>
                </div>
                {!isEditing && (
                  <button
                    type="button"
                    onClick={handleEnterEdit}
                    className="p-1.5 text-neutral-400 hover:text-black rounded-lg hover:bg-neutral-100"
                    title="Edit working style"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {!isEditing ? (
                <div className="space-y-2.5">
                  {CULTURE_ITEMS.map((item) => {
                    const val = culture[item.id as keyof CulturePreferences] || 5;

                    return (
                      <div
                        key={item.id}
                        className="p-3.5 rounded-xl bg-neutral-50/70 border border-neutral-200/80 space-y-2"
                      >
                        <div className="flex items-center justify-between text-xs">
                          <div>
                            <span className="font-bold text-[#111827] block">{item.label}</span>
                            <span className="text-[11px] text-neutral-500">{item.desc}</span>
                          </div>
                          <span className="font-bold text-[#111827] bg-white px-2.5 py-0.5 rounded-full border border-neutral-200 shrink-0">
                            {val} / 10
                          </span>
                        </div>
                        <div className="w-full bg-neutral-200/80 h-1.5 rounded-full overflow-hidden">
                          <div
                            className="bg-[#111827] h-full rounded-full transition-all duration-300"
                            style={{ width: `${val * 10}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <CulturePreferenceForm preferences={culture} onChange={setCulture} />
              )}
            </div>
          )}
        </div>

        {/* ── RIGHT COLUMN: DYNAMIC CARDS (SIGNAL VELOCITY & NEXT STEP) ───────── */}
        <div className="lg:col-span-4 space-y-5">
          {/* 1. DYNAMIC CAREER SIGNAL SCORE CARD */}
          <div className="bg-white rounded-2xl border border-neutral-200/90 shadow-xs p-5 space-y-4">
            <h3 className="text-sm font-bold text-[#111827]">Career Signal Velocity</h3>

            <div className="space-y-3 text-xs">
              {/* Row 1: Signal Points */}
              <div className="flex items-center justify-between p-2 rounded-lg hover:bg-neutral-50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                    <MessageSquare className="h-4 w-4" />
                  </div>
                  <span className="font-extrabold text-[#111827] text-sm" suppressHydrationWarning>
                    {dynamicSignalScore}
                  </span>
                </div>
                <span className="text-neutral-500 text-[11px] font-medium">Signal Points</span>
              </div>

              {/* Row 2: Skills Indexed */}
              <div className="flex items-center justify-between p-2 rounded-lg hover:bg-neutral-50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                    <Repeat className="h-4 w-4" />
                  </div>
                  <span className="font-extrabold text-[#111827] text-sm">
                    {skillsList.length || Object.keys(skills).length}
                  </span>
                </div>
                <span className="text-neutral-500 text-[11px] font-medium">Skills Verified</span>
              </div>

              {/* Row 3: Blueprints */}
              <div className="flex items-center justify-between p-2 rounded-lg hover:bg-neutral-50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
                    <Tv className="h-4 w-4" />
                  </div>
                  <span className="font-extrabold text-[#111827] text-sm">
                    {projectsList.length}
                  </span>
                </div>
                <span className="text-neutral-500 text-[11px] font-medium">Projects Deployed</span>
              </div>

              {/* Row 4: Readiness Velocity */}
              <div className="flex items-center justify-between p-2 rounded-lg hover:bg-neutral-50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-lg bg-teal-50 text-teal-600 flex items-center justify-center">
                    <Users2 className="h-4 w-4" />
                  </div>
                  <span className="font-extrabold text-[#111827] text-sm">
                    {profilePercentage}%
                  </span>
                </div>
                <span className="text-neutral-500 text-[11px] font-medium">Readiness Index</span>
              </div>
            </div>
          </div>

          {/* 2. TARGET BENCHMARK NEXT STEP */}
          <div className="bg-[#141414] rounded-2xl border border-neutral-800 text-white p-5 space-y-3 shadow-md">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              <h4 className="text-xs font-bold uppercase tracking-wider text-white">Next Step</h4>
            </div>
            <p className="text-xs text-neutral-300 leading-relaxed">
              Compare your calibrated specification against tier-1 benchmark bars at Google, Microsoft, Meta, and Amazon.
            </p>
            <div className="pt-1">
              <Link href="/talent-check">
                <Button size="sm" className="w-full bg-white text-black hover:bg-neutral-100 font-semibold text-xs rounded-xl justify-between">
                  <span>Open Talent Check</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* ── STICKY BOTTOM BAR (DURING EDIT MODE) ───────────────────────────── */}
      {isEditing && (
        <div className="fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-neutral-200 p-4 shadow-2xl animate-fadeIn">
          <div className="max-w-6xl mx-auto flex items-center justify-between px-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-neutral-700">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>Editing Profile Specification</span>
            </div>
            <div className="flex items-center gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={handleCancel}
                disabled={isSaving}
                className="rounded-full px-5 text-xs font-semibold border-neutral-300 hover:bg-neutral-100"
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
