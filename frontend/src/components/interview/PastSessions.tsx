"use client";

import React, { useState, useEffect } from "react";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { Button } from "@/components/ui/button";
import {
  Calendar,
  Building2,
  Award,
  ChevronDown,
  ChevronUp,
  Clock,
  Sparkles,
  Inbox,
  Loader2,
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

  if (isLoading) {
    return (
      <SpotlightCard className="p-8 rounded-2xl bg-white border border-[#E4E4E7] shadow-xs text-center">
        <div className="flex flex-col items-center justify-center space-y-2 text-neutral-400">
          <Loader2 className="h-5 w-5 animate-spin text-indigo-600" />
          <p className="text-xs font-medium">Retrieving past interview transcripts...</p>
        </div>
      </SpotlightCard>
    );
  }

  if (sessions.length === 0) {
    return (
      <SpotlightCard className="p-8 rounded-2xl bg-white border border-[#E4E4E7] shadow-xs text-center space-y-3">
        <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 mx-auto">
          <Inbox className="h-6 w-6" />
        </div>
        <div className="max-w-xs mx-auto">
          <h3 className="text-sm font-bold text-[#141414]">No Past Sessions Yet</h3>
          <p className="text-xs text-neutral-500 mt-1">
            Complete your first voice mock interview on the left to see your score trajectory and diagnostic reports here.
          </p>
        </div>
      </SpotlightCard>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Clock className="h-4 w-4 text-indigo-600" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500">
            Interview History ({sessions.length})
          </h3>
        </div>
        <span className="text-[11px] text-neutral-400 font-medium">
          Stored in active memory
        </span>
      </div>

      <div className="space-y-3">
        {sessions.map((s) => {
          const isExpanded = expandedId === s.session_id;
          const score = s.overall_score || 7.0;
          const formattedDate = new Date(s.created_at).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          });

          return (
            <SpotlightCard
              key={s.session_id}
              className="p-5 rounded-2xl bg-white border border-[#E4E4E7] shadow-xs transition-all hover:border-neutral-300"
            >
              <div
                onClick={() => setExpandedId(isExpanded ? null : s.session_id)}
                className="cursor-pointer flex items-center justify-between"
              >
                <div>
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                      {s.interview_type.replace("_", " ")}
                    </span>
                    <span className="text-[10px] font-semibold text-neutral-400">
                      {s.difficulty}
                    </span>
                  </div>

                  <h4 className="text-sm font-bold text-[#141414]">
                    {s.target_role}
                  </h4>
                  <p className="text-xs text-neutral-500 flex items-center gap-1.5 mt-0.5">
                    <Building2 className="h-3 w-3" />
                    <span>{s.target_company}</span>
                    <span>·</span>
                    <Calendar className="h-3 w-3" />
                    <span>{formattedDate}</span>
                  </p>
                </div>

                <div className="flex items-center gap-4">
                  {/* Score Badge */}
                  <div className="text-right">
                    <span className="text-base font-black text-indigo-600">
                      {score.toFixed(1)}
                    </span>
                    <span className="text-[10px] font-semibold text-neutral-400">/10</span>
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
                <div className="mt-4 pt-4 border-t border-neutral-100 text-xs text-neutral-600 leading-relaxed whitespace-pre-line animate-fadeIn">
                  {s.feedback_report}
                </div>
              )}
            </SpotlightCard>
          );
        })}
      </div>
    </div>
  );
}

