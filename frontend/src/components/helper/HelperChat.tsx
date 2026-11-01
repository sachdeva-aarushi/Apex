"use client";

import { useRef, useState, useEffect, KeyboardEvent } from "react";
import { Send, Loader2, Clock, Sparkles, User, Bot } from "lucide-react";
import { HelperChatMessage, TimestampResult } from "@/types/apex";

interface HelperChatProps {
  messages: HelperChatMessage[];
  isAsking: boolean;
  onAsk: (question: string) => void;
  videoId: string;
  disabled: boolean;
}

function TimestampBadge({ ts, videoId }: { ts: TimestampResult; videoId: string }) {
  const openAt = () => {
    const url = `https://www.youtube.com/watch?v=${videoId}&t=${Math.floor(ts.start_seconds)}s`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <button
      type="button"
      onClick={openAt}
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#1C1C28] border border-[#2D2D45] hover:bg-[#4F46E5] hover:border-[#4F46E5] text-xs text-indigo-300 hover:text-white font-mono transition-all cursor-pointer"
    >
      <Clock className="h-3 w-3 shrink-0" />
      {ts.formatted_start}
      {ts.label && <span className="hidden sm:inline text-neutral-500 hover:text-neutral-300">— {ts.label}</span>}
    </button>
  );
}

function MessageBubble({ msg, videoId }: { msg: HelperChatMessage; videoId: string }) {
  const isUser = msg.role === "user";

  return (
    <div className={`flex gap-3 ${isUser ? "flex-row-reverse" : "flex-row"}`}>
      {/* Avatar */}
      <div
        className={`shrink-0 w-7 h-7 rounded-xl flex items-center justify-center text-xs font-bold ${
          isUser ? "bg-[#4F46E5] text-white" : "bg-[#1A1A22] border border-[#2A2A35] text-neutral-400"
        }`}
      >
        {isUser ? <User className="h-3.5 w-3.5" /> : <Bot className="h-3.5 w-3.5" />}
      </div>

      <div className={`max-w-[80%] space-y-2 ${isUser ? "items-end" : "items-start"} flex flex-col`}>
        <div
          className={`px-4 py-3 rounded-2xl text-sm leading-relaxed ${
            isUser
              ? "bg-[#4F46E5] text-white rounded-tr-sm"
              : "bg-[#0F0F14] border border-[#1E1E28] text-neutral-200 rounded-tl-sm"
          }`}
        >
          {msg.content}
        </div>

        {/* Timestamps */}
        {msg.timestamps && msg.timestamps.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {msg.timestamps.map((ts, i) => (
              <TimestampBadge key={i} ts={ts} videoId={videoId} />
            ))}
          </div>
        )}

        {/* Brief recap */}
        {msg.brief && (
          <div className="flex items-start gap-2 px-3 py-2.5 rounded-xl bg-[#0A0A12] border border-[#1E1E30] max-w-full">
            <Sparkles className="h-3.5 w-3.5 text-indigo-400 shrink-0 mt-0.5" />
            <p className="text-xs text-neutral-400 leading-relaxed">{msg.brief}</p>
          </div>
        )}
      </div>
    </div>
  );
}

export function HelperChat({ messages, isAsking, onAsk, videoId, disabled }: HelperChatProps) {
  const [input, setInput] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isAsking]);

  const handleSend = () => {
    const q = input.trim();
    if (!q || isAsking || disabled) return;
    onAsk(q);
    setInput("");
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Message list */}
      <div className="flex-1 overflow-y-auto space-y-4 p-4 custom-scroll min-h-0">
        {messages.length === 0 && !isAsking && (
          <div className="flex flex-col items-center justify-center h-full text-center py-10 gap-3">
            <div className="w-12 h-12 rounded-2xl bg-[#1A1A24] border border-[#2A2A35] flex items-center justify-center">
              <Sparkles className="h-6 w-6 text-indigo-400" />
            </div>
            <div>
              <p className="text-sm font-semibold text-neutral-300">Ask anything about this video</p>
              <p className="text-xs text-neutral-600 mt-1">
                e.g. "What was polymorphism?" or "Explain the binary search part"
              </p>
            </div>
            {/* Starter suggestions */}
            <div className="flex flex-wrap gap-2 justify-center mt-2">
              {["What topics were covered?", "Give me a summary", "What's the main concept?"].map((s) => (
                <button
                  key={s}
                  type="button"
                  disabled={disabled}
                  onClick={() => onAsk(s)}
                  className="px-3 py-1.5 rounded-xl text-xs text-neutral-400 bg-[#0F0F14] border border-[#1E1E28] hover:border-[#4F46E5] hover:text-indigo-300 transition-all disabled:opacity-40"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg) => (
          <MessageBubble key={msg.id} msg={msg} videoId={videoId} />
        ))}

        {isAsking && (
          <div className="flex gap-3">
            <div className="w-7 h-7 rounded-xl bg-[#1A1A22] border border-[#2A2A35] flex items-center justify-center shrink-0">
              <Loader2 className="h-3.5 w-3.5 text-indigo-400 animate-spin" />
            </div>
            <div className="px-4 py-3 rounded-2xl rounded-tl-sm bg-[#0F0F14] border border-[#1E1E28] text-neutral-500 text-sm">
              Thinking…
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input row */}
      <div className="border-t border-[#1E1E28] p-3">
        <div className="flex gap-2 items-end">
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={disabled || isAsking}
            placeholder={disabled ? "Load a video first…" : "Ask about any topic in the video…"}
            rows={1}
            className="flex-1 resize-none px-3.5 py-2.5 rounded-xl bg-[#0A0A0E] border border-[#1E1E28] text-white text-sm placeholder-neutral-700 focus:outline-none focus:border-[#4F46E5] disabled:opacity-40 transition-colors"
            style={{ maxHeight: "120px", overflowY: "auto" }}
            onInput={(e) => {
              const t = e.currentTarget;
              t.style.height = "auto";
              t.style.height = `${Math.min(t.scrollHeight, 120)}px`;
            }}
          />
          <button
            type="button"
            onClick={handleSend}
            disabled={!input.trim() || isAsking || disabled}
            className="shrink-0 w-10 h-10 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center transition-all"
          >
            <Send className="h-4 w-4 text-white" />
          </button>
        </div>
      </div>
    </div>
  );
}

