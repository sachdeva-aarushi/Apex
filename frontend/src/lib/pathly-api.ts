/**
 * Pathly API Client & TypeScript Interfaces
 * Manages Pathly context retrieval, plan generation, and SSE streaming.
 */

import { Skill } from "@/types/apex";

export const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000").replace(/\/+$/, "");

export interface PathlyStats {
  readiness: number;
  top_3_gaps: string[];
  total_hours: number;
  available_hours: number;
  hours_variance: number;
  strengths: string[];
}

export interface PathlyGapItem {
  category_code: string;
  category_name: string;
  candidate_level: number;
  required_level: number;
  gap: number;
  weight: number;
  weighted_gap: number;
  hours: number;
  hours_label: string;
}

export interface PathlyScheduleItem {
  week_number: number;
  focus_category: string;
  category_name: string;
  allocated_hours: number;
  topics: string[];
  milestone: string;
}

export interface PathlyChecklistItem {
  text: string;
  category_code: string;
  done: boolean;
}

export interface PathlyMermaid {
  roadmap_flowchart: string;
  gap_flow: string;
  gantt: string;
  company_comparison: string;
}

export interface PathlyPlanJson {
  stats: PathlyStats;
  gaps: PathlyGapItem[];
  schedule: PathlyScheduleItem[];
  checklists: Record<string, PathlyChecklistItem[]>;
  mermaid: PathlyMermaid;
}

export interface PathlyPlanResult {
  plan_json: PathlyPlanJson;
  markdown: string;
}

export interface PathlyContextResult {
  candidate_id: string;
  context: {
    profile: Record<string, unknown>;
    companies: Array<{
      company_id: string;
      company_name: string;
      overall_readiness_score: number;
      rag_snippets?: string[];
      [key: string]: unknown;
    }>;
  };
  planner: {
    gap_table: PathlyGapItem[];
    weekly_schedule: PathlyScheduleItem[];
    checklists: Record<string, PathlyChecklistItem[]>;
    statistics: PathlyStats;
  };
  mermaid: PathlyMermaid;
}

export interface PathlyPlanPayload {
  candidateId?: string;
  companyIds?: string[];
  weeksAvailable?: number;
  hoursPerWeek?: number;
  jdSkills?: Skill[];
  targetRole?: string;
  targetCompany?: string;
  candidateProfile?: Record<string, unknown>;
}

export interface PathlyChatPayload {
  message: string;
  candidateId?: string;
  companyIds?: string[];
  sessionId?: string;
  weeksAvailable?: number;
  hoursPerWeek?: number;
  jdSkills?: Skill[];
  targetRole?: string;
  targetCompany?: string;
  candidateProfile?: Record<string, unknown>;
}

export interface PathlyStreamHandlers {
  onChunk?: (text: string) => void;
  onDiagram?: (code: string) => void;
  onPlanAction?: () => void;
  onError?: (error: string) => void;
  onDone?: () => void;
}

/**
 * Resolve effective candidateId:
 * Check localStorage apex_candidate_id -> fallback to "demo-candidate-123e4567-e89b"
 */
export function getStoredCandidateId(): string {
  if (typeof window === "undefined") return "demo-candidate-123e4567-e89b";
  try {
    const stored = localStorage.getItem("apex_candidate_id");
    if (stored && stored.trim()) return stored.trim();
  } catch {
    // ignore storage access errors
  }
  return "demo-candidate-123e4567-e89b";
}

/**
 * Retrieve cached JD skills from localStorage apex_last_jd if available.
 */
export function getStoredJDSkills(): Skill[] | undefined {
  if (typeof window === "undefined") return undefined;
  try {
    const raw = localStorage.getItem("apex_last_jd");
    if (!raw) return undefined;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed?.skills)) return parsed.skills;
    if (Array.isArray(parsed)) return parsed;
  } catch {
    // ignore parse error
  }
  return undefined;
}

/**
 * Fetch candidate preparation context and diagrams.
 */
