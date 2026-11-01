"use client";

import { TopicEntry } from "@/types/apex";
import { Clock, ChevronRight } from "lucide-react";

interface TopicsTimelineProps {
  topics: TopicEntry[];
  videoId: string;
}

function secondsToHMS(s: number): string {
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = Math.floor(s % 60);
  if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
  return `${m}:${String(sec).padStart(2, "0")}`;
}

export function TopicsTimeline({ topics, videoId }: TopicsTimelineProps) {
  if (!topics.length) {
    return (
      <div className="text-center py-8 text-neutral-600 text-sm">
        No topics extracted.
      </div>
    );
  }

  const openYouTube = (startSeconds: number) => {
    const url = `https://www.youtube.com/watch?v=${videoId}&t=${Math.floor(startSeconds)}s`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="space-y-1.5 max-h-[420px] overflow-y-auto pr-1 custom-scroll">
      {topics.map((topic, idx) => (
        <button
          key={idx}
          type="button"
          onClick={() => openYouTube(topic.start_seconds)}
          className="w-full text-left flex items-start gap-3 p-3 rounded-xl bg-[#0F0F12] hover:bg-[#16161A] border border-[#1E1E22] hover:border-[#2D2D35] transition-all group"
        >
          {/* Index pill */}
          <span className="shrink-0 w-6 h-6 rounded-lg bg-[#1C1C22] border border-[#2A2A33] text-[10px] font-bold text-neutral-400 flex items-center justify-center mt-0.5 group-hover:bg-[#4F46E5] group-hover:text-white group-hover:border-[#4F46E5] transition-all">
            {idx + 1}
          </span>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-white truncate">{topic.topic}</span>
              <ChevronRight className="h-3.5 w-3.5 text-neutral-600 group-hover:text-[#4F46E5] shrink-0 transition-colors" />
            </div>

            {/* Timestamp badge */}
            <div className="flex items-center gap-1.5 mt-0.5">
              <Clock className="h-3 w-3 text-neutral-600" />
              <span className="text-[11px] text-neutral-500 font-mono">
                {secondsToHMS(topic.start_seconds)}
                {topic.end_seconds > topic.start_seconds && (
                  <> → {secondsToHMS(topic.end_seconds)}</>
                )}
              </span>
            </div>

            {topic.summary && (
              <p className="text-xs text-neutral-500 mt-1 line-clamp-2">{topic.summary}</p>
            )}
          </div>
        </button>
      ))}
    </div>
  );
}

