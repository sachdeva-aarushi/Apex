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
  "What production projects prove Senior Cloud Architect readiness?",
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
        <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
          <Sparkles className="h-3 w-3 text-indigo-500" /> Prompts:
        </span>
        {SUGGESTED_PROMPTS.map((prompt, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => onSend(prompt)}
            disabled={disabled}
            className="text-[11px] px-3 py-1 rounded-full bg-white border border-slate-200/90 text-slate-700 hover:text-indigo-600 hover:border-indigo-300 hover:bg-indigo-50/40 transition-all disabled:opacity-50 shadow-xs cursor-pointer"
          >
            {prompt}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Ask APEX Advisor about closing company bars, study roadmaps, or interview prep..."
          disabled={disabled}
          className="flex-1 rounded-2xl border border-slate-200/90 bg-white px-4 py-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/20 focus-visible:border-indigo-500 shadow-xs"
        />
        <Button
          type="submit"
          disabled={!text.trim() || disabled}
          className="h-auto px-6 rounded-2xl gap-2 bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm font-semibold cursor-pointer"
        >
          <Send className="h-4 w-4" />
          <span className="hidden sm:inline">Send</span>
        </Button>
      </form>
    </div>
  );
}
