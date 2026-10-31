"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  X,
  Send,
  ExternalLink,
  RotateCcw,
} from "lucide-react";
import { ApexDoodlePattern } from "./ApexDoodlePattern";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

export function ApexFloatingAssistant() {
  const pathname = usePathname();

  // Hide the floating AI assistant on the Landing Page ("/") and Auth/Login pages ("/auth/*")
  const isHidden = !pathname || pathname === "/" || pathname.startsWith("/auth") || pathname.startsWith("/chat") || pathname.startsWith("/interview");

  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
      setTimeout(() => inputRef.current?.focus(), 150);
    }
  }, [isOpen, messages]);

  // Close on Escape key press
  useEffect(() => {
    if (!isOpen) return;
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsOpen(false);
      }
    };
    window.addEventListener("keydown", handleGlobalKeyDown);
    return () => window.removeEventListener("keydown", handleGlobalKeyDown);
  }, [isOpen]);

  if (isHidden) {
    return null;
  }

  const handleSend = async (textToSend?: string) => {
    const query = (textToSend || input).trim();
    if (!query || isLoading) return;

    const userMessage: ChatMessage = {
      id: "usr-" + Date.now(),
      role: "user",
      content: query,
      timestamp: "Just now",
    };

    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat/groq", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: newMessages.map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to contact APEX AI service.");
      }

      const data = await response.json();
      const assistantMessage: ChatMessage = {
        id: "ast-" + Date.now(),
        role: "assistant",
        content: data.reply || "I couldn't process that query. Please try again.",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch {
      const errorMessage: ChatMessage = {
        id: "err-" + Date.now(),
        role: "assistant",
        content:
          "⚠️ **Connection Notice:** Unable to reach Groq AI at the moment. Please verify your network or try again shortly.",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const clearChat = () => {
    setMessages([]);
  };

  // Helper to render markdown links and bold formatting cleanly
  const renderFormattedText = (text: string) => {
    const lines = text.split("\n");
    return lines.map((line, lineIdx) => {
      // Parse markdown links [text](url)
      const linkRegex = /\[([^\]]+)\]\(([^)]+)\)/g;
      const parts: React.ReactNode[] = [];
      let lastIndex = 0;
      let match;

      while ((match = linkRegex.exec(line)) !== null) {
        if (match.index > lastIndex) {
          parts.push(renderBold(line.substring(lastIndex, match.index), `sub-${lastIndex}`));
        }
        const linkText = match[1];
        const linkUrl = match[2];
        parts.push(
          <Link
            key={`link-${match.index}`}
            href={linkUrl}
            onClick={() => {
              if (linkUrl.startsWith("/")) setIsOpen(false);
            }}
            className="text-blue-600 hover:text-blue-700 underline font-semibold inline-flex items-center gap-1 transition-colors"
          >
            {linkText}
            <ExternalLink className="w-3 h-3 inline" />
          </Link>
        );
        lastIndex = match.index + match[0].length;
      }

      if (lastIndex < line.length) {
        parts.push(renderBold(line.substring(lastIndex), `tail-${lastIndex}`));
      }

      return (
        <p key={lineIdx} className={line.trim() === "" ? "h-2" : "mb-1.5 leading-relaxed"}>
          {parts.length > 0 ? parts : renderBold(line, `line-${lineIdx}`)}
        </p>
      );
    });
  };

  // Helper for bold formatting (**bold**)
  const renderBold = (str: string, keyPrefix: string): React.ReactNode => {
    const boldParts = str.split(/(\*\*[^*]+\*\*)/g);
    return boldParts.map((part, idx) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return (
          <strong key={`${keyPrefix}-${idx}`} className="font-semibold text-neutral-900">
            {part.slice(2, -2)}
          </strong>
        );
      }
      return part;
    });
  };

  return (
    <>
      {/* ================= FLOATING TRIGGER BUTTON (WHEN CLOSED) ================= */}
      <div
        className="fixed bottom-6 right-6 z-50"
        style={{ position: "fixed", bottom: "24px", right: "24px", zIndex: 50 }}
      >
        {!isOpen && (
          <button
            onClick={() => setIsOpen(true)}
            className="group flex items-center gap-2.5 bg-black text-white px-3.5 py-2.5 rounded-full border border-neutral-800 shadow-[0_12px_30px_rgba(0,0,0,0.25)] hover:bg-neutral-900 hover:scale-105 transition-all duration-200 cursor-pointer"
            aria-label="Open APEX AI Copilot"
          >
            {/* APEX Logo */}
            <div className="w-6 h-6 rounded-lg bg-white flex items-center justify-center p-0.5 shadow-sm shrink-0 overflow-hidden">
              <img src="/apex-logo.png" alt="APEX" className="h-full w-full object-contain" />
            </div>
            <div className="text-left">
              <span className="text-[13px] font-bold tracking-tight text-white block leading-tight">
                APEX AI 
              </span>
            </div>
          </button>
        )}
      </div>

      {/* ================= FULL PAGE BLURRED BACKDROP ================= */}
      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-40 bg-black/25 backdrop-blur-[6px] transition-all duration-300 animate-in fade-in cursor-pointer"
          style={{ position: "fixed", inset: 0, zIndex: 40 }}
          aria-label="Close assistant backdrop"
        />
      )}

      {/* ================= MODAL WINDOW (EXACT MATCH TO REFERENCE DESIGN) ================= */}
      {isOpen && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="fixed bottom-6 right-6 z-50 w-[370px] sm:w-[410px] max-w-[calc(100vw-2rem)] h-[510px] max-h-[85vh] bg-[#eceef2] border border-neutral-300/80 rounded-[24px] shadow-[0_25px_70px_-10px_rgba(0,0,0,0.3)] flex flex-col overflow-hidden text-neutral-800 select-none animate-in fade-in slide-in-from-bottom-4 duration-200 font-sans"
          style={{ position: "fixed", bottom: "24px", right: "24px", zIndex: 50 }}
        >
          {/* APEX Context Engineering Doodle Background Pattern (Matching Reference Wallpaper) */}
          <div className="absolute inset-0 pointer-events-none opacity-[0.14] select-none z-0">
            <ApexDoodlePattern />
          </div>

          {/* Header Bar (Dark Header) */}
          <div className="px-5 py-3.5 border-b border-white/10 flex items-center justify-between bg-[#0b0f19] shrink-0 relative z-10 shadow-xs">
            <div className="flex items-center gap-3">
              {/* Rounded APEX Logo Icon */}
              <div className="w-8 h-8 rounded-xl bg-white border border-white/20 flex items-center justify-center p-1 shadow-sm shrink-0 overflow-hidden">
                <img src="/apex-logo.png" alt="APEX" className="h-full w-full object-contain" />
              </div>
              <div className="text-left">
                <div className="text-[14px] font-bold tracking-tight text-white leading-none">
                  APEX AI 
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1">
              {messages.length > 0 && (
                <button
                  onClick={clearChat}
                  className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-white/10 transition-colors"
                  title="Reset conversation"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-white/10 transition-colors"
                title="Close Copilot"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Main Content Area */}
          <div className="flex-1 overflow-y-auto px-5 py-4 select-text relative z-10">
            
            {/* If no messages: show the centered empty state with 4 black pill buttons (matching reference screenshot) */}
            {messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center">
                {/* Center APEX Logo Icon */}
                <div className="w-14 h-14 rounded-2xl bg-white border border-neutral-300 shadow-md mb-2.5 p-2 flex items-center justify-center overflow-hidden">
                  <img src="/apex-logo.png" alt="APEX" className="h-full w-full object-contain" />
                </div>

                <h3 className="text-[16px] font-bold text-neutral-900 tracking-tight">
                  APEX AI 
                </h3>
                <p className="text-[11.5px] text-neutral-600 mt-1 max-w-[280px]">
                  Connected to 12 live RADIX rubrics across Tier-1 hiring benchmarks.
                </p>

                {/* 2x2 Grid of Solid Black Pills */}
                <div className="grid grid-cols-2 gap-2 mt-5 w-full max-w-[340px]">
                  <button
                    onClick={() => handleSend("Summarize my readiness")}
                    className="bg-black hover:bg-neutral-800 text-white text-[11px] font-semibold py-2 px-3 rounded-xl transition-all shadow-sm text-center truncate"
                  >
                    Summarize my readiness
                  </button>
                  <button
                    onClick={() => handleSend("How does Resume Parser work?")}
                    className="bg-black hover:bg-neutral-800 text-white text-[11px] font-semibold py-2 px-3 rounded-xl transition-all shadow-sm text-center truncate"
                  >
                    Show Parser details
                  </button>
                  <button
                    onClick={() => handleSend("What is the 12 RADIX rubric?")}
                    className="bg-black hover:bg-neutral-800 text-white text-[11px] font-semibold py-2 px-3 rounded-xl transition-all shadow-sm text-center truncate"
                  >
                    What is 12 RADIX?
                  </button>
                  <button
                    onClick={() => handleSend("Benchmark for Google L5")}
                    className="bg-black hover:bg-neutral-800 text-white text-[11px] font-semibold py-2 px-3 rounded-xl transition-all shadow-sm text-center truncate"
                  >
                    Google L5 Benchmarks
                  </button>
                </div>
              </div>
            ) : (
              /* Message Thread */
              <div className="space-y-3 text-[12.5px]">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${
                      msg.role === "user" ? "justify-end" : "justify-start"
                    }`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 shadow-xs leading-relaxed ${
                        msg.role === "user"
                          ? "bg-black text-white rounded-tr-none"
                          : "bg-white/95 backdrop-blur-xs text-neutral-900 border border-neutral-200/80 rounded-tl-none shadow-sm"
                      }`}
                    >
                      {renderFormattedText(msg.content)}
                      <div
                        className={`text-[9.5px] font-mono mt-1 ${
                          msg.role === "user" ? "text-neutral-400 text-right" : "text-neutral-400"
                        }`}
                      >
                        {msg.timestamp}
                      </div>
                    </div>
                  </div>
                ))}

                {/* Loading Indicator */}
                {isLoading && (
                  <div className="flex justify-start">
                    <div className="bg-white/95 border border-neutral-200/80 px-4 py-3 rounded-2xl rounded-tl-none flex items-center gap-1.5 shadow-sm">
                      <span className="w-1.5 h-1.5 rounded-full bg-neutral-600 animate-bounce" />
                      <span className="w-1.5 h-1.5 rounded-full bg-neutral-600 animate-bounce [animation-delay:0.2s]" />
                      <span className="w-1.5 h-1.5 rounded-full bg-neutral-600 animate-bounce [animation-delay:0.4s]" />
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>
            )}
          </div>

          {/* Input Bar Footer (Dark Footer) */}
          <div className="p-4 pt-2.5 bg-[#0b0f19] shrink-0 relative z-10 border-t border-white/10 shadow-lg">
            <div className="relative flex items-center bg-[#171f2e] border border-black rounded-full px-4 py-2 shadow-inner focus-within:border-cyan-400/50 focus-within:ring-1 focus-within:ring-cyan-400/30 transition-all">
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask APEX AI (e.g. Google L5, RADIX-04, Resume Parser)..."
                disabled={isLoading}
                className="w-full bg-transparent text-[12.5px] text-white placeholder:text-neutral-400 focus:outline-none pr-8"
              />
              <button
                onClick={() => handleSend()}
                disabled={!input.trim() || isLoading}
                className="absolute right-1.5 w-7 h-7 rounded-full bg-white text-black hover:bg-neutral-200 disabled:opacity-30 disabled:hover:bg-white flex items-center justify-center transition-all cursor-pointer font-bold shadow-sm"
                title="Send query"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

        </div>
      )}
    </>
  );
}

export default ApexFloatingAssistant;
