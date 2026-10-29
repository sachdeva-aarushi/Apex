"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Sparkles,
  Send,
  Plus,
  ChartNoAxesColumnIncreasing,
  Users,
  Map,
  FileText,
  ArrowDown,
  Bot,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { ChatWindow } from "@/components/chat/ChatWindow";
import { ChatInput } from "@/components/chat/ChatInput";
import { useChat } from "@/hooks/useChat";
import { useAuth } from "@/hooks/useAuth";

const suggestions = [
  {
    icon: ChartNoAxesColumnIncreasing,
    title: "Close my skill gaps",
    description: "Build a personalized learning roadmap.",
    prompt:
      "Analyze my current skills and suggest a roadmap to close my most important skill gaps.",
    color: "bg-neutral-100 text-[#141414]",
  },
  {
    icon: Users,
    title: "Compare company culture",
    description: "Explore which workplace suits me.",
    prompt:
      "Help me compare company culture and work expectations at Google, Microsoft, and Amazon.",
    color: "bg-neutral-100 text-[#141414]",
  },
  {
    icon: Map,
    title: "Plan my career roadmap",
    description: "Find the next steps for my career.",
    prompt:
      "Create a practical career roadmap based on my profile and software engineering goals.",
    color: "bg-neutral-100 text-[#141414]",
  },
  {
    icon: FileText,
    title: "Improve my resume",
    description: "Get actionable resume feedback.",
    prompt:
      "Review my resume against my target software engineering role and suggest improvements.",
    color: "bg-neutral-100 text-[#141414]",
  },
];

export default function ChatPage() {
  const { user } = useAuth();
  const [candidateId, setCandidateId] = useState<string>("demo-candidate-123e4567-e89b");

  useEffect(() => {
    const fromAuth = (user as any)?.candidate_id || user?.id;
    const fromStorage = typeof window !== "undefined" ? localStorage.getItem("apex_candidate_id") : null;
    setCandidateId(fromAuth ?? fromStorage ?? "demo-candidate-123e4567-e89b");
  }, [user]);

  const { messages, sendMessage, isStreaming, error } = useChat(candidateId);
  const [showSuggestions, setShowSuggestions] = useState(true);

  const hasMessages = messages.length > 0;

  const handleSuggestion = (prompt: string) => {
    setShowSuggestions(false);
    void sendMessage(prompt);
  };

  const handleNewChat = () => {
    // Keep this action safe: clearing the screen requires support
    // from your existing useChat hook.
    if (!hasMessages && !isStreaming) {
      setShowSuggestions(true);
    }
  };

  return (
    <div className="flex min-h-screen bg-[#FAFAFA] text-[#141414] selection:bg-neutral-200 selection:text-black">
      <Sidebar />

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <Header />

        <main className="relative flex min-h-0 flex-1 flex-col bg-white">
          {/* Chat heading */}
          <div className="flex h-14 shrink-0 items-center justify-between border-b border-[#E4E4E7] px-5 sm:px-8">
            <div className="flex min-w-0 items-center gap-2">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-neutral-100 text-[#141414]">
                <Sparkles size={17} />
              </div>

              <div className="min-w-0">
                <h1 className="truncate text-sm font-semibold text-[#141414]">
                  APEX Career Advisor
                </h1>
                <p className="hidden text-[11px] text-neutral-400 sm:block">
                  Your personal AI career assistant
                </p>
              </div>
            </div>

            <Link
              href="/dashboard"
              className="rounded-lg px-3 py-2 text-xs font-medium text-neutral-500 transition hover:bg-neutral-100 hover:text-black"
            >
              Dashboard
            </Link>
          </div>

          {/* Conversation area */}
          <div className="min-h-0 flex-1 overflow-y-auto">
            {!hasMessages ? (
              <div className="mx-auto flex min-h-full w-full max-w-4xl flex-col items-center justify-center px-5 py-10 sm:px-8">
                <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#141414] text-white shadow-sm">
                  <Sparkles size={27} />
                </div>

                <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-neutral-500">
                  APEX Career Intelligence
                </p>

                <h2 className="max-w-2xl text-center text-3xl font-semibold tracking-tight text-[#141414] sm:text-4xl">
                  What would you like to{" "}
                  <span className="text-neutral-500">work on?</span>
                </h2>

                <p className="mt-4 max-w-lg text-center text-sm leading-7 text-neutral-500 sm:text-base">
                  Get personalized guidance on your skills, resume, interview
                  preparation, and next career move.
                </p>

                {showSuggestions && (
                  <div className="mt-10 grid w-full max-w-2xl grid-cols-1 gap-3 sm:grid-cols-2">
                    {suggestions.map((item) => {
                      const Icon = item.icon;

                      return (
                        <button
                          key={item.title}
                          type="button"
                          disabled={isStreaming}
                          onClick={() => handleSuggestion(item.prompt)}
                          className="group flex min-h-[112px] items-start gap-3 rounded-2xl border border-[#E4E4E7] bg-white p-4 text-left transition duration-200 hover:-translate-y-0.5 hover:border-black hover:bg-neutral-50 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <span
                            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${item.color}`}
                          >
                            <Icon size={19} />
                          </span>

                          <span className="min-w-0 flex-1">
                            <span className="block text-sm font-semibold text-[#141414] group-hover:text-black">
                              {item.title}
                            </span>

                            <span className="mt-1 block text-xs leading-5 text-neutral-500">
                              {item.description}
                            </span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            ) : (
              <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-8">
                <ChatWindow
                  messages={messages}
                  isStreaming={isStreaming}
                />
                {isStreaming && (
                  <div className="mt-4 flex items-center gap-2 text-xs text-neutral-400">
                    <LoaderCircle size={14} className="animate-spin" />
                    APEX is thinking...
                  </div>
                )}
                <div className="h-6" />
              </div>
            )}
          </div>

          {/* Error message */}
          {error && (
            <div
              role="alert"
              className="mx-auto mb-2 flex w-[calc(100%-2rem)] max-w-3xl items-start gap-2 rounded-xl border border-neutral-200 bg-neutral-50 p-3 text-xs font-semibold text-[#141414]"
            >
              <AlertCircle size={17} className="mt-0.5 shrink-0 text-neutral-600" />
              <span>{error}</span>
            </div>
          )}

          {/* Bottom composer */}
          <div className="shrink-0 bg-white px-4 pb-3 pt-2 sm:px-8 sm:pb-5">
            <div className="mx-auto w-full max-w-3xl">
              <div className="rounded-2xl border border-[#E4E4E7] bg-white p-2 shadow-xs transition focus-within:border-black">
                <ChatInput
                  onSend={(message) => {
                    setShowSuggestions(false);
                    return sendMessage(message);
                  }}
                  disabled={isStreaming}
                />
              </div>

              <p className="mt-3 text-center text-[10px] leading-4 text-neutral-400 sm:text-xs">
                <Bot size={13} className="mr-1 inline-block" />
                APEX can make mistakes. Verify important career decisions.
              </p>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
