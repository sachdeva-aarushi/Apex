"use client";

import React, { useState, useEffect, useMemo } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import {
  Calendar,
  Building2,
  ChevronDown,
  ChevronUp,
  Clock,
  Sparkles,
  Inbox,
  Loader2,
  Trophy,
  Activity,
  CheckCircle2,
} from "lucide-react";

interface PastSessionItem {
  session_id: string;
  interview_type: string;
  difficulty: string;
  target_role: string;
  target_company: string;
  created_at: string;
  overall_score?: number;
  feedback_report?: string;
}

interface PastSessionsProps {
  candidateId: string;
}

export default function PastSessions({ candidateId }: PastSessionsProps) {
  const [sessions, setSessions] = useState<PastSessionItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    async function fetchSessions() {
      try {
        setIsLoading(true);
        const cid = candidateId || "demo-candidate-123e4567-e89b";
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
        const res = await fetch(`${apiUrl}/interview/sessions/${cid}`);
        if (res.ok) {
          const data = await res.json();
          setSessions(data || []);
        }
      } catch (err) {
        console.warn("Failed to load interview history:", err);
      } finally {
        setIsLoading(false);
      }
    }

    void fetchSessions();
  }, [candidateId]);

  // Calculated Stats
  const stats = useMemo(() => {
    if (sessions.length === 0) return null;
    const scores = sessions
      .map((s) => s.overall_score)
      .filter((s): s is number => typeof s === "number");
    if (scores.length === 0) return { count: sessions.length, avg: 0, best: 0 };
    const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
    const best = Math.max(...scores);
    return {
      count: sessions.length,
      avg: Number(avg.toFixed(1)),
      best: Number(best.toFixed(1)),
    };
  }, [sessions]);

  const getScoreStyle = (score: number) => {
    if (score >= 7.0) {
      return {
        text: "text-emerald-700",
        bg: "bg-emerald-50",
        border: "border-emerald-200",
      };
    }
    if (score >= 6.0) {
      return {
        text: "text-amber-700",
        bg: "bg-amber-50",
        border: "border-amber-200",
      };
    }
    return {
      text: "text-rose-700",
      bg: "bg-rose-50",
      border: "border-rose-200",
    };
  };

  if (isLoading) {
    return (
      <SpotlightCard className="p-8 rounded-2xl bg-white border border-[#E4E4E7] shadow-2xs text-center">
        <div className="flex flex-col items-center justify-center space-y-2.5 text-neutral-400">
          <Loader2 className="h-5 w-5 animate-spin text-pink-600" />
          <p className="text-xs font-semibold text-neutral-600">Retrieving past interview history...</p>
        </div>
      </SpotlightCard>
    );
  }

  if (sessions.length === 0) {
    return (
      <SpotlightCard className="p-8 rounded-2xl bg-white border border-[#E4E4E7] shadow-2xs text-center space-y-3">
        <div className="w-12 h-12 rounded-2xl bg-pink-50 border border-pink-100 flex items-center justify-center text-pink-600 mx-auto">
          <Inbox className="h-6 w-6" />
        </div>
        <div className="max-w-xs mx-auto">
          <h3 className="text-sm font-bold text-[#141414]">No Past Sessions Recorded</h3>
          <p className="text-xs text-neutral-500 mt-1 leading-relaxed">
            Configure your round parameters on the left and launch your first live mock to see your diagnostic reports and score history here.
          </p>
        </div>
      </SpotlightCard>
    );
  }

  return (
    <div className="space-y-4">
      {/* 1. Header with Stats Strip */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-pink-600" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500">
              Interview History ({sessions.length})
            </h3>
          </div>
          <span className="text-[11px] text-neutral-400 font-medium">
            Active calibration records
          </span>
        </div>

        {stats && (
          <div className="grid grid-cols-3 gap-2 p-3 bg-neutral-50 rounded-2xl border border-neutral-200/80">
            <div className="text-center">
              <span className="text-[10px] uppercase font-bold text-neutral-400">Completed</span>
              <p className="text-base font-black text-neutral-900">{stats.count}</p>
            </div>
            <div className="text-center border-x border-neutral-200">
              <span className="text-[10px] uppercase font-bold text-neutral-400">Avg Score</span>
              <p className="text-base font-black text-pink-600">{stats.avg} <span className="text-[10px] font-semibold text-neutral-400">/10</span></p>
            </div>
            <div className="text-center">
              <span className="text-[10px] uppercase font-bold text-neutral-400">Best Score</span>
              <p className="text-base font-black text-emerald-600">{stats.best} <span className="text-[10px] font-semibold text-neutral-400">/10</span></p>
            </div>
          </div>
        )}
      </div>

      {/* 2. Session Cards List */}
      <div className="space-y-2.5">
        {sessions.map((s) => {
          const isExpanded = expandedId === s.session_id;
          const score = typeof s.overall_score === "number" ? s.overall_score : 7.0;
          const scoreStyle = getScoreStyle(score);

          const formattedDate = new Date(s.created_at).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          });

          return (
            <SpotlightCard
              key={s.session_id}
              className={`p-4 rounded-2xl bg-white border transition-all ${
                isExpanded
                  ? "border-pink-300 ring-2 ring-pink-500/10 shadow-xs"
                  : "border-[#E4E4E7] hover:border-neutral-300"
              }`}
            >
              <div
                onClick={() => setExpandedId(isExpanded ? null : s.session_id)}
                className="cursor-pointer flex items-center justify-between gap-3"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 mb-1">
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-neutral-100 text-neutral-700 border border-neutral-200">
                      {s.interview_type.replace("_", " ")}
                    </span>
                    <span className="text-[10px] font-medium text-neutral-400 uppercase">
                      {s.difficulty}
                    </span>
                  </div>

                  <h4 className="text-xs sm:text-sm font-bold text-[#141414] truncate">
                    {s.target_role}
                  </h4>

                  <p className="text-[11px] text-neutral-500 flex items-center gap-1.5 mt-0.5">
                    <Building2 className="h-3 w-3 shrink-0 text-neutral-400" />
                    <span className="truncate">{s.target_company || "General Tech"}</span>
                    <span>·</span>
                    <Calendar className="h-3 w-3 shrink-0 text-neutral-400" />
                    <span>{formattedDate}</span>
                  </p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  {/* Score Badge */}
                  <div
                    className={`px-2.5 py-1 rounded-xl border text-center font-black text-xs ${scoreStyle.bg} ${scoreStyle.text} ${scoreStyle.border}`}
                  >
                    <span>{score.toFixed(1)}</span>
                    <span className="text-[9px] font-semibold opacity-70 ml-0.5">/10</span>
                  </div>

                  {isExpanded ? (
                    <ChevronUp className="h-4 w-4 text-neutral-400" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-neutral-400" />
                  )}
                </div>
              </div>

              {/* Collapsible Feedback Preview */}
              {isExpanded && s.feedback_report && (
                <div className="mt-3 pt-3 border-t border-neutral-100 text-xs text-neutral-700 leading-relaxed animate-fadeIn">
                  <div className="prose prose-xs max-w-none text-neutral-700 space-y-2">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {s.feedback_report}
                    </ReactMarkdown>
                  </div>
                </div>
              )}
            </SpotlightCard>
          );
        })}
      </div>
    </div>
  );
}
