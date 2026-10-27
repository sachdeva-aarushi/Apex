import React, { useState } from "react";
import { Send, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ChatInputProps {
  onSend: (message: string) => void;
  disabled?: boolean;
}

const SUGGESTED_PROMPTS = [
  "How can I close my System Design gap for Google?",
  "Analyze my culture fit with Microsoft vs Amazon",
  "What projects demonstrate Senior Cloud Architect readiness?",
];

export function ChatInput({ onSend, disabled }: ChatInputProps) {
  const [text, setText] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (text.trim() && !disabled) {
      onSend(text.trim());
      setText("");
    }
  };

  return (
    <div className="space-y-3">
      {/* Suggested prompts chips */}
      <div className="flex flex-wrap gap-2 items-center">
        <span className="text-[11px] text-slate-500 flex items-center gap-1">
          <Sparkles className="h-3 w-3 text-indigo-400" /> Suggestions:
        </span>
        {SUGGESTED_PROMPTS.map((prompt, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => onSend(prompt)}
            disabled={disabled}
            className="text-[11px] px-2.5 py-1 rounded-full bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:border-slate-700 transition-colors disabled:opacity-50"
          >
            {prompt}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Ask APEX Advisor about benchmarks, gap remediation, or interviews..."
          disabled={disabled}
          className="flex-1 rounded-xl border border-slate-700 bg-slate-900/90 px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        />
        <Button
          type="submit"
          disabled={!text.trim() || disabled}
          className="h-auto px-5 rounded-xl gap-2"
        >
          <Send className="h-4 w-4" />
          <span className="hidden sm:inline">Send</span>
        </Button>
      </form>
    </div>
  );
}
