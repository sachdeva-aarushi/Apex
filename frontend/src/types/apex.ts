/**
 * APEX Career Intelligence TypeScript Definitions.
 * Single source of truth mirroring Pydantic v2 domain contracts.
 */

export interface Skill {
  name: string;
  category: string;
  confidence?: number;
  level?: number;
  years_experience?: number;
  verified?: boolean;
  last_used?: string;
}

export interface CulturePreferences {
  burnout_tolerance: number;
  remote_preference: number;
  pace_preference?: number;
  team_size_preference?: number;
  learning_culture_importance?: number;
  work_life_balance_priority?: number;
  collaboration_level?: number;
  pace_of_work?: number;
  innovation_appetite?: number;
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
  education_details?: EducationDetailItem[];
  work_experience?: WorkExperienceItem[];
  projects?: ProjectDetailItem[];
  certifications?: string[];
  achievements?: string[];
  raw_sections: Record<string, string>;
}

export interface WorkExperienceItem {
  title?: string;
  company?: string;
  start_date?: string;
  end_date?: string;
  description?: string;
  technologies?: string[];
  is_internship?: boolean;
}

export interface EducationDetailItem {
  degree?: string;
  institution?: string;
  graduation_year?: string;
  field_of_study?: string;
}

export interface ProjectDetailItem {
  name?: string;
  description?: string;
  technologies?: string[];
  link?: string;
}

export interface CandidateProfile {
  id?: string;
  candidate_id?: string;
  name?: string;
  email?: string;
  phone?: string;
  location?: string;
  linkedin?: string;
  github?: string;
  headline?: string;
  summary?: string;
  experience_years?: number;
  education?: string[];
  education_details?: EducationDetailItem[];
  work_experience?: WorkExperienceItem[];
  projects?: ProjectDetailItem[];
  skills?: Skill[];
  skill_levels?: Record<string, number>;
  hackathons?: string[];
  internships?: string[];
  certifications?: string[];
  preferred_roles?: string[];
  culture_preferences: CulturePreferences;
  achievements?: string[];
  cv_file?: string;
  profile_version?: number;
  version?: number;
  is_draft?: boolean;
}

export interface RadarCategoryScore {
  category_id: string;
  category_name: string;
  candidate_score: number;
  company_benchmark: number;
  gap: number;
}

export interface SkillGapItem {
  category_code: string;
  category: string;
  required_level: number;
  candidate_level: number;
  current_level: number;
  gap: boolean;
  gap_magnitude: number;
  gap_delta: number;
  study_topics: string[];
}

export interface TalentCheckResult {
  company_id: string;
  company_name: string;
  skill_readiness_score: number;
  culture_fit_score: number;
  overall_readiness_score: number;
  skillset_gap: SkillGapItem[];
  top_gap_categories: string[];
  readiness_label: string;
  radar_data: RadarCategoryScore[];
  gaps: SkillGapItem[];
}

export interface SkillMatchResult {
  jd_id?: string;
  match_score: number;
  overall_match_score: number;
  matched_skills: Skill[];
  missing_skills: Skill[];
  match_label: string;
  total_jd_skills: number;
  total_matched: number;
  study_topics: Record<string, string[]>;
  readiness_score?: number;
  radar_data?: RadarCategoryScore[];
  readiness_label?: string;
}

export interface BestFitRanking {
  company_id: string;
  company_name: string;
  rank: number;
  overall_fit_score: number;
  skill_score: number;
  culture_score: number;
  readiness_label?: string;
  top_strengths?: string[];
  top_gaps?: string[];
}

export interface ChatMessage {
  id?: string;
  role: "user" | "assistant" | "system";
  content: string;
  timestamp: string;
}

export interface CompanyOption {
  company_id: string;
  company_name: string;
  id?: string;
  name?: string;
}
// --- The Helper — Video Learning Assistant ---------------------------------

export interface TopicEntry {
  topic: string;
  start_seconds: number;
  end_seconds: number;
  summary: string;
}

export interface TimestampResult {
  start_seconds: number;
  end_seconds: number;
  label: string;
  formatted_start: string;
  formatted_end: string;
}

export interface TranscribeResponse {
  video_id: string;
  total_segments: number;
  topics: TopicEntry[];
  raw_transcript: Array<{ text: string; start: number; duration: number }>;
}

export interface AskHelperResponse {
  answer: string;
  timestamps: TimestampResult[];
  brief: string;
}

export interface VideoLink {
  video_url: string;
  video_id: string;
  lecture_topic: string;
}

export interface HelperChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamps?: TimestampResult[];
  brief?: string;
}

