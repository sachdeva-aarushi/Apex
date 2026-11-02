"use client";

import { useState, useCallback } from "react";
import { InterviewConfig } from "@/components/interview/InterviewSetup";
import { SessionFeedbackData } from "@/components/interview/LiveInterview";

export interface UseInterviewReturn {
  phase: "setup" | "live" | "feedback";
  setPhase: (phase: "setup" | "live" | "feedback") => void;
  sessionId: string | null;
  introText: string;
  targetRole: string;
  targetCompany: string;
  feedbackData: SessionFeedbackData | null;
  isStarting: boolean;
  startInterview: (config: InterviewConfig) => Promise<void>;
  resetInterview: () => void;
}

export function useInterview(): UseInterviewReturn {
  const [phase, setPhase] = useState<"setup" | "live" | "feedback">("setup");
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [introText, setIntroText] = useState<string>("");
  const [targetRole, setTargetRole] = useState<string>("");
  const [targetCompany, setTargetCompany] = useState<string>("");
  const [feedbackData, setFeedbackData] = useState<SessionFeedbackData | null>(null);
  const [isStarting, setIsStarting] = useState<boolean>(false);

  const startInterview = useCallback(async (config: InterviewConfig) => {
    setIsStarting(true);
    try {
      const apiUrl = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000").replace(/\/+$/, "");
      const res = await fetch(`${apiUrl}/interview/start`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          interview_type: config.interviewType,
          difficulty: config.difficulty,
          total_questions: config.totalQuestions,
          candidate_profile: config.candidateProfile,
          jd_extraction: config.jdExtraction,
        }),
      });

      if (!res.ok) {
        throw new Error("Failed to initialize interview session");
      }

      const data = await res.json();
      setSessionId(data.session_id);
      setIntroText(data.first_question);
      setTargetRole(data.target_role || "Software Engineer");
      setTargetCompany(data.target_company || "the company");
      setPhase("live");
    } catch (err) {
      console.error("Start interview error:", err);
      alert("Failed to start voice mock interview. Please try again.");
    } finally {
      setIsStarting(false);
    }
  }, []);

  const resetInterview = useCallback(() => {
    setSessionId(null);
    setIntroText("");
    setTargetRole("");
    setTargetCompany("");
    setFeedbackData(null);
    setIsStarting(false);
    setPhase("setup");
  }, []);

  return {
    phase,
    setPhase,
    sessionId,
    introText,
    targetRole,
    targetCompany,
    feedbackData,
    isStarting,
    startInterview,
    resetInterview,
  };
}

