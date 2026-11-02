import {
  BestFitRanking,
  CandidateProfile,
  CompanyOption,
  CulturePreferences,
  JDExtraction,
  ResumeExtraction,
  Skill,
  SkillMatchResult,
  TalentCheckResult,
} from "@/types/apex";

const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000").replace(/\/+$/, "");

interface RequestOptions extends RequestInit {
  token?: string;
}

/**
 * Generic typed fetcher for APEX Backend
 */
async function fetchApi<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
  const { token, headers, ...customConfig } = options;
  const configHeaders: HeadersInit = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...headers,
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...customConfig,
    headers: configHeaders,
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`API error (${response.status}): ${errorBody || response.statusText}`);
  }

  return response.json() as Promise<T>;
}

export const api = {
  // JD Analytics
  uploadJD: async (file: File): Promise<JDExtraction> => {
    const formData = new FormData();
    formData.append("file", file);
    const res = await fetch(`${API_BASE_URL}/jd/upload`, {
      method: "POST",
      body: formData,
    });
    if (!res.ok) throw new Error("Failed to upload and parse Job Description");
    return res.json();
  },

  // Resume Parser
  uploadResume: async (file: File): Promise<ResumeExtraction> => {
    const formData = new FormData();
    formData.append("file", file);
    const res = await fetch(`${API_BASE_URL}/resume/upload`, {
      method: "POST",
      body: formData,
    });
    if (!res.ok) throw new Error("Failed to upload and parse Resume");
    return res.json();
  },

  // Profile CRUD
  getProfile: (candidateId: string): Promise<CandidateProfile> =>
    fetchApi<CandidateProfile>(`/profile/${candidateId}`),

  createProfileDraft: (resume: ResumeExtraction): Promise<CandidateProfile> =>
    fetchApi<CandidateProfile>("/profile/draft", {
      method: "POST",
      body: JSON.stringify(resume),
    }),

  saveProfile: (profile: CandidateProfile): Promise<CandidateProfile> =>
    fetchApi<CandidateProfile>("/profile", {
      method: "POST",
      body: JSON.stringify(profile),
    }),

  updateProfile: (profileId: string, profile: CandidateProfile): Promise<CandidateProfile> =>
    fetchApi<CandidateProfile>(`/profile/${profileId}`, {
      method: "PUT",
      body: JSON.stringify(profile),
    }),

  // Talent Check
  runTalentCheck: (
    profileId: string,
    companyId: string,
    candidateSkills: Skill[],
    culturePreferences: CulturePreferences
  ): Promise<TalentCheckResult> =>
    fetchApi<TalentCheckResult>("/talent-check", {
      method: "POST",
      body: JSON.stringify({
        profile_id: profileId,
        company_id: companyId,
        candidate_skills: candidateSkills,
        culture_preferences: culturePreferences,
      }),
    }),

  // Skill Match
  runSkillMatch: (
    candidateSkills: Skill[],
    jdSkills: Skill[],
    candidateId: string
  ): Promise<SkillMatchResult> =>
    fetchApi<SkillMatchResult>("/skill-match", {
      method: "POST",
      body: JSON.stringify({
        candidate_skills: candidateSkills,
        jd_skills: jdSkills,
        candidate_id: candidateId,
      }),
    }),

  // Best Fit
  runBestFit: (
    candidateSkills: Skill[],
    culturePreferences: CulturePreferences
  ): Promise<BestFitRanking[]> =>
    fetchApi<BestFitRanking[]>("/best-fit", {
      method: "POST",
      body: JSON.stringify({
        candidate_skills: candidateSkills,
        culture_preferences: culturePreferences,
      }),
    }),

  getBestFitRankings: (candidateId: string): Promise<BestFitRanking[]> =>
    fetchApi<BestFitRanking[]>(`/best-fit/${candidateId}`),

  // Companies
  getCompanies: (): Promise<CompanyOption[]> =>
    fetchApi<CompanyOption[]>("/companies"),
};
