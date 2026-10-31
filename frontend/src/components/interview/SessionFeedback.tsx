"use client";

import React, { useState, useMemo } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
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
  AlertTriangle,
  Target,
  Rocket,
  ShieldAlert,
  ShieldCheck,
  TrendingUp,
  Star,
  Zap,
} from "lucide-react";

interface SessionFeedbackProps {
  feedback: SessionFeedbackData;
  targetRole: string;
  targetCompany: string;
  onRetake: () => void;
  onGoToDashboard: () => void;
}

/**
 * Normalizes any LLM output so markdown headings and bullet lists
 * have clean line breaks and proper syntax regardless of how the LLM formatted them.
 */
function normalizeFeedback(raw: string): string {
  if (!raw) return "";
  let text = raw;

  // Normalize header anchors and consume any duplicate/stray leading emojis
  text = text.replace(
    /[🎯🌟🛠️🚀\s]*(?:###?\s*)?[🎯🌟🛠️🚀\s]*(?:EXECUTIVE VERDICT|Executive Verdict)[:\s]*/gi,
    "\n\n### 🎯 Executive Verdict\n\n"
  );
  text = text.replace(
    /[🎯🌟🛠️🚀\s]*(?:###?\s*)?[🎯🌟🛠️🚀\s]*(?:KEY STRENGTHS DEMONSTRATED|Key Strengths Demonstrated|KEY STRENGTHS|Key Strengths)[:\s]*/gi,
    "\n\n### 🌟 Key Strengths Demonstrated\n\n"
  );
  text = text.replace(
    /[🎯🌟🛠️🚀\s]*(?:###?\s*)?[🎯🌟🛠️🚀\s]*(?:AREAS FOR IMPROVEMENT|Areas for Improvement)[:\s]*/gi,
    "\n\n### 🛠️ Areas for Improvement\n\n"
  );
  text = text.replace(
    /[🎯🌟🛠️🚀\s]*(?:###?\s*)?[🎯🌟🛠️🚀\s]*(?:IMMEDIATE ACTION ITEM|Immediate Action Item)[:\s]*/gi,
    "\n\n### 🚀 Immediate Action Item\n\n"
  );

  // Ensure bullet points are on new lines
  text = text.replace(/([^\n])\s*([*•-])\s*\*\*/g, "$1\n\n* **");
  text = text.replace(/([^\n])\s*(\d+\.)\s*\*\*/g, "$1\n\n$2 **");

  return text.trim();
}

/**
 * Breaks the normalized text into structured sections
 */
interface ParsedSections {
  verdict: string;
  strengths: string;
  improvements: string;
  actionItem: string;
  other: string;
}

function parseSections(normalized: string): ParsedSections {
  const result: ParsedSections = {
    verdict: "",
    strengths: "",
    improvements: "",
    actionItem: "",
    other: "",
  };

  const sections = normalized.split(/(?=###\s*[🎯🌟🛠️🚀])/g);

  for (const sec of sections) {
    const trimmed = sec.trim();
    if (/executive verdict/i.test(trimmed)) {
      result.verdict = trimmed.replace(/###\s*[🎯🌟🛠️🚀]?\s*Executive Verdict/i, "").trim();
    } else if (/key strengths/i.test(trimmed)) {
      result.strengths = trimmed.replace(/###\s*[🎯🌟🛠️🚀]?\s*Key Strengths Demonstrated/i, "").trim();
    } else if (/areas for improvement/i.test(trimmed)) {
      result.improvements = trimmed.replace(/###\s*[🎯🌟🛠️🚀]?\s*Areas for Improvement/i, "").trim();
    } else if (/immediate action item/i.test(trimmed)) {
      result.actionItem = trimmed.replace(/###\s*[🎯🌟🛠️🚀]?\s*Immediate Action Item/i, "").trim();
    } else {
      // Only keep 'other' if it contains actual sentences (not stray emojis or whitespace)
      const cleanText = trimmed.replace(/[^a-zA-Z0-9]/g, "");
      if (cleanText.length >= 25) {
        result.other += (result.other ? "\n\n" : "") + trimmed;
      }
    }
  }

  return result;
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

  // Normalized and parsed sections
  const normalizedText = useMemo(
    () => normalizeFeedback(feedback.sessionFeedback || ""),
    [feedback.sessionFeedback]
  );

  const parsed = useMemo(() => parseSections(normalizedText), [normalizedText]);

  // Determine readiness category
  const verdictUpper = (parsed.verdict || normalizedText).toUpperCase();
  let readinessState: "ready" | "nearly" | "needs_prep" = "needs_prep";
  if (verdictUpper.includes("NEEDS MORE PREPARATION") || verdictUpper.includes("NEEDS PREPARATION")) {
    readinessState = "needs_prep";
  } else if (verdictUpper.includes("NEARLY READY")) {
    readinessState = "nearly";
  } else if (verdictUpper.includes("READY")) {
    readinessState = "ready";
  } else if (score >= 7.5) {
    readinessState = "ready";
  } else if (score >= 5.5) {
    readinessState = "nearly";
  }

  const scoreConfig = useMemo(() => {
    if (readinessState === "ready") {
      return {
        badgeText: "Interview Ready · Highly Qualified",
        badgeBg: "bg-emerald-50 text-emerald-700 border-emerald-200",
        stroke: "#10B981",
        textColor: "text-emerald-700",
        verdictBorder: "border-emerald-300 bg-emerald-50/50",
        icon: <ShieldCheck className="h-5 w-5 text-emerald-600" />,
      };
    }
    if (readinessState === "nearly") {
      return {
        badgeText: "Nearly Ready · Minor Calibration Needed",
        badgeBg: "bg-amber-50 text-amber-700 border-amber-200",
        stroke: "#F59E0B",
        textColor: "text-amber-700",
        verdictBorder: "border-amber-300 bg-amber-50/50",
        icon: <TrendingUp className="h-5 w-5 text-amber-600" />,
      };
    }
    return {
      badgeText: "Needs Preparation · Focus On Feedback",
      badgeBg: "bg-rose-50 text-rose-700 border-rose-200",
      stroke: "#F43F5E",
      textColor: "text-rose-700",
      verdictBorder: "border-rose-300 bg-rose-50/40",
      icon: <ShieldAlert className="h-5 w-5 text-rose-600" />,
    };
  }, [readinessState]);

  const strokeDashoffset = 283 - (283 * (score * 10)) / 100;

  const handlePrint = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  // Shared markdown render components for clean typography
  const markdownComponents = {
    p: ({ children }: any) => (
      <p className="text-xs sm:text-sm text-neutral-700 leading-relaxed mb-3 last:mb-0">
        {children}
      </p>
    ),
    ul: ({ children }: any) => (
      <ul className="space-y-3 my-2 list-none p-0">{children}</ul>
    ),
    ol: ({ children }: any) => (
      <ol className="space-y-3 my-2 list-decimal pl-5 text-xs sm:text-sm text-neutral-700">
        {children}
      </ol>
    ),
    li: ({ children }: any) => (
      <li className="relative pl-6 text-xs sm:text-sm text-neutral-700 leading-relaxed bg-white/70 p-3 rounded-xl border border-neutral-100 shadow-2xs">
        <span className="absolute left-3 top-4 w-1.5 h-1.5 rounded-full bg-pink-500 inline-block" />
        {children}
      </li>
    ),
    strong: ({ children }: any) => (
      <strong className="font-bold text-neutral-900">{children}</strong>
    ),
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 py-4 animate-fadeIn">
      {/* 1. Header Banner & Executive Radial Meter */}
      <SpotlightCard className="p-6 sm:p-8 rounded-2xl bg-white border border-[#E4E4E7] shadow-sm">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-3 text-center md:text-left flex-1">
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${scoreConfig.badgeBg}`}
              >
                {scoreConfig.icon}
                <span>{scoreConfig.badgeText}</span>
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-neutral-100 text-neutral-600 border border-neutral-200">
                <Sparkles className="h-3 w-3 text-neutral-500" />
                Speech-to-Speech AI
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black text-[#141414] tracking-tight">
              Post-Interview Diagnostic Report
            </h1>

            <p className="text-sm text-neutral-500 max-w-xl">
              Calibrated mock evaluation for{" "}
              <span className="font-semibold text-neutral-900">{targetRole}</span>
              {targetCompany ? ` @ ${targetCompany}` : ""}.
            </p>

            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 pt-1">
              <Button
                variant="outline"
                size="sm"
                onClick={handlePrint}
                className="rounded-full gap-1.5 text-xs font-semibold h-8"
              >
                <Download className="h-3.5 w-3.5 text-neutral-600" />
                <span>Export / Print Report</span>
              </Button>
              <Button
                onClick={onRetake}
                variant="outline"
                size="sm"
                className="rounded-full gap-1.5 text-xs font-semibold h-8 hover:bg-neutral-100"
              >
                <RotateCcw className="h-3.5 w-3.5 text-neutral-600" />
                <span>Retake Mock</span>
              </Button>
            </div>
          </div>

          {/* Radial Score Gauge */}
          <div className="flex flex-col items-center justify-center shrink-0 p-3 bg-neutral-50/80 rounded-2xl border border-neutral-100">
            <div className="relative w-28 h-28 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r="42"
                  fill="transparent"
                  stroke="#E4E4E7"
                  strokeWidth="8"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="42"
                  fill="transparent"
                  stroke={scoreConfig.stroke}
                  strokeWidth="8"
                  strokeDasharray="264"
                  strokeDashoffset={264 - (264 * (score * 10)) / 100}
                  strokeLinecap="round"
                  className="transition-all duration-1000 ease-out"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className={`text-2xl font-black tracking-tight ${scoreConfig.textColor}`}>
                  {score.toFixed(1)}
                </span>
                <span className="text-[10px] uppercase font-bold text-neutral-400">
                  Overall / 10
                </span>
              </div>
            </div>
            <span className="text-[11px] font-bold text-neutral-500 mt-2 uppercase tracking-wider">
              Proficiency Benchmark
            </span>
          </div>
        </div>
      </SpotlightCard>

      {/* 2. Executive Verdict Banner */}
      {parsed.verdict && (
        <SpotlightCard
          className={`p-6 rounded-2xl border shadow-xs ${scoreConfig.verdictBorder}`}
        >
          <div className="flex items-start gap-3.5">
            <div className="w-9 h-9 rounded-xl bg-white border border-neutral-200 flex items-center justify-center shrink-0 shadow-2xs">
              <Target className="h-5 w-5 text-pink-600" />
            </div>
            <div className="space-y-1.5 flex-1">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-neutral-500">
                  Executive Verdict
                </span>
              </div>
              <div className="prose prose-sm max-w-none text-neutral-800 font-medium">
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={markdownComponents}
                >
                  {parsed.verdict}
                </ReactMarkdown>
              </div>
            </div>
          </div>
        </SpotlightCard>
      )}

      {/* 3. Key Strengths Demonstrated */}
      {parsed.strengths && (
        <SpotlightCard className="p-6 sm:p-7 rounded-2xl bg-white border border-[#E4E4E7] shadow-sm space-y-4">
          <div className="flex items-center gap-2.5 pb-2 border-b border-neutral-100">
            <div className="w-8 h-8 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600">
              <Star className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-[#141414] uppercase tracking-wide">
                Key Strengths Demonstrated
              </h2>
              <p className="text-xs text-neutral-500">
                Signals of competence and communication demonstrated during the session
              </p>
            </div>
          </div>

          <div className="prose prose-sm max-w-none text-neutral-700">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                ...markdownComponents,
                li: ({ children }: any) => (
                  <li className="relative pl-7 text-xs sm:text-sm text-neutral-800 leading-relaxed bg-emerald-50/40 p-3.5 rounded-xl border border-emerald-100 shadow-2xs">
                    <CheckCircle2 className="absolute left-2.5 top-3.5 h-3.5 w-3.5 text-emerald-600" />
                    {children}
                  </li>
                ),
              }}
            >
              {parsed.strengths}
            </ReactMarkdown>
          </div>
        </SpotlightCard>
      )}

      {/* 4. Areas for Improvement */}
      {parsed.improvements && (
        <SpotlightCard className="p-6 sm:p-7 rounded-2xl bg-white border border-[#E4E4E7] shadow-sm space-y-4">
          <div className="flex items-center gap-2.5 pb-2 border-b border-neutral-100">
            <div className="w-8 h-8 rounded-lg bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600">
              <AlertTriangle className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-[#141414] uppercase tracking-wide">
                Areas for Improvement & Strategic Calibration
              </h2>
              <p className="text-xs text-neutral-500">
                Actionable focus areas to close critical gaps before real-world screening
              </p>
            </div>
          </div>

          <div className="prose prose-sm max-w-none text-neutral-700">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                ...markdownComponents,
                li: ({ children }: any) => (
                  <li className="relative pl-7 text-xs sm:text-sm text-neutral-800 leading-relaxed bg-rose-50/40 p-3.5 rounded-xl border border-rose-100 shadow-2xs">
                    <Zap className="absolute left-2.5 top-3.5 h-3.5 w-3.5 text-rose-500" />
                    {children}
                  </li>
                ),
              }}
            >
              {parsed.improvements}
            </ReactMarkdown>
          </div>
        </SpotlightCard>
      )}

      {/* 5. Immediate Action Item */}
      {parsed.actionItem && (
        <SpotlightCard className="p-6 sm:p-7 rounded-2xl bg-gradient-to-r from-neutral-900 to-neutral-800 text-white border border-neutral-700 shadow-md">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-2 flex-1">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-pink-500/20 border border-pink-400/40 flex items-center justify-center text-pink-400">
                  <Rocket className="h-4 w-4" />
                </div>
                <span className="text-xs font-bold uppercase tracking-wider text-pink-400">
                  Immediate High-Impact Action Item
                </span>
              </div>
              <div className="prose prose-invert prose-sm max-w-none text-neutral-200">
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    p: ({ children }: any) => (
                      <p className="text-xs sm:text-sm text-neutral-200 leading-relaxed">
                        {children}
                      </p>
                    ),
                    strong: ({ children }: any) => (
                      <strong className="text-white font-bold">{children}</strong>
                    ),
                  }}
                >
                  {parsed.actionItem}
                </ReactMarkdown>
              </div>
            </div>

            <Button
              onClick={onRetake}
              className="rounded-xl bg-pink-500 hover:bg-pink-600 text-white font-bold text-xs h-9 px-4 shrink-0 shadow-sm gap-1.5"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Practice Now</span>
            </Button>
          </div>
        </SpotlightCard>
      )}

      {/* Fallback for unparsed or additional markdown text if substantive */}
      {parsed.other && parsed.other.replace(/[^a-zA-Z0-9]/g, "").length >= 30 && (
        <SpotlightCard className="p-6 rounded-2xl bg-white border border-[#E4E4E7] shadow-sm">
          <div className="prose prose-sm max-w-none text-neutral-700">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={markdownComponents}
            >
              {parsed.other}
            </ReactMarkdown>
          </div>
        </SpotlightCard>
      )}

      {/* 6. Collapsible Complete Transcript */}
      {feedback.messages && feedback.messages.length > 0 && (
        <SpotlightCard className="p-6 rounded-2xl bg-white border border-[#E4E4E7] shadow-sm">
          <button
            type="button"
            onClick={() => setShowTranscript(!showTranscript)}
            className="w-full flex items-center justify-between text-left cursor-pointer group"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-neutral-100 flex items-center justify-center text-neutral-600 group-hover:bg-neutral-200 transition-colors">
                <FileText className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#141414]">
                  Interview Transcript ({feedback.messages.length} exchanges)
                </h3>
                <p className="text-xs text-neutral-500">
                  Full dialogue between Alex and candidate
                </p>
              </div>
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

      {/* 7. Action Footer */}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
        <Button
          onClick={onRetake}
          size="lg"
          className="w-full sm:w-auto rounded-xl bg-neutral-900 hover:bg-black text-white font-bold text-sm shadow-sm gap-2 h-11 px-8"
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
