
"use client";

import React, { useEffect, useRef } from "react";
import { ChatMessage } from "@/types/apex";
import {
  Bot,
  UserRound,
  LoaderCircle,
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
    <div className="w-full space-y-8 pb-4">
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
              <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-sm">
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
                <div className="mb-2 flex items-center gap-2">
                  <span className="text-sm font-semibold text-slate-800">
                    APEX
                  </span>
                  <span className="text-[11px] text-slate-400">
                    Career Advisor
                  </span>
                </div>
              )}

              <div
                className={cn(
                  "text-sm leading-7 sm:text-[15px]",
                  isAssistant
                    ? "whitespace-pre-wrap break-words text-slate-700"
                    : "whitespace-pre-wrap break-words rounded-2xl rounded-tr-md bg-indigo-50 px-4 py-3 text-slate-800"
                )}
              >
                {content ? (
                  content
                ) : (
                  <span className="inline-flex items-center gap-2 rounded-lg py-2 text-sm text-slate-500">
                    <LoaderCircle className="h-4 w-4 animate-spin text-indigo-500" />
                    Preparing your personalized response...
                  </span>
                )}
              </div>

              {/* Assistant footer */}
              {isAssistant && content && (
                <div className="mt-3 flex items-center gap-3 text-slate-400">
                  <span className="inline-flex items-center gap-1 text-[10px]">
                    <Check size={12} />
                    APEX response
                  </span>
                </div>
              )}
            </div>

            {/* User avatar */}
            {!isAssistant && (
              <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-slate-100 text-slate-600">
                <UserRound size={16} />
              </div>
            )}
          </article>
        );
      })}

      {/* Streaming indicator when no empty assistant message exists */}
      {isStreaming &&
        messages[messages.length - 1]?.role !== "assistant" && (
          <div className="chat-message flex items-start gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <Bot size={16} />
            </div>

            <div className="pt-1">
              <p className="text-sm font-semibold text-slate-800">APEX</p>
              <div className="mt-2 flex items-center gap-2 text-xs text-slate-400">
                <span className="flex gap-1">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-indigo-400" />
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-indigo-400 [animation-delay:150ms]" />
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-indigo-400 [animation-delay:300ms]" />
                </span>
                Thinking...
              </div>
            </div>
          </div>
        )}

      <div ref={bottomRef} className="h-1" />
    </div>
  );
}
