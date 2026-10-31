"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { PageShell } from "@/components/layout/PageShell";
import InterviewSetup, { InterviewConfig } from "@/components/interview/InterviewSetup";
import LiveInterview, { SessionFeedbackData } from "@/components/interview/LiveInterview";
import SessionFeedback from "@/components/interview/SessionFeedback";
import PastSessions from "@/components/interview/PastSessions";
import { useInterview } from "@/hooks/useInterview";
import { useAuth } from "@/hooks/useAuth";

export default function InterviewPage() {
  const router = useRouter();
  const { candidateId } = useAuth();
  const {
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
  } = useInterview();

  const [activeFeedback, setActiveFeedback] = useState<SessionFeedbackData | null>(null);

  const deepgramApiKey =
    process.env.NEXT_PUBLIC_DEEPGRAM_API_KEY || "b643a2c7c699c03aba460dc32ac37a487b35e413";
  const elevenlabsApiKey =
    process.env.NEXT_PUBLIC_ELEVENLABS_API_KEY || "sk_f0e84574c3da5a9f2f3bc25407fa048fbc7396eb321ed217";
  const elevenlabsVoiceId =
    process.env.NEXT_PUBLIC_ELEVENLABS_VOICE_ID || "pNInz6obpgDQGcFmaJgB";

  const handleInterviewComplete = (data: SessionFeedbackData) => {
    setActiveFeedback(data);
    setPhase("feedback");
  };

  // Full-screen immersive voice overlay during live session
  if (phase === "live" && sessionId) {
    return (
      <LiveInterview
        sessionId={sessionId}
        intro={introText}
        targetRole={targetRole}
        targetCompany={targetCompany}
        onComplete={handleInterviewComplete}
        deepgramApiKey={deepgramApiKey}
        elevenlabsApiKey={elevenlabsApiKey}
        elevenlabsVoiceId={elevenlabsVoiceId}
      />
    );
  }

  return (
    <div className="flex min-h-screen bg-[var(--page-shell-bg)] text-[#141414] selection:bg-rose-200 selection:text-black">
      <Sidebar />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header />

        <PageShell
          title="Speech-to-Speech Mock Interview"
          subtitle="Real-time voice practice calibrated to your target company, role, and verified skills"
        >
          {phase === "setup" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left Column: Interview Configuration */}
              <div className="lg:col-span-7">
                <InterviewSetup onStart={startInterview} isLoading={isStarting} />
              </div>

              {/* Right Column: Historical Sessions */}
              <div className="lg:col-span-5">
                <PastSessions candidateId={candidateId} />
              </div>
            </div>
          )}

          {phase === "feedback" && activeFeedback && (
            <SessionFeedback
              feedback={activeFeedback}
              targetRole={targetRole}
              targetCompany={targetCompany}
              onRetake={resetInterview}
              onGoToDashboard={() => router.push("/dashboard")}
            />
          )}
        </PageShell>
      </div>
    </div>
  );
}

