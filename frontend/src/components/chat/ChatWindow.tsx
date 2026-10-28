"use client";

import React, { useEffect, useRef } from "react";
import { ChatMessage } from "@/types/apex";
import {
  Bot,
  User,
  Loader2,
  Sparkles,
  Check,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface ChatWindowProps {
  messages: ChatMessage[];
  isStreaming?: boolean;
}

export function ChatWindow({
  messages,
  isStreaming = false,
}: ChatWindowProps) {
  const bottomRef = useRef<HTMLDivElement>(null);
  const previousLength = useRef(messages.length);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
    previousLength.current = messages.length;
  }, [messages, isStreaming]);

  return (
    <div className="w-full space-y-6 pb-4">
      {messages.length === 0 && (
        <div className="flex flex-col items-center justify-center text-center p-8 text-neutral-400 space-y-3">
          <div className="w-12 h-12 rounded-xl bg-neutral-100 border border-neutral-200/80 flex items-center justify-center text-[#141414]">
            <Bot className="h-6 w-6" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-[#141414] tracking-tight">APEX AI Career Intelligence Assistant</h4>
            <p className="text-xs text-neutral-500 max-w-sm mt-1">
              Ask about technical benchmarks, remediation paths, behavioral culture alignment, or interview simulations.
            </p>
          </div>
        </div>
      )}

      {messages.map((msg, index) => {
        const isAssistant = msg.role === "assistant";
        const content = msg.content?.trim();

        return (
          <article
            key={msg.id || index}
            className={cn(
              "chat-message flex w-full gap-3 sm:gap-4",
              isAssistant ? "items-start" : "items-start justify-end"
            )}
          >
            {/* Assistant avatar */}
            {isAssistant && (
              <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#141414] text-white shadow-xs">
                <Sparkles size={16} />
              </div>
            )}

            {/* Message content */}
            <div
              className={cn(
                "min-w-0",
                isAssistant
                  ? "flex-1 max-w-full"
                  : "max-w-[88%] sm:max-w-[80%]"
              )}
            >
              {isAssistant && (
                <div className="mb-1.5 flex items-center gap-2">
                  <span className="text-xs font-semibold text-[#141414]">
                    APEX
                  </span>
                  <span className="text-[10px] text-neutral-400">
                    Career Advisor
                  </span>
                </div>
              )}

              <div
                className={cn(
                  "text-sm leading-relaxed",
                  isAssistant
                    ? "whitespace-pre-wrap break-words rounded-2xl rounded-tl-sm border border-[#E4E4E7] bg-white p-4 text-[#141414] shadow-xs"
                    : "whitespace-pre-wrap break-words rounded-2xl rounded-tr-sm bg-[#141414] px-4 py-3 text-white font-normal"
                )}
              >
                {content ? (
                  content
                ) : (
                  <span className="inline-flex items-center gap-2 text-xs text-neutral-500 font-medium">
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-[#141414]" />
                    Grounding response in your profile benchmarks...
                  </span>
                )}
              </div>

              {/* Assistant footer */}
              {isAssistant && content && (
                <div className="mt-2 flex items-center gap-3 text-neutral-400">
                  <span className="inline-flex items-center gap-1 text-[10px]">
                    <Check size={12} />
                    APEX verified response
                  </span>
                </div>
              )}
            </div>

            {/* User avatar */}
            {!isAssistant && (
              <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#E4E4E7] bg-neutral-100 text-[#141414]">
                <User size={15} />
              </div>
            )}
          </article>
        );
      })}

      {/* Streaming indicator when no empty assistant message exists */}
      {isStreaming &&
        messages[messages.length - 1]?.role !== "assistant" && (
          <div className="chat-message flex items-start gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-neutral-100 text-[#141414]">
              <Bot size={16} />
            </div>

            <div className="pt-1">
              <p className="text-xs font-semibold text-[#141414]">APEX</p>
              <div className="mt-1.5 flex items-center gap-2 text-xs text-neutral-400">
                <span className="flex gap-1">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-neutral-500" />
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-neutral-500 [animation-delay:150ms]" />
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-neutral-500 [animation-delay:300ms]" />
                </span>
                <span>Thinking...</span>
              </div>
            </div>
          </div>
        )}

      <div ref={bottomRef} className="h-1" />
    </div>
  );
}
