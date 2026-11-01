"use client";

import { useState, useEffect } from "react";
import {
  BookOpen,
  List,
  MessageSquare,
  Link2,
  ExternalLink,
  AlertCircle,
  CheckCircle2,
  Video,
} from "lucide-react";
import { useHelper } from "@/hooks/useHelper";
import { VideoInput } from "@/components/helper/VideoInput";
import { TopicsTimeline } from "@/components/helper/TopicsTimeline";
import { HelperChat } from "@/components/helper/HelperChat";
import { LinkVideoModal } from "@/components/helper/LinkVideoModal";

type TabId = "topics" | "chat";

export default function HelperPage() {
  const {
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
  } = useHelper();

  const [activeTab, setActiveTab] = useState<TabId>("topics");
  const [showLinkModal, setShowLinkModal] = useState(false);

  useEffect(() => {
    loadLinks();
  }, [loadLinks]);

  // Auto-switch to chat tab after transcription
  useEffect(() => {
    if (transcribeData && messages.length === 0) {
      setActiveTab("topics");
    }
  }, [transcribeData]);

  const handleTranscribe = (url: string) => {
    setVideoUrl(url);
    transcribe(url);
  };

  const handleReset = () => {
    reset();
    setActiveTab("topics");
  };

  const hasData = !!transcribeData;

  return (
    <div className="min-h-screen bg-[#080809] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* ── Page Header ────────────────────────────────────────────── */}
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <BookOpen className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white tracking-tight">The Helper</h1>
              <p className="text-xs text-neutral-500 mt-0.5">
                YouTube video learning assistant — ask any question, get exact timestamps
              </p>
            </div>
          </div>

          {/* Linked videos count */}
          {linkedVideos.length > 0 && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0F0F14] border border-[#1E1E28] text-xs text-neutral-500">
              <Link2 className="h-3.5 w-3.5 text-indigo-400" />
              {linkedVideos.length} linked video{linkedVideos.length !== 1 ? "s" : ""}
            </div>
          )}
        </div>

        {/* ── URL Input ───────────────────────────────────────────────── */}
        <div className="bg-[#0D0D12] border border-[#1E1E28] rounded-2xl p-4">
          <VideoInput
            onTranscribe={handleTranscribe}
            isTranscribing={isTranscribing}
            currentUrl={videoUrl}
            onReset={handleReset}
            hasData={hasData}
          />

          {/* Error banner */}
          {transcribeError && (
            <div className="mt-3 flex items-start gap-2.5 px-3.5 py-3 rounded-xl bg-red-500/5 border border-red-500/20 text-sm text-red-400">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{transcribeError}</span>
            </div>
          )}

          {/* Success stats */}
          {hasData && !isTranscribing && (
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1.5 text-xs text-emerald-400">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {transcribeData!.total_segments} segments fetched
              </div>
              <div className="flex items-center gap-1.5 text-xs text-indigo-400">
                <List className="h-3.5 w-3.5" />
                {transcribeData!.topics.length} topics extracted
              </div>
              {/* Link video button */}
              <button
                type="button"
                onClick={() => setShowLinkModal(true)}
                className="ml-auto flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#1A1A22] border border-[#2A2A35] hover:border-[#4F46E5] text-xs text-neutral-400 hover:text-indigo-300 transition-all"
              >
                <Link2 className="h-3.5 w-3.5" />
                Connect to lecture
              </button>
            </div>
          )}
        </div>

        {/* ── Main Content ────────────────────────────────────────────── */}
        {hasData ? (
          <div className="grid lg:grid-cols-5 gap-4 items-start">
            {/* Left panel — Topics + Tab switcher */}
            <div className="lg:col-span-2 bg-[#0D0D12] border border-[#1E1E28] rounded-2xl overflow-hidden">
              {/* Tabs */}
              <div className="flex border-b border-[#1E1E28]">
                {(
                  [
                    { id: "topics" as TabId, label: "Topics", icon: List },
                    { id: "chat" as TabId, label: "Ask AI", icon: MessageSquare },
                  ] as const
                ).map(({ id, label, icon: Icon }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setActiveTab(id)}
                    className={`flex-1 flex items-center justify-center gap-1.5 py-3 text-xs font-semibold transition-all border-b-2 ${
                      activeTab === id
                        ? "border-indigo-500 text-indigo-400 bg-indigo-500/5"
                        : "border-transparent text-neutral-500 hover:text-neutral-300"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {label}
                  </button>
                ))}
              </div>

              <div className="p-3">
                {activeTab === "topics" ? (
                  <TopicsTimeline
                    topics={transcribeData!.topics}
                    videoId={transcribeData!.video_id}
                  />
                ) : (
                  /* Embedded mini chat for small screens */
                  <div className="lg:hidden h-[420px] flex flex-col">
                    <HelperChat
                      messages={messages}
                      isAsking={isAsking}
                      onAsk={ask}
                      videoId={transcribeData!.video_id}
                      disabled={false}
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Right panel — Full chat (desktop) */}
            <div className="hidden lg:flex lg:col-span-3 flex-col bg-[#0D0D12] border border-[#1E1E28] rounded-2xl overflow-hidden" style={{ height: "560px" }}>
              {/* Chat header */}
              <div className="flex items-center gap-2 px-4 py-3 border-b border-[#1E1E28]">
                <MessageSquare className="h-4 w-4 text-indigo-400" />
                <span className="text-sm font-semibold text-white">Ask about this video</span>
                {transcribeData && (
                  <a
                    href={`https://www.youtube.com/watch?v=${transcribeData.video_id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ml-auto flex items-center gap-1 text-xs text-neutral-600 hover:text-indigo-400 transition-colors"
                  >
                    <Video className="h-3.5 w-3.5" />
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
              <HelperChat
                messages={messages}
                isAsking={isAsking}
                onAsk={ask}
                videoId={transcribeData!.video_id}
                disabled={false}
              />
            </div>
          </div>
        ) : (
          /* ── Empty state ──────────────────────────────────────────── */
          <div className="bg-[#0D0D12] border border-[#1E1E28] rounded-2xl p-12 flex flex-col items-center text-center gap-5">
            <div className="w-16 h-16 rounded-3xl bg-gradient-to-br from-indigo-500/10 to-violet-600/10 border border-indigo-500/10 flex items-center justify-center">
              <BookOpen className="h-8 w-8 text-indigo-400" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Paste a YouTube link to get started</h2>
              <p className="text-sm text-neutral-500 mt-1.5 max-w-md">
                The Helper will fetch the transcript, extract topics with exact timestamps, and let you ask
                questions like &ldquo;What was polymorphism?&rdquo; — with jump-to links right into the video.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 justify-center text-xs text-neutral-600">
              {[
                "✦ AI-extracted topics with timestamps",
                "✦ Jump to exact video moment",
                "✦ Connect videos to your lecture notes",
                "✦ Ask in plain English",
              ].map((f) => (
                <span key={f} className="px-3 py-1.5 rounded-xl bg-[#0F0F14] border border-[#1E1E28]">
                  {f}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Linked videos panel */}
        {linkedVideos.length > 0 && (
          <div className="bg-[#0D0D12] border border-[#1E1E28] rounded-2xl p-4">
            <h3 className="text-xs font-bold text-neutral-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
              <Link2 className="h-3.5 w-3.5 text-indigo-400" />
              Connected Videos
            </h3>
            <div className="space-y-2">
              {linkedVideos.map((lk, i) => (
                <div key={i} className="flex items-center gap-3 p-2.5 rounded-xl bg-[#0A0A0E] border border-[#1A1A22]">
                  <div className="w-7 h-7 rounded-lg bg-[#1A1A24] border border-[#2A2A35] flex items-center justify-center shrink-0">
                    <Video className="h-3.5 w-3.5 text-neutral-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-white truncate">{lk.lecture_topic}</p>
                    <a
                      href={lk.video_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] text-neutral-600 hover:text-indigo-400 transition-colors truncate block"
                    >
                      {lk.video_url}
                    </a>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setVideoUrl(lk.video_url);
                      transcribe(lk.video_url);
                    }}
                    className="shrink-0 px-2.5 py-1.5 rounded-lg bg-[#1A1A22] border border-[#2A2A35] text-[11px] text-neutral-400 hover:text-white hover:border-[#4F46E5] transition-all"
                  >
                    Load
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Link Video Modal */}
      {showLinkModal && transcribeData && (
        <LinkVideoModal
          videoUrl={videoUrl}
          onLink={async (topic) => {
            const result = await linkVideo(topic);
            return result;
          }}
          onClose={() => setShowLinkModal(false)}
          isLinking={isLinking}
        />
      )}
    </div>
  );
}

