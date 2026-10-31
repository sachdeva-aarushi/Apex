"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { SessionFeedbackData } from "./LiveInterview";
import {
  CheckCircle2,
  Sparkles,
  Download,
  RotateCcw,
  LayoutDashboard,
  ChevronDown,
  ChevronUp,
  Award,
  FileText,
} from "lucide-react";

interface SessionFeedbackProps {
  feedback: SessionFeedbackData;
  targetRole: string;
  targetCompany: string;
  onRetake: () => void;
  onGoToDashboard: () => void;
}

export default function SessionFeedback({
  feedback,
  targetRole,
  targetCompany,
  onRetake,
  onGoToDashboard,
}: SessionFeedbackProps) {
  const [showTranscript, setShowTranscript] = useState(false);

  const score = Number(feedback.overallScore) || 7.5;

  const getScoreColor = (val: number) => {
    if (val >= 7.0) {
      return {
        text: "text-emerald-700",
        border: "border-emerald-300",
        bg: "bg-emerald-50",
        stroke: "#10B981",
      };
    }
    if (val >= 5.0) {
      return {
        text: "text-amber-700",
        border: "border-amber-300",
        bg: "bg-amber-50",
        stroke: "#F59E0B",
      };
    }
    return {
      text: "text-rose-700",
      border: "border-rose-300",
      bg: "bg-rose-50",
      stroke: "#EF4444",
    };
  };

  const colorConfig = getScoreColor(score);
  const strokeDashoffset = 283 - (283 * (score * 10)) / 100;

  const handlePrint = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 py-6 animate-fadeIn">
      {/* 1. Header Banner with SVG Score Circle */}
      <SpotlightCard className="p-8 rounded-2xl bg-white border border-[#E4E4E7] shadow-sm flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-2 text-center md:text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold">
            <CheckCircle2 className="h-4 w-4" />
            <span>Interview Successfully Completed</span>
          </div>
          <h1 className="text-2xl font-black text-[#141414] tracking-tight">
            Performance Diagnostic Report
          </h1>
          <p className="text-sm text-neutral-500">
            Mock assessment for <span className="font-semibold text-neutral-900">{targetRole}</span>{" "}
            {targetCompany ? `@ ${targetCompany}` : ""}
          </p>
        </div>

        {/* Circular Radial Score Meter */}
        <div className="flex flex-col items-center">
          <div className="relative w-28 h-28 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="45"
                fill="transparent"
                stroke="#F4F4F5"
                strokeWidth="8"
              />
              <circle
                cx="50"
                cy="50"
                r="45"
                fill="transparent"
                stroke={colorConfig.stroke}
                strokeWidth="8"
                strokeDasharray="283"
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                className="transition-all duration-1000 ease-out"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className={`text-2xl font-black tracking-tight ${colorConfig.text}`}>
                {score.toFixed(1)}
              </span>
              <span className="text-[10px] uppercase font-bold text-neutral-400">
                Score / 10
              </span>
            </div>
          </div>
        </div>
      </SpotlightCard>

      {/* 2. Structured Markdown Report */}
      <SpotlightCard className="p-8 rounded-2xl bg-white border border-[#E4E4E7] shadow-sm space-y-6">
        <div className="flex items-center justify-between border-b border-neutral-100 pb-4">
          <div className="flex items-center gap-2">
            <Award className="h-5 w-5 text-indigo-600" />
            <h2 className="text-base font-bold text-[#141414]">
              Interviewer Evaluation & Strategic Advice
            </h2>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={handlePrint}
            className="rounded-full gap-1.5 text-xs font-semibold"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Download Report</span>
          </Button>
        </div>

        {/* Markdown Rendered Content */}
        <div className="prose prose-sm max-w-none text-neutral-700 leading-relaxed space-y-4">
          {feedback.sessionFeedback
            .split("\n\n")
            .filter(Boolean)
            .map((block, idx) => {
              if (block.startsWith("###")) {
                const title = block.replace("###", "").trim();
                return (
                  <h3
                    key={idx}
                    className="text-sm font-bold text-[#141414] uppercase tracking-wider pt-3 pb-1 border-b border-neutral-100"
                  >
                    {title}
                  </h3>
                );
              }
              return (
                <div key={idx} className="text-xs sm:text-sm whitespace-pre-line text-neutral-600">
                  {block}
                </div>
              );
            })}
        </div>
      </SpotlightCard>

      {/* 3. Collapsible Transcript */}
      {feedback.messages && feedback.messages.length > 0 && (
        <SpotlightCard className="p-6 rounded-2xl bg-white border border-[#E4E4E7] shadow-sm">
          <button
            type="button"
            onClick={() => setShowTranscript(!showTranscript)}
            className="w-full flex items-center justify-between text-left cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-neutral-500" />
              <h3 className="text-sm font-bold text-[#141414]">
                Review Complete Dialogue Transcript ({feedback.messages.length} messages)
              </h3>
            </div>
            {showTranscript ? (
              <ChevronUp className="h-4 w-4 text-neutral-500" />
            ) : (
              <ChevronDown className="h-4 w-4 text-neutral-500" />
            )}
          </button>

          {showTranscript && (
            <div className="mt-4 pt-4 border-t border-neutral-100 space-y-3 max-h-96 overflow-y-auto pr-2">
              {feedback.messages.map((m, i) => (
                <div
                  key={i}
                  className={`p-3.5 rounded-xl text-xs sm:text-sm ${
                    m.role === "interviewer"
                      ? "bg-indigo-50/70 border border-indigo-100 text-indigo-950"
                      : "bg-neutral-50 border border-neutral-200 text-neutral-800 ml-4"
                  }`}
                >
                  <p className="text-[10px] font-bold uppercase tracking-wider mb-1 text-neutral-400">
                    {m.role === "interviewer" ? "Alex (Interviewer)" : "Candidate"}
                  </p>
                  <p className="leading-relaxed">{m.content}</p>
                </div>
              ))}
            </div>
          )}
        </SpotlightCard>
      )}

      {/* 4. Action Buttons */}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
        <Button
          onClick={onRetake}
          size="lg"
          className="w-full sm:w-auto rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-sm gap-2 h-11 px-8"
        >
          <RotateCcw className="h-4 w-4" />
          <span>Retake Another Interview</span>
        </Button>

        <Button
          onClick={onGoToDashboard}
          variant="outline"
          size="lg"
          className="w-full sm:w-auto rounded-xl border-neutral-300 text-neutral-800 hover:bg-neutral-100 font-bold text-sm gap-2 h-11 px-8"
        >
          <LayoutDashboard className="h-4 w-4" />
          <span>Go to Dashboard</span>
        </Button>
      </div>
    </div>
  );
}

