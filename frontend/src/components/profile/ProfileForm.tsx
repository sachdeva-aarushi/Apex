"use client";

import React, { useState } from "react";
import { CandidateProfile, CulturePreferences } from "@/types/apex";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { SkillLevelSlider } from "./SkillLevelSlider";
import { CulturePreferenceForm } from "./CulturePreferenceForm";
import { ProfileVersionBadge } from "./ProfileVersionBadge";
import { Save, Plus, Trash2, CheckCircle2 } from "lucide-react";

interface ProfileFormProps {
  initialProfile?: CandidateProfile;
  onSave: (profile: CandidateProfile) => Promise<void>;
  isSaving?: boolean;
}

const CATEGORIES = [
  { id: "frontend", label: "Frontend Development", desc: "React, Next.js, Web Vitals, CSS" },
  { id: "backend", label: "Backend Architecture", desc: "APIs, microservices, concurrency, Go/Python" },
  { id: "cloud_devops", label: "Cloud & DevOps", desc: "Kubernetes, Docker, Terraform, CI/CD" },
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

export function ProfileForm({ initialProfile, onSave, isSaving }: ProfileFormProps) {
  const [headline, setHeadline] = useState(initialProfile?.headline || "Senior Full Stack Engineer");
  const [summary, setSummary] = useState(
    initialProfile?.summary || "Specialized in cloud distributed microservices and modern web frameworks."
  );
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
    initialProfile?.achievements || [
      "Designed and deployed zero-downtime database migration for 10M+ rows.",
      "Optimized API latency by 45% using Redis caching and connection pooling.",
    ]
  );
  const [newAchievement, setNewAchievement] = useState("");
  const [savedSuccess, setSavedSuccess] = useState(false);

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavedSuccess(false);

    const payload: CandidateProfile = {
      candidate_id: initialProfile?.candidate_id || "demo-candidate-123",
      version: (initialProfile?.version || 0) + 1,
      headline,
      summary,
      skill_levels: skills,
      culture_preferences: culture,
      achievements,
    };

    await onSave(payload);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Top Header Card */}
      <Card className="bg-slate-900/60 border-slate-800">
        <CardContent className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-white">Headline & Executive Summary</h3>
            <ProfileVersionBadge version={initialProfile?.version || 1} />
          </div>

          <div className="space-y-3">
            <div>
              <label className="text-xs text-slate-400 mb-1 block">Professional Headline</label>
              <Input
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                placeholder="e.g. Senior Software Engineer • Distributed Systems"
              />
            </div>
            <div>
              <label className="text-xs text-slate-400 mb-1 block">Bio & Technical Summary</label>
              <textarea
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                rows={3}
                className="w-full rounded-lg border border-slate-700 bg-slate-900/80 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                placeholder="Highlight your domain strengths..."
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 12 Skill Categories */}
      <Card className="bg-slate-900/60 border-slate-800">
        <CardContent className="p-6 space-y-4">
          <div className="border-b border-slate-800 pb-2">
            <h3 className="text-base font-semibold text-white">12 Core Technical Competencies</h3>
            <p className="text-xs text-slate-400">
              Score yourself from 1 to 10. These ratings drive the Readiness Radar against top engineering benchmarks.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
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
        </CardContent>
      </Card>

      {/* Culture Preferences */}
      <Card className="bg-slate-900/60 border-slate-800">
        <CardContent className="p-6">
          <CulturePreferenceForm preferences={culture} onChange={setCulture} />
        </CardContent>
      </Card>

      {/* Key Achievements */}
      <Card className="bg-slate-900/60 border-slate-800">
        <CardContent className="p-6 space-y-4">
          <h3 className="text-base font-semibold text-white">Verified Achievements & Key Highlights</h3>
          <div className="flex gap-2">
            <Input
              value={newAchievement}
              onChange={(e) => setNewAchievement(e.target.value)}
              placeholder="e.g. Architected Kubernetes cluster supporting 50k DAU..."
            />
            <Button type="button" onClick={handleAddAchievement} variant="secondary">
              <Plus className="h-4 w-4 mr-1" /> Add
            </Button>
          </div>

          <div className="space-y-2">
            {achievements.map((item, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-3 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-200"
              >
                <span>• {item}</span>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => handleRemoveAchievement(index)}
                  className="text-slate-500 hover:text-rose-400 h-7 w-7 p-0"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex items-center justify-between pt-4">
        {savedSuccess && (
          <div className="flex items-center gap-2 text-emerald-400 text-xs">
            <CheckCircle2 className="h-4 w-4" />
            <span>Profile version saved and benchmarks refreshed!</span>
          </div>
        )}
        <div className="ml-auto">
          <Button type="submit" disabled={isSaving} className="gap-2">
            <Save className="h-4 w-4" />
            {isSaving ? "Saving Version..." : "Save Profile Version"}
          </Button>
        </div>
      </div>
    </form>
  );
}
