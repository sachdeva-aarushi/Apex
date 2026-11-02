/**
 * The Helper — API client for the /helper backend router.
 */

import {
  AskHelperResponse,
  TopicEntry,
  TranscribeResponse,
  VideoLink,
} from "@/types/apex";

const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000").replace(/\/+$/, "");

async function post<T>(endpoint: string, body: unknown): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${endpoint}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || `Request failed: ${res.status}`);
  }
  return res.json() as Promise<T>;
}

async function get<T>(endpoint: string): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${endpoint}`, {
    method: "GET",
    headers: { "Content-Type": "application/json" },
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || `Request failed: ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export const helperApi = {
  /** Step 1 — Fetch transcript + extract topics from a YouTube URL */
  transcribe: (videoUrl: string): Promise<TranscribeResponse> =>
    post("/helper/transcribe", { video_url: videoUrl }),

  /** Step 2 — Ask a question about the video */
  ask: (
    question: string,
    videoUrl: string,
    topics: TopicEntry[],
    rawTranscript: Array<{ text: string; start: number; duration: number }>
  ): Promise<AskHelperResponse> =>
    post("/helper/ask", {
      question,
      video_url: videoUrl,
      topics,
      raw_transcript: rawTranscript,
    }),

  /** Link a video to a lecture topic */
  linkVideo: (
    videoUrl: string,
    lectureTopic: string,
    candidateId: string = "demo-candidate"
  ): Promise<{ linked: boolean; duplicate: boolean }> =>
    post("/helper/link", {
      video_url: videoUrl,
      lecture_topic: lectureTopic,
      candidate_id: candidateId,
    }),

  /** Get all video-lecture links for a candidate */
  getLinks: (candidateId: string = "demo-candidate"): Promise<VideoLink[]> =>
    get(`/helper/links/${candidateId}`),
};

