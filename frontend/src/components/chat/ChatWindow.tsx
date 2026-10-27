"use client";

import React, { useEffect, useRef } from "react";
import { ChatMessage } from "@/types/apex";
import { Bot, User, Loader2, Sparkles } from "lucide-react";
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
    <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 rounded-3xl border border-slate-200/90 bg-white/90 backdrop-blur-md min-h-[440px] max-h-[600px] shadow-sm">
      {messages.length === 0 && (
        <div className="h-full flex flex-col items-center justify-center text-center p-8 text-slate-400 space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
            <Bot className="h-6 w-6" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-slate-800">APEX AI Career Intelligence Assistant</h4>
            <p className="text-xs text-slate-500 max-w-sm mt-1">
              Ask about technical benchmarks, remediation paths, behavioral culture alignment, or interview simulations.
            </p>
          </div>
        </div>
      )}

      {messages.map((msg, index) => {
        const isAssistant = msg.role === "assistant";

        return (
          <div
            key={msg.id || index}
            className={cn(
              "flex gap-3 max-w-[88%] sm:max-w-[78%] animate-fadeIn",
              isAssistant ? "mr-auto" : "ml-auto flex-row-reverse"
            )}
          >
            {/* Avatar */}
            <div
              className={cn(
                "w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-0.5 shadow-xs",
                isAssistant
                  ? "bg-gradient-to-tr from-indigo-600 to-violet-600 text-white"
                  : "bg-slate-200 text-slate-700"
              )}
            >
              {isAssistant ? <Bot className="h-4 w-4" /> : <User className="h-4 w-4" />}
            </div>

            {/* Bubble */}
            <div
              className={cn(
                "p-4 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap shadow-xs",
                isAssistant
                  ? "bg-slate-50 border border-slate-200/80 text-slate-800 rounded-tl-sm"
                  : "bg-indigo-600 text-white rounded-tr-sm shadow-indigo-500/10 font-normal"
              )}
            >
              {msg.content || (
                <span className="flex items-center gap-2 text-slate-500 font-medium">
                  <Loader2 className="h-4 w-4 animate-spin text-indigo-600" /> Grounding response in your profile benchmarks...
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
