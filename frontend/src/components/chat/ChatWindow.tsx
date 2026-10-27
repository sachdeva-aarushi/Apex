"use client";

import React, { useEffect, useRef } from "react";
import { ChatMessage } from "@/types/apex";
import { Bot, User, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface ChatWindowProps {
  messages: ChatMessage[];
  isStreaming?: boolean;
}

export function ChatWindow({ messages, isStreaming }: ChatWindowProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 rounded-2xl border border-slate-800 bg-slate-950/60 backdrop-blur-md min-h-[420px] max-h-[600px]">
      {messages.map((msg, index) => {
        const isAssistant = msg.role === "assistant";

        return (
          <div
            key={msg.id || index}
            className={cn(
              "flex gap-3 max-w-[85%] sm:max-w-[75%]",
              isAssistant ? "mr-auto" : "ml-auto flex-row-reverse"
            )}
          >
            {/* Avatar */}
            <div
              className={cn(
                "w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-0.5",
                isAssistant
                  ? "bg-indigo-600 text-white shadow-md shadow-indigo-500/20"
                  : "bg-slate-700 text-slate-200"
              )}
            >
              {isAssistant ? <Bot className="h-4 w-4" /> : <User className="h-4 w-4" />}
            </div>

            {/* Bubble */}
            <div
              className={cn(
                "p-4 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap",
                isAssistant
                  ? "bg-slate-900 border border-slate-800 text-slate-200 rounded-tl-sm"
                  : "bg-indigo-600 text-white rounded-tr-sm shadow-md"
              )}
            >
              {msg.content || (
                <span className="flex items-center gap-2 text-slate-400">
                  <Loader2 className="h-4 w-4 animate-spin text-indigo-400" /> Thinking...
                </span>
              )}
            </div>
          </div>
        );
      })}

      <div ref={bottomRef} />
    </div>
  );
}
