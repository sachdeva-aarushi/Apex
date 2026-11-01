"use client";

import { useState, useCallback, useRef } from "react";
import { helperApi } from "@/lib/helper-api";
import {
  HelperChatMessage,
  TopicEntry,
  TranscribeResponse,
  VideoLink,
} from "@/types/apex";

export function useHelper() {
  const [videoUrl, setVideoUrl] = useState("");
  const [transcribeData, setTranscribeData] = useState<TranscribeResponse | null>(null);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [transcribeError, setTranscribeError] = useState<string | null>(null);

  const [messages, setMessages] = useState<HelperChatMessage[]>([]);
  const [isAsking, setIsAsking] = useState(false);

  const [linkedVideos, setLinkedVideos] = useState<VideoLink[]>([]);
  const [isLinking, setIsLinking] = useState(false);
  const [linkError, setLinkError] = useState<string | null>(null);

  const msgIdRef = useRef(0);
  const nextId = () => `msg-${++msgIdRef.current}`;

  // ── Transcribe ──────────────────────────────────────────────────────────
  const transcribe = useCallback(async (url: string) => {
    const trimmedUrl = url.trim();
    if (!trimmedUrl) return;

    setIsTranscribing(true);
    setTranscribeError(null);
    setTranscribeData(null);
    setMessages([]);

    try {
      const data = await helperApi.transcribe(trimmedUrl);
      setTranscribeData(data);
      setVideoUrl(trimmedUrl);
    } catch (err) {
      setTranscribeError(err instanceof Error ? err.message : "Failed to process video.");
    } finally {
      setIsTranscribing(false);
    }
  }, []);

  // ── Ask a question ───────────────────────────────────────────────────────
  const ask = useCallback(
    async (question: string) => {
      if (!transcribeData || !question.trim()) return;

      const userMsg: HelperChatMessage = {
        id: nextId(),
        role: "user",
        content: question,
      };
      setMessages((prev) => [...prev, userMsg]);
      setIsAsking(true);

      try {
        const result = await helperApi.ask(
          question,
          videoUrl,
          transcribeData.topics,
          transcribeData.raw_transcript
        );

        const assistantMsg: HelperChatMessage = {
          id: nextId(),
          role: "assistant",
          content: result.answer,
          timestamps: result.timestamps,
          brief: result.brief,
        };
        setMessages((prev) => [...prev, assistantMsg]);
      } catch (err) {
        const errorMsg: HelperChatMessage = {
          id: nextId(),
          role: "assistant",
          content: "Sorry, I couldn't process that question. Please try again.",
        };
        setMessages((prev) => [...prev, errorMsg]);
      } finally {
        setIsAsking(false);
      }
    },
    [transcribeData, videoUrl]
  );

  // ── Link video to lecture ────────────────────────────────────────────────
  const linkVideo = useCallback(
    async (lectureTopic: string, candidateId: string = "demo-candidate") => {
      if (!videoUrl || !lectureTopic.trim()) return;
      setIsLinking(true);
      setLinkError(null);

      try {
        const result = await helperApi.linkVideo(videoUrl, lectureTopic, candidateId);
        if (result.linked && !result.duplicate) {
          const links = await helperApi.getLinks(candidateId);
          setLinkedVideos(links);
        }
        return result;
      } catch (err) {
        setLinkError(err instanceof Error ? err.message : "Failed to link video.");
        return null;
      } finally {
        setIsLinking(false);
      }
    },
    [videoUrl]
  );

  // ── Load existing links ──────────────────────────────────────────────────
  const loadLinks = useCallback(async (candidateId: string = "demo-candidate") => {
    try {
      const links = await helperApi.getLinks(candidateId);
      setLinkedVideos(links);
    } catch {
      // non-critical
    }
  }, []);

  const reset = useCallback(() => {
    setVideoUrl("");
    setTranscribeData(null);
    setTranscribeError(null);
    setMessages([]);
    setIsAsking(false);
    setIsTranscribing(false);
  }, []);

  return {
    videoUrl,
    setVideoUrl,
    transcribeData,
    isTranscribing,
    transcribeError,
    messages,
    isAsking,
    linkedVideos,
    isLinking,
    linkError,
    transcribe,
    ask,
    linkVideo,
    loadLinks,
    reset,
  };
}

