/**
 * Job Discovery & Match Improvement API client.
 * Interacts with backend /jobs endpoints to retrieve authentic job listings,
 * rank candidate matches, evaluate missing skills, simulate what-if improvements,
 * and fetch actionable career guidance.
 * Now enhanced with live web crawler diagnostics and multi-source parsing.
 */

import { Skill } from "@/types/apex";

export interface MatchedSkillDetail {
  name: string;
  category: string;
  candidate_level?: number;
  required_level: number;
  confidence: number;
}

export interface MissingSkillDetail {
  name: string;
  category: string;
  required_level: number;
  is_required: boolean;
  impact_score: number;
  study_topics: string[];
}

export interface JobListing {
  id: string;
  title: string;
  company: string;
  company_id: string;
  location: string;
  employment_type: string;
  experience_level: string;
  salary_range: string;
  apply_url: string;
  description: string;
  culture_tags: string[];
  required_skills: Skill[];
  source_website?: string;
  is_live_crawled?: boolean;
}

export interface JobMatchEvaluation {
  job: JobListing;
  match_score: number;
  match_label: string;
  readiness_score: number;
  readiness_label: string;
  matched_skills: MatchedSkillDetail[];
  missing_skills: MissingSkillDetail[];
  total_required_skills: number;
  matched_count: number;
  missing_count: number;
  potential_score_if_improved: number;
  recommended_focus_categories: string[];
  source_website?: string;
  is_live_crawled?: boolean;
}

export interface CrawlAuditReport {
  sources_attempted: string[];
  sources_succeeded: string[];
  total_parsed: number;
  matching_jobs_found: number;
  candidate_keywords_used: string[];
  parser_engine: string;
  execution_time_seconds: number;
}

export interface DiscoveryResponsePayload {
  evaluations: JobMatchEvaluation[];
  crawl_audit?: CrawlAuditReport;
  total_matches: number;
  live_crawled_count: number;
  catalog_count: number;
}

export interface WhatIfSimulationResult {
  job_id: string;
  original_score: number;
  projected_score: number;
  score_delta: number;
  original_matched_count: number;
  projected_matched_count: number;
  newly_satisfied_skills: string[];
  remaining_missing_skills: string[];
  projected_match_label: string;
}

export interface ActionableImprovementPlan {
  job_id: string;
  job_title: string;
  company: string;
  current_match_score: number;
  projected_max_score: number;
  priority_gaps: MissingSkillDetail[];
  study_modules: Record<string, string[]>;
  recommended_projects: Array<{
    title: string;
    tech: string;
    description: string;
    target_skills: string;
  }>;
  estimated_weeks: number;
  llm_guidance?: string;
}

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000").replace(/\/+$/, "");

export async function discoverJobs(
  candidateSkills: Skill[],
  options?: {
    minScore?: number;
    filterCompany?: string;
    filterCategory?: string;
    crawlLive?: boolean;
  }
): Promise<JobMatchEvaluation[]> {
  const res = await fetch(`${API_BASE}/jobs/discover`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      candidate_skills: candidateSkills,
      min_score: options?.minScore ?? 0,
      filter_company: options?.filterCompany || null,
      filter_category: options?.filterCategory || null,
      crawl_live: options?.crawlLive ?? true,
    }),
  });

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(errorText || `Job discovery failed with status ${res.status}`);
  }

  return res.json();
}

export async function crawlLiveJobs(
  candidateSkills: Skill[],
  options?: {
    minScore?: number;
    filterCompany?: string;
    filterCategory?: string;
  }
): Promise<DiscoveryResponsePayload> {
  const res = await fetch(`${API_BASE}/jobs/crawl`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      candidate_skills: candidateSkills,
      min_score: options?.minScore ?? 0,
      filter_company: options?.filterCompany || null,
      filter_category: options?.filterCategory || null,
      crawl_live: true,
    }),
  });

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(errorText || `Live crawler execution failed with status ${res.status}`);
  }

  return res.json();
}

export async function simulateJobImprovement(
  jobId: string,
  candidateSkills: Skill[],
  hypotheticalSkills: Skill[]
): Promise<WhatIfSimulationResult> {
  const res = await fetch(`${API_BASE}/jobs/simulate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      job_id: jobId,
      candidate_skills: candidateSkills,
      hypothetical_skills: hypotheticalSkills,
    }),
  });

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(errorText || `Simulation failed with status ${res.status}`);
  }

  return res.json();
}

export async function getJobImprovementPlan(
  jobId: string,
  candidateSkills: Skill[]
): Promise<ActionableImprovementPlan> {
  const res = await fetch(`${API_BASE}/jobs/plan`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      job_id: jobId,
      candidate_skills: candidateSkills,
    }),
  });

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(errorText || `Improvement plan generation failed with status ${res.status}`);
  }

  return res.json();
}
