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
        <span className="text-[10px] font-semibold text-neutral-400 uppercase tracking-wider flex items-center gap-1.5">
          <Sparkles className="h-3 w-3 text-[#141414]" /> Suggested Inquiries:
        </span>
        {SUGGESTED_PROMPTS.map((prompt, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => onSend(prompt)}
            disabled={disabled}
            className="text-[11px] px-3.5 py-1.5 rounded-full bg-white border border-[#E4E4E7] text-neutral-700 hover:text-black hover:border-black hover:bg-neutral-50 transition-all disabled:opacity-50 shadow-xs cursor-pointer font-medium"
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
          className="flex-1 rounded-full border border-[#E4E4E7] bg-[#F4F4F5] px-5 py-3 text-sm text-[#141414] placeholder:text-neutral-400 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-black shadow-xs"
        />
        <Button
          type="submit"
          disabled={!text.trim() || disabled}
          className="h-auto px-6 rounded-full gap-2 bg-[#141414] hover:bg-neutral-800 text-white shadow-xs font-semibold cursor-pointer shrink-0"
        >
          <Send className="h-4 w-4" />
          <span className="hidden sm:inline">Send</span>
        </Button>
      </form>
    </div>
  );
}
