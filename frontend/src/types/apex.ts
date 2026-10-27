/**
 * APEX Career Intelligence TypeScript Definitions.
 * Single source of truth mirroring Pydantic v2 domain contracts.
 */

export interface Skill {
  name: string;
  category: string;
  confidence: number;
  level?: number;
}

export interface CulturePreferences {
  burnout_tolerance: number;
  remote_preference: number;
  collaboration_level: number;
  pace_of_work: number;
  innovation_appetite: number;
}

export interface JDExtraction {
  job_title: string;
  company_name?: string;
  experience_years_required?: number;
  skills: Skill[];
  culture_hints: string[];
  raw_summary?: string;
}

export interface ResumeContact {
  name?: string;
  email?: string;
  phone?: string;
  location?: string;
  linkedin?: string;
  github?: string;
}

export interface ResumeExtraction {
  contact_info: ResumeContact;
  summary?: string;
  skills: Skill[];
  experience_years?: number;
  education: string[];
  raw_sections: Record<string, string>;
}

export interface CandidateProfile {
  id?: string;
  candidate_id: string;
  version: number;
  headline?: string;
  summary?: string;
  skill_levels: Record<string, number>;
  culture_preferences: CulturePreferences;
  achievements: string[];
  created_at?: string;
  updated_at?: string;
}

export interface RadarCategoryScore {
  category_id: string;
  category_name: string;
  candidate_score: number;
  company_benchmark: number;
  gap: number;
}

export interface SkillGapItem {
  category: string;
  required_level: number;
  current_level: number;
  gap_delta: number;
  study_topics: string[];
}

export interface TalentCheckResult {
  company_id: string;
  company_name: string;
  overall_readiness_score: number;
  skill_readiness_score: number;
  culture_fit_score: number;
  radar_data: RadarCategoryScore[];
  gaps: SkillGapItem[];
}

export interface SkillMatchResult {
  jd_id?: string;
  overall_match_score: number;
  matched_skills: Skill[];
  missing_skills: Skill[];
  study_topics: Record<string, string[]>;
}

export interface BestFitRanking {
  company_id: string;
  company_name: string;
  rank: number;
  overall_fit_score: number;
  skill_score: number;
  culture_score: number;
  top_strengths: string[];
  top_gaps: string[];
}

export interface ChatMessage {
  id?: string;
  role: "user" | "assistant" | "system";
  content: string;
  timestamp: string;
}

export interface CompanyOption {
  id: string;
  name: string;
}
