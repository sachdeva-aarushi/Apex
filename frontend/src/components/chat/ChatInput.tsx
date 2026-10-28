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
import { Button } from "@/components/ui/button";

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
          <div className="flex items-center gap-1.5 px-1 text-xs font-medium text-neutral-500">
            <Sparkles className="h-3.5 w-3.5 text-[#141414]" />
            <span>Try asking</span>

            <button
              type="button"
              onClick={() => setShowPrompts(false)}
              className="ml-auto rounded-md p-1 text-neutral-400 transition hover:bg-neutral-100 hover:text-black"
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
                  className="inline-flex shrink-0 items-center gap-2 rounded-full border border-[#E4E4E7] bg-white px-3.5 py-1.5 text-xs font-medium text-neutral-700 transition hover:border-black hover:bg-neutral-50 hover:text-black disabled:cursor-not-allowed disabled:opacity-50"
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
        className="relative rounded-2xl border border-[#E4E4E7] bg-white p-2 shadow-xs transition-all duration-200 focus-within:border-black"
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
          className="block max-h-40 min-h-[52px] w-full resize-y border-0 bg-transparent px-3 py-3 text-sm leading-6 text-[#141414] outline-none placeholder:text-neutral-400 focus:outline-none focus:ring-0 disabled:cursor-not-allowed disabled:opacity-60"
        />

        <div className="flex items-center justify-between gap-3 px-1 pb-1">
          <div className="flex items-center gap-2">
            <span className="hidden text-[11px] text-neutral-400 sm:inline">
              Career guidance · AI-grounded
            </span>
          </div>

          <Button
            type="submit"
            disabled={!text.trim() || disabled}
            aria-label={disabled ? "APEX is responding" : "Send message"}
            title="Send message"
            className="h-9 px-4 rounded-full gap-2 bg-[#141414] hover:bg-neutral-800 text-white shadow-xs font-semibold cursor-pointer shrink-0"
          >
            {disabled ? (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
            ) : (
              <>
                <Send className="h-3.5 w-3.5" />
                <span className="text-xs">Send</span>
              </>
            )}
          </Button>
        </div>
      </form>

      <p className="px-2 text-center text-[10px] leading-4 text-neutral-400 sm:text-[11px]">
        APEX can make mistakes. Verify important career decisions.
      </p>
    </div>
  );
}
