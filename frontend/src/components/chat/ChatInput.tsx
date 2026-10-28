
"use client";

import React, { useState } from "react";
import {
  Send,
  Sparkles,
  Plus,
  X,
  ArrowUp,
  ChartNoAxesColumnIncreasing,
  Users,
  FileText,
} from "lucide-react";

interface ChatInputProps {
  onSend: (message: string) => void;
  disabled?: boolean;
}

const SUGGESTED_PROMPTS = [
  {
    label: "Close skill gaps",
    prompt: "How can I close my System Design gap for Google?",
    icon: ChartNoAxesColumnIncreasing,
  },
  {
    label: "Compare companies",
    prompt: "Analyze my culture fit with Microsoft vs Amazon",
    icon: Users,
  },
  {
    label: "Improve my resume",
    prompt:
      "What production projects prove Senior Cloud Architect readiness?",
    icon: FileText,
  },
];

export function ChatInput({ onSend, disabled = false }: ChatInputProps) {
  const [text, setText] = useState("");
  const [showPrompts, setShowPrompts] = useState(true);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const message = text.trim();

    if (!message || disabled) return;

    onSend(message);
    setText("");
    setShowPrompts(false);
  };

  const handleSuggestion = (prompt: string) => {
    if (disabled) return;

    onSend(prompt);
    setText("");
    setShowPrompts(false);
  };

  return (
    <div className="mx-auto w-full space-y-3">
      {/* Suggested prompts */}
      {showPrompts && (
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 px-1 text-xs font-medium text-slate-500">
            <Sparkles className="h-3.5 w-3.5 text-indigo-500" />
            <span>Try asking</span>

            <button
              type="button"
              onClick={() => setShowPrompts(false)}
              className="ml-auto rounded-md p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              aria-label="Hide suggested prompts"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-1">
            {SUGGESTED_PROMPTS.map((item) => {
              const Icon = item.icon;

              return (
                <button
                  key={item.label}
                  type="button"
                  disabled={disabled}
                  onClick={() => handleSuggestion(item.prompt)}
                  className="inline-flex shrink-0 items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-600 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Icon className="h-3.5 w-3.5" />
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Modern chat composer */}
      <form
        onSubmit={handleSubmit}
        className="relative rounded-[24px] border border-slate-200 bg-white p-2 shadow-[0_4px_20px_rgba(15,23,42,0.05)] transition-all duration-200 focus-within:border-indigo-300 focus-within:shadow-[0_4px_24px_rgba(79,70,229,0.10)]"
      >
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (
              e.key === "Enter" &&
              !e.shiftKey &&
              !e.nativeEvent.isComposing
            ) {
              e.preventDefault();
              e.currentTarget.form?.requestSubmit();
            }
          }}
          placeholder="Ask APEX anything about your career..."
          disabled={disabled}
          rows={2}
          aria-label="Message APEX Career Advisor"
          className="block max-h-40 min-h-[52px] w-full resize-y border-0 bg-transparent px-3 py-3 text-sm leading-6 text-slate-800 outline-none placeholder:text-slate-400 focus:outline-none focus:ring-0 disabled:cursor-not-allowed disabled:opacity-60"
        />

        <div className="flex items-center justify-between gap-3 px-1 pb-1">
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled
              title="Attachments are not enabled yet"
              aria-label="Attachments unavailable"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-400 transition"
            >
              <Plus className="h-4 w-4" />
            </button>

            <span className="hidden text-[11px] text-slate-400 sm:inline">
              Career guidance · AI-powered
            </span>
          </div>

          <button
            type="submit"
            disabled={!text.trim() || disabled}
            aria-label={disabled ? "APEX is responding" : "Send message"}
            title="Send message"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-white shadow-sm transition hover:bg-indigo-700 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none"
          >
            {disabled ? (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-400 border-t-transparent" />
            ) : (
              <ArrowUp className="h-5 w-5" />
            )}
          </button>
        </div>
      </form>

      <p className="px-2 text-center text-[10px] leading-4 text-slate-400 sm:text-[11px]">
        APEX can make mistakes. Verify important career decisions.
      </p>
    </div>
  );
}