export async function getContext(
  candidateId?: string,
  params?: { company_ids?: string[]; weeks?: number; hours_per_week?: number }
): Promise<PathlyContextResult> {
  const cid = candidateId || getStoredCandidateId();
  const queryParams = new URLSearchParams();
  if (params?.weeks) queryParams.set("weeks", params.weeks.toString());
  if (params?.hours_per_week) queryParams.set("hours_per_week", params.hours_per_week.toString());
  if (params?.company_ids && params.company_ids.length > 0) {
    params.company_ids.forEach((c) => queryParams.append("company_ids", c));
  }

  const qs = queryParams.toString();
  const url = `${API_BASE_URL}/pathly/context/${encodeURIComponent(cid)}${qs ? `?${qs}` : ""}`;

  const res = await fetch(url, {
    method: "GET",
    headers: { "Content-Type": "application/json" },
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Failed to load Pathly context (${res.status}): ${errText}`);
  }

  return res.json();
}

/**
 * Generate full Pathly preparation plan with 8 concurrent LLM sections.
 */
export async function generatePlan(payload: PathlyPlanPayload = {}): Promise<PathlyPlanResult> {
  let storedProfile: Record<string, unknown> | undefined;
  let storedJd: any;
  if (typeof window !== "undefined") {
    try {
      const pRaw = localStorage.getItem("apex_profile");
      if (pRaw) storedProfile = JSON.parse(pRaw);
      const jdRaw = localStorage.getItem("apex_last_jd");
      if (jdRaw) storedJd = JSON.parse(jdRaw);
    } catch {
      // ignore
    }
  }

  const effectivePayload = {
    candidateId: payload.candidateId || getStoredCandidateId(),
    companyIds: payload.companyIds && payload.companyIds.length > 0 ? payload.companyIds : ["google", "microsoft"],
    weeksAvailable: payload.weeksAvailable || 8,
    hoursPerWeek: payload.hoursPerWeek || 10.0,
    jdSkills: payload.jdSkills || getStoredJDSkills(),
    targetRole: payload.targetRole || storedJd?.job_title || (storedProfile as any)?.headline || undefined,
    targetCompany: payload.targetCompany || storedJd?.company_name || undefined,
    candidateProfile: payload.candidateProfile || storedProfile || undefined,
  };

  const res = await fetch(`${API_BASE_URL}/pathly/plan`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(effectivePayload),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Failed to generate Pathly plan (${res.status}): ${errText}`);
  }

  return res.json();
}

/**
 * Stream conversational chat tokens and diagram events via Server-Sent Events (SSE).
 */
export async function streamChat(
  payload: PathlyChatPayload,
  handlers: PathlyStreamHandlers
): Promise<void> {
  let storedProfile: Record<string, unknown> | undefined;
  let storedJd: any;
  if (typeof window !== "undefined") {
    try {
      const pRaw = localStorage.getItem("apex_profile");
      if (pRaw) storedProfile = JSON.parse(pRaw);
      const jdRaw = localStorage.getItem("apex_last_jd");
      if (jdRaw) storedJd = JSON.parse(jdRaw);
    } catch {
      // ignore
    }
  }

  const effectivePayload = {
    message: payload.message,
    candidateId: payload.candidateId || getStoredCandidateId(),
    companyIds: payload.companyIds && payload.companyIds.length > 0 ? payload.companyIds : ["google", "microsoft"],
    sessionId: payload.sessionId || `session-${Date.now()}`,
    weeksAvailable: payload.weeksAvailable || 8,
    hoursPerWeek: payload.hoursPerWeek || 10.0,
    jdSkills: payload.jdSkills || getStoredJDSkills(),
    targetRole: payload.targetRole || storedJd?.job_title || (storedProfile as any)?.headline || undefined,
    targetCompany: payload.targetCompany || storedJd?.company_name || undefined,
    candidateProfile: payload.candidateProfile || storedProfile || undefined,
  };

  try {
    const response = await fetch(`${API_BASE_URL}/pathly/chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "text/event-stream",
      },
      body: JSON.stringify(effectivePayload),
    });

    if (!response.ok) {
      const err = await response.text();
      handlers.onError?.(`Chat error (${response.status}): ${err || response.statusText}`);
      handlers.onDone?.();
      return;
    }

    const reader = response.body?.getReader();
    if (!reader) {
      handlers.onError?.("Response body reader unavailable");
      handlers.onDone?.();
      return;
    }

    const decoder = new TextDecoder("utf-8");
    let buffer = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() || "";

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || !trimmed.startsWith("data:")) continue;

        const dataStr = trimmed.replace(/^data:\s*/, "");
        if (dataStr === "[DONE]") {
          handlers.onDone?.();
          return;
        }

        try {
          const parsed = JSON.parse(dataStr);
          if (parsed.action === "generate_plan") {
            handlers.onPlanAction?.();
          } else if (parsed.type === "diagram" && parsed.code) {
            handlers.onDiagram?.(parsed.code);
          } else if (parsed.content || parsed.text || parsed.chunk) {
            const chunk = parsed.content || parsed.text || parsed.chunk;
            handlers.onChunk?.(chunk);
          }
        } catch {
          // If not valid JSON, treat raw payload as text chunk
          handlers.onChunk?.(dataStr);
        }
      }
    }

    handlers.onDone?.();
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Network error streaming Pathly chat";
    handlers.onError?.(msg);
    handlers.onDone?.();
  }
}

