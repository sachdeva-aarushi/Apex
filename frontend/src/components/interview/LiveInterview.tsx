"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import CrystalizedBall from "./CrystalizedBall";
import { createDeepgramSTT, DeepgramSTT } from "@/lib/deepgram";
import { speakText, stopSpeaking } from "@/lib/elevenlabs";
import { Button } from "@/components/ui/button";
import {
  Mic,
  MicOff,
  PhoneOff,
  Volume2,
  Sparkles,
  Loader2,
  Send,
  Keyboard,
} from "lucide-react";

export interface SessionFeedbackData {
  sessionFeedback: string;
  overallScore: number;
  messages: Array<{ role: string; content: string; timestamp?: string }>;
}

export interface LiveInterviewProps {
  sessionId: string;
  intro: string;
  targetRole: string;
  targetCompany: string;
  onComplete: (feedback: SessionFeedbackData) => void;
  deepgramApiKey: string;
  elevenlabsApiKey: string;
  elevenlabsVoiceId: string;
}

type OrbState = "idle" | "listening" | "thinking" | "speaking";

export default function LiveInterview({
  sessionId,
  intro,
  targetRole,
  targetCompany,
  onComplete,
  deepgramApiKey,
  elevenlabsApiKey,
  elevenlabsVoiceId,
}: LiveInterviewProps) {
  // UI Display States
  const [orbState, setOrbState] = useState<OrbState>("idle");
  const [audioLevel, setAudioLevel] = useState<number>(0);
  const [currentQuestion, setCurrentQuestion] = useState<string>(intro);
  const [liveTranscript, setLiveTranscript] = useState<string>("");
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isConcluding, setIsConcluding] = useState<boolean>(false);
  const [showTextInput, setShowTextInput] = useState<boolean>(false);
  const [manualText, setManualText] = useState<string>("");

  // Refs for State Machine Synchronization (guards against stale closures & race conditions)
  const orbStateRef = useRef<OrbState>("idle");
  const sttRef = useRef<DeepgramSTT | null>(null);
  const speechBufferRef = useRef<string>("");
  const interimBufferRef = useRef<string>("");
  const silenceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const isMutedRef = useRef<boolean>(false);
  const isConcludingRef = useRef<boolean>(false);
  const hasSpokenIntroRef = useRef<boolean>(false);

  // Audio Visualizer Refs
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const animFrameRef = useRef<number | null>(null);

  // Synchronize state ref
  const setOrbStateSync = (newState: OrbState) => {
    orbStateRef.current = newState;
    setOrbState(newState);
  };

  // Audio Level Visualizer
  const startAudioAnalysis = useCallback((stream: MediaStream) => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioCtx();
      audioContextRef.current = ctx;

      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.5;
      analyserRef.current = analyser;

      const source = ctx.createMediaStreamSource(stream);
      source.connect(analyser);

      const dataArray = new Uint8Array(analyser.frequencyBinCount);

      const sample = () => {
        if (!analyserRef.current) return;
        analyserRef.current.getByteFrequencyData(dataArray);

        let sum = 0;
        for (let i = 0; i < dataArray.length; i++) {
          sum += dataArray[i];
        }
        const avg = sum / dataArray.length;
        setAudioLevel(Math.min(1, avg / 128));

        animFrameRef.current = requestAnimationFrame(sample);
      };

      sample();
    } catch (e) {
      console.warn("Visualizer audio analysis init failed:", e);
    }
  }, []);

  const stopAudioAnalysis = useCallback(() => {
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    if (audioContextRef.current && audioContextRef.current.state !== "closed") {
      audioContextRef.current.close().catch(() => {});
      audioContextRef.current = null;
    }
    setAudioLevel(0);
  }, []);

  // Submit Answer to Backend
  const submitAnswer = useCallback(
    async (answerText: string) => {
      const cleanAnswer = answerText.trim();
      if (!cleanAnswer || isConcludingRef.current) return;

      // 1. Clear any pending silence debouncers
      if (silenceTimerRef.current) {
        clearTimeout(silenceTimerRef.current);
        silenceTimerRef.current = null;
      }

      // 2. Stop STT listening while thinking to prevent echo/noise
      sttRef.current?.stop();
      speechBufferRef.current = "";
      interimBufferRef.current = "";
      setLiveTranscript("");
      setManualText("");

      // 3. Move state machine to 'thinking'
      setOrbStateSync("thinking");

      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
        const res = await fetch(`${apiUrl}/interview/respond`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            session_id: sessionId,
            candidate_answer: cleanAnswer,
          }),
        });

        if (!res.ok) {
          throw new Error(`HTTP error: ${res.status}`);
        }

        const data = await res.json();

        if (data.is_complete) {
          isConcludingRef.current = true;
          setIsConcluding(true);
          setOrbStateSync("idle");
          stopSpeaking();
          sttRef.current?.stop();
          onComplete({
            sessionFeedback: data.session_feedback || "Interview completed successfully.",
            overallScore: data.overall_score || 7.5,
            messages: [],
          });
        } else if (data.next_question) {
          const cleanNext = data.next_question
            .replace(/INTERVIEW_COMPLETE/g, "")
            .trim();
          setCurrentQuestion(cleanNext);
          speakAlex(cleanNext);
        }
      } catch (err) {
        console.error("Interview turn error:", err);
        // On error, revert to listening
        setOrbStateSync("listening");
        if (!isMutedRef.current) {
          sttRef.current?.start();
        }
      }
    },
    [sessionId, onComplete]
  );

  // Play Alex's Speech via TTS
  const speakAlex = useCallback(
    (textToSpeak: string) => {
      // Clear timers and ensure STT is OFF during AI speech (Echo Shield)
      if (silenceTimerRef.current) {
        clearTimeout(silenceTimerRef.current);
        silenceTimerRef.current = null;
      }
      // Stop any previous audio before starting new one (prevents overlap)
      stopSpeaking();
      sttRef.current?.stop();
      speechBufferRef.current = "";
      interimBufferRef.current = "";
      setLiveTranscript("");

      setOrbStateSync("speaking");

      speakText(
        textToSpeak,
        elevenlabsApiKey,
        elevenlabsVoiceId,
        () => {
          // onStart: confirm Alex is speaking
          setOrbStateSync("speaking");
        },
        () => {
          // onEnd: Alex finished speaking -> now turn mic ON
          if (isConcludingRef.current) return;
          setOrbStateSync("listening");
          if (!isMutedRef.current) {
            sttRef.current?.start();
          }
        },
        deepgramApiKey,
        "aura-orion-en"
      );
    },
    [elevenlabsApiKey, elevenlabsVoiceId, deepgramApiKey]
  );

  // User Interrupt Alex
  const handleInterrupt = useCallback(() => {
    stopSpeaking();
    setOrbStateSync("listening");
    speechBufferRef.current = "";
    interimBufferRef.current = "";
    setLiveTranscript("");
    if (!isMutedRef.current) {
      sttRef.current?.start();
    }
  }, []);

  // Spacebar Hotkey to interrupt Alex
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === "Space" && orbStateRef.current === "speaking" && !showTextInput) {
        e.preventDefault();
        handleInterrupt();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [showTextInput, handleInterrupt]);

  // Main Mount Lifecycle: Initialize STT & Audio
  useEffect(() => {
    // Instantiate Deepgram STT
    const stt = createDeepgramSTT(
      deepgramApiKey,
      (text: string, isFinal: boolean) => {
        // Echo Shield: If Alex is speaking or thinking, ignore all incoming microphone audio
        if (orbStateRef.current !== "listening" || isConcludingRef.current) {
          return;
        }

        const clean = text.trim();
        if (!clean) return;

        if (isFinal) {
          const prev = speechBufferRef.current;
          speechBufferRef.current = prev ? `${prev} ${clean}` : clean;
          interimBufferRef.current = "";
          setLiveTranscript(speechBufferRef.current);
        } else {
          interimBufferRef.current = clean;
          const display = speechBufferRef.current
            ? `${speechBufferRef.current} ${clean}`
            : clean;
          setLiveTranscript(display);
        }

        // Reset silence detection timer
        if (silenceTimerRef.current) {
          clearTimeout(silenceTimerRef.current);
          silenceTimerRef.current = null;
        }

        // Auto-submit after 2.2 seconds of silence once candidate has spoken a meaningful thought
        const currentSpoken = (speechBufferRef.current + " " + interimBufferRef.current).trim();
        if (currentSpoken.length >= 10) {
          silenceTimerRef.current = setTimeout(() => {
            const finalSpeech = (speechBufferRef.current + " " + interimBufferRef.current).trim();
            if (finalSpeech.length >= 8 && orbStateRef.current === "listening") {
              void submitAnswer(finalSpeech);
            }
          }, 2200);
        }
      },
      (err: string) => {
        console.warn("STT warning:", err);
      }
    );

    sttRef.current = stt;

    // Request Mic for Orb Audio Level Visualizer
    if (navigator.mediaDevices?.getUserMedia) {
      navigator.mediaDevices
        .getUserMedia({
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
          },
        })
        .then((stream) => {
          micStreamRef.current = stream;
          startAudioAnalysis(stream);
        })
        .catch((e) => {
          console.warn("Visualizer mic access denied:", e);
        });
    }

    // Begin conversation: speak Alex's intro once
    if (intro && !hasSpokenIntroRef.current) {
      hasSpokenIntroRef.current = true;
      speakAlex(intro);
    }

    // Cleanup on unmount
    return () => {
      if (silenceTimerRef.current) {
        clearTimeout(silenceTimerRef.current);
      }
      stopSpeaking();
      stt.stop();
      stopAudioAnalysis();
      if (micStreamRef.current) {
        micStreamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Mute Toggle
  const toggleMute = () => {
    if (isMuted) {
      isMutedRef.current = false;
      setIsMuted(false);
      if (orbStateRef.current === "listening") {
        sttRef.current?.start();
      }
    } else {
      isMutedRef.current = true;
      setIsMuted(true);
      sttRef.current?.stop();
    }
  };

  // Conclude Early
  const handleEndEarly = () => {
    stopSpeaking();
    sttRef.current?.stop();
    stopAudioAnalysis();
    void submitAnswer("I would like to wrap up our interview now. Thank you!");
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#09090B] text-white flex flex-col justify-between px-4 py-3 sm:px-8 sm:py-5 select-none animate-fadeIn overflow-hidden">
      {/* 1. Header Information */}
      <div className="shrink-0 flex items-center justify-between border-b border-neutral-800/80 pb-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-neutral-400 uppercase tracking-widest">
                AI Interviewer · Alex
              </span>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                Live Turn
              </span>
            </div>
            <p className="text-sm font-bold text-neutral-200">
              {targetRole} {targetCompany ? `@ ${targetCompany}` : ""}
            </p>
          </div>
        </div>

        {/* Mute Indicator */}
        {isMuted && (
          <span className="text-xs font-semibold px-3 py-1 rounded-full bg-rose-500/20 text-rose-400 border border-rose-500/30">
            Microphone Muted
          </span>
        )}
      </div>

      {/* 2. Central Interview Orb & Question Display */}
      <div className="flex-1 min-h-0 flex flex-col items-center justify-center max-w-3xl mx-auto w-full my-auto text-center space-y-3 py-1">
        <div className="w-full max-w-[340px] sm:max-w-[380px] h-[220px] sm:h-[260px] md:h-[280px] relative mx-auto shrink-0 flex items-center justify-center">
          <CrystalizedBall
            preset="plasma"
            color="#F25BD0"
            size={0.8}
            crackle={0.85}
            fill={0.5}
            interactive
            hoverStrength={0.7}
            state={orbState}
            audioLevel={audioLevel}
          />
        </div>

        {/* Current Question from Alex */}
        <div className="space-y-3 px-4 w-full">
          <h2 className="text-lg sm:text-xl md:text-2xl font-semibold text-neutral-100 tracking-tight leading-relaxed max-w-2xl mx-auto">
            &ldquo;{currentQuestion}&rdquo;
          </h2>

          {/* Live Candidate Speech Transcript Preview */}
          {liveTranscript ? (
            <div className="bg-neutral-900/80 border border-neutral-800 rounded-2xl p-4 max-w-xl mx-auto text-left shadow-xl backdrop-blur-sm transition-all">
              <div className="flex items-center justify-between pb-1.5 border-b border-neutral-800/60 mb-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping inline-block" />
                  Your Live Answer
                </span>
                <span className="text-[11px] text-neutral-400">
                  {orbState === "thinking" ? "Submitting to Alex..." : "Speaking (or click Done)"}
                </span>
              </div>
              <p className="text-sm sm:text-base text-neutral-200 leading-relaxed">
                {liveTranscript}
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              <p className="text-xs text-neutral-400 font-medium">
                {orbState === "speaking"
                  ? "Alex is speaking (listen or click Interrupt to cut in)"
                  : orbState === "thinking"
                  ? "Alex is evaluating your answer and formulating the next response..."
                  : isMuted
                  ? "Microphone is muted — click 'Unmute Mic' below"
                  : "Alex is listening. Speak your answer, pause when finished."}
              </p>
              {orbState === "speaking" && (
                <div className="flex justify-center pt-0.5">
                  <Button
                    type="button"
                    onClick={handleInterrupt}
                    className="rounded-full bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/40 text-xs px-4 py-1.5 h-8 font-medium gap-1.5 transition-all shadow-xs"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    <span>Interrupt Alex (or press Space)</span>
                  </Button>
                </div>
              )}
            </div>
          )}

          {/* Optional Direct Text Answer Input */}
          {showTextInput && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (manualText.trim()) submitAnswer(manualText.trim());
              }}
              className="flex gap-2 max-w-xl mx-auto w-full pt-2"
            >
              <input
                type="text"
                value={manualText}
                onChange={(e) => setManualText(e.target.value)}
                placeholder="Type your answer to Alex here..."
                disabled={orbState === "thinking" || orbState === "speaking"}
                className="flex-1 bg-neutral-900/90 border border-neutral-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-pink-500 placeholder:text-neutral-500"
              />
              <Button
                type="submit"
                disabled={!manualText.trim() || orbState === "thinking" || orbState === "speaking"}
                className="rounded-xl px-4 bg-pink-600 hover:bg-pink-700 text-white font-medium"
              >
                <Send className="h-4 w-4" />
              </Button>
            </form>
          )}
        </div>
      </div>

      {/* 3. Bottom Controls */}
      <div className="shrink-0 flex flex-wrap items-center justify-between gap-3 border-t border-neutral-800/80 pt-3 z-20">
        {/* Left Side: Mic & Text toggles */}
        <div className="flex items-center gap-2">
          {/* Mute Toggle */}
          <Button
            type="button"
            onClick={toggleMute}
            variant="outline"
            className={`rounded-full h-11 px-5 gap-2.5 font-semibold text-xs border transition-all ${
              isMuted
                ? "bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border-rose-500/40"
                : "bg-neutral-900 hover:bg-neutral-800 text-neutral-200 border-neutral-700"
            }`}
          >
            {isMuted ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
            <span>{isMuted ? "Unmute Mic" : "Mute Mic"}</span>
          </Button>

          {/* Toggle Type Mode */}
          <Button
            type="button"
            onClick={() => setShowTextInput((prev) => !prev)}
            variant="outline"
            className={`rounded-full h-11 px-4 gap-2 font-semibold text-xs border transition-all ${
              showTextInput
                ? "bg-pink-600/20 text-pink-300 border-pink-500/40"
                : "bg-neutral-900 hover:bg-neutral-800 text-neutral-400 border-neutral-800"
            }`}
          >
            <Keyboard className="h-4 w-4" />
            <span className="hidden sm:inline">{showTextInput ? "Hide Text" : "Type Answer"}</span>
          </Button>
        </div>

        {/* Center / Action: Done Speaking / Interrupt / Send Button */}
        <div className="flex items-center gap-3">
          {orbState === "speaking" ? (
            <Button
              type="button"
              onClick={handleInterrupt}
              className="rounded-full h-11 px-6 gap-2 font-semibold text-xs bg-amber-600 hover:bg-amber-700 text-white shadow-lg shadow-amber-600/20 transition-all"
            >
              <Volume2 className="h-4 w-4" />
              <span>Interrupt Alex</span>
            </Button>
          ) : (
            <Button
              type="button"
              onClick={() => {
                const final = (speechBufferRef.current + " " + interimBufferRef.current).trim() || manualText.trim();
                if (final) submitAnswer(final);
              }}
              disabled={
                !(liveTranscript || manualText).trim() ||
                orbState === "thinking"
              }
              className={`rounded-full h-11 px-6 gap-2 font-semibold text-xs transition-all ${
                (liveTranscript || manualText).trim()
                  ? "bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-600/30 ring-2 ring-emerald-400/40"
                  : "bg-neutral-900 text-neutral-500 border border-neutral-800 cursor-not-allowed"
              }`}
            >
              <Send className="h-4 w-4" />
              <span>Done Speaking</span>
            </Button>
          )}

          {/* End Interview */}
          <Button
            type="button"
            onClick={handleEndEarly}
            disabled={isConcluding}
            variant="destructive"
            className="rounded-full h-11 px-6 gap-2 font-semibold text-xs bg-rose-600 hover:bg-rose-700 text-white shadow-lg shadow-rose-600/20"
          >
            {isConcluding ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <PhoneOff className="h-4 w-4" />
            )}
            <span>{isConcluding ? "Compiling Report..." : "Conclude Interview"}</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
