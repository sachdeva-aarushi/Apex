"use client";

import React from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { PageWrapper } from "@/components/layout/PageWrapper";
import { ChatWindow } from "@/components/chat/ChatWindow";
import { ChatInput } from "@/components/chat/ChatInput";
import { useChat } from "@/hooks/useChat";
import { useAuth } from "@/hooks/useAuth";

export default function ChatPage() {
  const { candidateId } = useAuth();
  const { messages, sendMessage, isStreaming, error } = useChat(candidateId);

  return (
    <div className="flex min-h-screen bg-[#FAF9F6] text-slate-900 selection:bg-indigo-100 selection:text-indigo-900">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Header />
        <PageWrapper
          title="AI Career Intelligence Advisor"
          subtitle="Interactive RAG agent powered by high-throughput LLMs. Grounded in your profile metrics, company benchmarks, and gap remediation."
          className="max-w-5xl"
        >
          {error && (
            <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold shadow-xs">
              Notice: {error}
            </div>
          )}

          <div className="flex flex-col gap-4">
            <ChatWindow messages={messages} isStreaming={isStreaming} />
            <ChatInput onSend={sendMessage} disabled={isStreaming} />
          </div>
        </PageWrapper>
      </div>
    </div>
  );
}
