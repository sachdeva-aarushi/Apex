"use client";

import React, { useEffect, useState, useRef } from "react";
import Link from "next/link";
import {
  Sparkles,
  ArrowUp,
  Plus,
  Mic,
  LoaderCircle,
  AlertCircle,
  Bot,
  User,
  Calendar,
  Clock,
  Layers,
  FileText,
  CheckCircle2,
  BarChart3,
  Building2,
  RefreshCw,
  ChevronRight,
  Target,
  ArrowRight,
  Code2,
  SlidersHorizontal,
  X,
  Star,
  Compass,
  Briefcase,
  Zap,
} from "lucide-react";

import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { useAuth } from "@/hooks/useAuth";

import {
  API_BASE_URL,
  generatePlan,
  streamChat,
  getStoredCandidateId,
  getStoredJDSkills,
  PathlyPlanResult,
} from "@/lib/pathly-api";

import { PlanDocument } from "@/components/pathly/PlanDocument";
import { RoadmapTab } from "@/components/pathly/RoadmapTab";
import { ChecklistTab } from "@/components/pathly/ChecklistTab";
import { StatsPanel } from "@/components/pathly/StatsPanel";
import { DownloadMenu } from "@/components/pathly/DownloadMenu";
import { MermaidDiagram } from "@/components/pathly/MermaidDiagram";
import MagicRings from "./MagicRings";

interface ChatMessage {
  id: string;
  sender: "user" | "pathly";
  text: string;
  diagramCode?: string;
  timestamp: string;
}

const DEFAULT_COMPANIES = [
  { id: "google", name: "Google" },
  { id: "microsoft", name: "Microsoft" },
  { id: "amazon", name: "Amazon" },
  { id: "meta", name: "Meta" },
  { id: "oracle", name: "Oracle" },
  { id: "apple", name: "Apple" },
];

const SUGGESTIONS = [
  {
    title: "Bhai roadmap bana do (Hinglish)",
    prompt: "Bhai mera skill gaps analyze karke ek solid 8-week ka Hinglish preparation roadmap bana do!",
  },
  {
    title: "Close my skill gaps",
    prompt: "Analyze my current skills and suggest a roadmap to close my most important skill gaps.",
  },
  {
    title: "What are my biggest deficits?",
    prompt: "What are my biggest skill gaps and how many hours will it take to close them?",
  },
  {
    title: "Make me an 8-week roadmap",
    prompt: "Make me an 8-week roadmap and generate my career preparation plan.",
  },
  {
    title: "Compare target companies",
    prompt: "Compare Google and Microsoft requirements for my technical profile.",
  },
];

const DEMO_REPLIES: Record<string, string> = {
  "Bhai roadmap bana do (Hinglish)":
    `**Arre bhai tension bilkul mat lo!** 🚀\n\nChalo milke tumhara ek solid **8-Week Actionable Roadmap** set karte hain taaki top tech companies ke interview rounds aaram se crack ho sakein:\n\n| Week | Focus Area | Goal | Action Item |\n|------|------------|------|-------------|\n| **W1–2** | Core DSA & Problem Solving | Blind 75 questions | Roz 2–3 questions solve karo (Arrays, Hashmaps, Two Pointers) |\n| **W3–4** | System Design Basics | Scalability & Caching | TinyURL aur Chat App ka architecture diagram banao, Redis & Sharding seekho |\n| **W5** | Cloud & DevOps | Docker & K8s | Apne project ko containerize karke AWS/GCP pe deploy karo |\n| **W6** | Database Internals | Indexing & ACID | SQL query optimization aur transactions deep dive |\n| **W7** | Company Round Prep | Mock Interviews | Alex ke saath 3 mock technical interviews practice karo |\n| **W8** | Resume & HR Polish | STAR Method | High-impact metrics highlight karo resume mein |\n\nKoi specific topic pe doubt ho toh seedha pucho, main step-by-step clear kar doonga! 💪`,

  "Close my skill gaps":
    `**Skill Gap Closure Plan** 🎯\n\nBased on your profile, here are the top gaps to close and how to close them:\n\n| Priority | Skill | Current | Target | Action |\n|----------|-------|---------|--------|--------|\n| 🔴 High | System Design | Basic | Advanced | Study "Designing Data-Intensive Applications" + 2 mock interviews/week |\n| 🔴 High | Cloud (AWS/GCP) | Intermediate | Advanced | Complete AWS Solutions Architect cert (4 weeks) |\n| 🟡 Med | Docker & K8s | Beginner | Intermediate | Build 2 containerised side projects |\n| 🟡 Med | LeetCode DSA | Medium | Hard | Solve 5 problems/day, focus on DP & Graphs |\n| 🟢 Low | Communication | Good | Strong | 1 mock behavioural interview/week |\n\n**Estimated total closure time: 8–10 weeks at 15 hrs/week.**\nStart with System Design and Cloud — they give you the biggest ROI for senior roles.`,

  "What are my biggest deficits?":
    `**Your Biggest Skill Deficits** ⚠️\n\nCross-referencing your profile against **Google & Microsoft** senior engineering benchmarks:\n\n1. **Distributed Systems & Consensus** — 42% gap\n   - Target: Paxos/Raft, CAP theorem in production, event-driven microservices\n   - Fix: Read the Raft paper; build a 3-node key-value store in Go/Python (2 weeks)\n\n2. **Kubernetes Production Operations** — 38% gap\n   - Target: Helm charts, ingress controllers, HPA, cluster debugging\n   - Fix: Deploy an app to Minikube/EKS with automated rollbacks (1.5 weeks)\n\n3. **System Design at Scale** — 30% gap\n   - Target: Rate limiting, caching strategies (Redis/CDN), database sharding\n   - Fix: Practice 10 designs on Excalidraw; focus on trade-off articulation\n\nClosing these 3 deficits raises your candidate readiness score from **61% → 84%**.`,

  "Make me an 8-week roadmap":
    `**Your 8-Week Career Roadmap** 🗺️\n\n| Week | Focus Area | Weekly Target | Key Deliverable |\n|------|------------|---------------|-----------------|\n| **W1–2** | Core DSA & Algorithms | 20 LeetCode Med/Hard | Blind 75 completion (Trees, Graphs, DP) |\n| **W3–4** | System Design Foundations | Caching, Sharding, Queues | Design tinyurl + real-time chat architecture |\n| **W5** | Cloud & Infrastructure | Docker, K8s, CI/CD pipelines | Deploy full-stack project to AWS via GitHub Actions |\n| **W6** | Database Internals | Indexing (B-Tree), transactions | Optimize slow queries; write technical write-up |\n| **W7** | Domain-Specific Prep | JD alignment & role deep-dive | 3 mock technical screens with peers |\n| **W8** | Behavioral & Review | STAR method stories | 5 STAR stories polished + resume final pass |\n\n*Click **Open Plan Workspace** above to explore interactive weekly checklists, Gantt timeline charts, and Mermaid diagrams!*`,

  "Compare target companies":
    `**Target Company Comparison: Google vs Microsoft** 🏢\n\n| Dimension | Google | Microsoft |\n|-----------|--------|-----------|\n| **Primary Tech Stack** | Go, C++, Python, Borg | C#/.NET, TypeScript, Azure |\n| **Interview Focus** | Heavy algorithms + Googleyness | Architecture + Pragmatic engineering |\n| **System Design Weight** | Very high (L5+) | High (Senior / Principal) |\n| **Culture Anchor** | Scale & intellectual curiosity | Collaboration & customer obsession |\n| **Your Readiness Score** | **64%** | **71%** |\n\n**Verdict:** Your profile currently has a **7% higher match for Microsoft** due to your practical framework experience. For Google, spend 2 additional weeks on algorithmic depth and concurrency.`,
};

export default function PathlyChatPage() {
  const { user } = useAuth();
  const [candidateId, setCandidateId] = useState<string>("candidate_demo");
  const [userName, setUserName] = useState<string>("");
  const [targetRole, setTargetRole] = useState<string>("");
  const [targetCompany, setTargetCompany] = useState<string>("");

  useEffect(() => {
    const id = user?.id || getStoredCandidateId();
    setCandidateId(id);

    try {
      const storedProfile = localStorage.getItem("apex_profile");
      if (storedProfile) {
        const p = JSON.parse(storedProfile);
        const rawName = p.contact_info?.name || p.name || "";
        if (rawName && typeof rawName === "string") {
          const firstName = rawName.trim().split(/\s+/)[0];
          setUserName(firstName);
        }
      } else if (user?.user_metadata?.full_name) {
        setUserName(user.user_metadata.full_name.trim().split(/\s+/)[0]);
      } else if (user?.user_metadata?.name) {
        setUserName(user.user_metadata.name.trim().split(/\s+/)[0]);
      } else if (user?.email) {
        const emailPrefix = user.email.split("@")[0];
        setUserName(emailPrefix.charAt(0).toUpperCase() + emailPrefix.slice(1));
      }

      const storedJD = localStorage.getItem("apex_jd_analysis");
      if (storedJD) {
        const parsed = JSON.parse(storedJD);
        if (parsed.job_title) setTargetRole(parsed.job_title);
        if (parsed.company_name) setTargetCompany(parsed.company_name);
      }
    } catch {
      // ignore
    }
  }, [user]);

  // Planning Configuration State
  const [companies, setCompanies] = useState<Array<{ id: string; name: string }>>(DEFAULT_COMPANIES);
  const [selectedCompanies, setSelectedCompanies] = useState<string[]>(["google", "microsoft"]);
  const [weeksAvailable, setWeeksAvailable] = useState<number>(8);
  const [hoursPerWeek, setHoursPerWeek] = useState<number>(10);
  const [showConfigModal, setShowConfigModal] = useState<boolean>(false);

  // Plan State
  const [planResult, setPlanResult] = useState<PathlyPlanResult | null>(null);
  const [isGeneratingPlan, setIsGeneratingPlan] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<"document" | "roadmap" | "checklist" | "stats">("document");
  const [showPlanView, setShowPlanView] = useState<boolean>(false);

  // Chat State
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputMessage, setInputMessage] = useState<string>("");
  const [isStreaming, setIsStreaming] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const chatSectionRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-scroll to chat when a message is added
  useEffect(() => {
    if (messages.length > 0) {
      setTimeout(() => {
        chatSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 100);
    }
  }, [messages.length]);

  // Fetch available companies
  useEffect(() => {
    async function loadCompanies() {
      try {
        const res = await fetch(`${API_BASE_URL}/companies`);
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data) && data.length > 0) {
            setCompanies(data);
          }
        }
      } catch {
        // use DEFAULT_COMPANIES
      }
    }
    loadCompanies();
  }, []);

  const toggleCompany = (companyId: string) => {
    setSelectedCompanies((prev) => {
      if (prev.includes(companyId)) {
        if (prev.length === 1) return prev;
        return prev.filter((id) => id !== companyId);
      }
      return [...prev, companyId];
    });
  };

  // Generate Full Plan
  const handleGeneratePlan = async () => {
    if (selectedCompanies.length === 0) {
      setErrorMessage("Please select at least one target company.");
      return;
    }

    setIsGeneratingPlan(true);
    setErrorMessage(null);
    setShowPlanView(true);

    try {
      const jdSkills = getStoredJDSkills();
      const result = await generatePlan({
        candidateId,
        companyIds: selectedCompanies,
        weeksAvailable,
        hoursPerWeek,
        jdSkills: jdSkills && jdSkills.length > 0 ? jdSkills : undefined,
        targetRole: targetRole || undefined,
        targetCompany: targetCompany || undefined,
      });

      setPlanResult(result);
      setIsGeneratingPlan(false);

      setMessages((prev) => [
        ...prev,
        {
          id: `plan-gen-${Date.now()}`,
          sender: "pathly",
          text: `I have synthesized your personalized **${weeksAvailable}-week** career plan for **${selectedCompanies.join(", ").toUpperCase()}**! You can explore the full document, roadmap flowchart, checklist, and skill gap stats in the Plan Workspace.`,
          timestamp: "Just now",
        },
      ]);
    } catch (err: any) {
      setErrorMessage(err.message || "Failed to generate plan. Please try again.");
      setIsGeneratingPlan(false);
    }
  };

  // Instant reply handler for suggestion chips
  const handleSuggestionClick = (suggestion: (typeof SUGGESTIONS)[0]) => {
    const demoReply = DEMO_REPLIES[suggestion.title];
    const ts = "Just now";

    setMessages((prev) => [
      ...prev,
      {
        id: `user-${Date.now()}`,
        sender: "user",
        text: suggestion.prompt,
        timestamp: ts,
      },
      {
        id: `pathly-${Date.now() + 1}`,
        sender: "pathly",
        text: demoReply || `Here is a response to: "${suggestion.prompt}"`,
        timestamp: ts,
      },
    ]);
  };

  // Chat message send
  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || inputMessage).trim();
    if (!text || isStreaming) return;

    setInputMessage("");
    setErrorMessage(null);

    const userMsgId = `user-${Date.now()}`;
    setMessages((prev) => [
      ...prev,
      {
        id: userMsgId,
        sender: "user",
        text,
        timestamp: "Just now",
      },
    ]);

    const pathlyMsgId = `pathly-${Date.now()}`;
    setMessages((prev) => [
      ...prev,
      {
        id: pathlyMsgId,
        sender: "pathly",
        text: "",
        timestamp: "Just now",
      },
    ]);

    setIsStreaming(true);

    try {
      await streamChat(
        {
          message: text,
          candidateId,
          companyIds: selectedCompanies,
          weeksAvailable,
          hoursPerWeek,
          targetRole: targetRole || undefined,
          targetCompany: targetCompany || undefined,
        },
        {
          onChunk: (chunk: string) => {
            setMessages((prev) =>
              prev.map((msg) =>
                msg.id === pathlyMsgId ? { ...msg, text: msg.text + chunk } : msg
              )
            );
          },
          onDiagram: (diagramCode: string) => {
            setMessages((prev) =>
              prev.map((msg) =>
                msg.id === pathlyMsgId ? { ...msg, diagramCode } : msg
              )
            );
          },
          onPlanAction: () => {
            handleGeneratePlan();
          },
          onError: (error: string) => {
            setErrorMessage(error);
            setIsStreaming(false);
          },
          onDone: () => {
            setIsStreaming(false);
          },
        }
      );
    } catch (err: any) {
      setErrorMessage(err.message || "Failed to stream response from Pathly.");
      setIsStreaming(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="flex h-screen overflow-hidden bg-[#FDFDFE] text-[#141414] selection:bg-rose-200 selection:text-black">
      <Sidebar />

      <div className="flex min-w-0 flex-1 flex-col h-screen overflow-hidden">
        <Header />

        {/* Main Content Area */}
        <div className="relative flex min-h-0 flex-1 overflow-hidden">
          {/* Main Hero & Chat Scroll Container */}
          <div
            className={`relative flex min-h-0 flex-1 flex-col ${
              messages.length > 0 ? "overflow-y-auto" : "overflow-hidden justify-center"
            } bg-gradient-to-b from-[#FAF9FA] via-white to-[#FDFDFE] transition-all ${
              showPlanView && planResult ? "lg:w-1/2 border-r border-[#EAEAEA]" : "w-full"
            }`}
          >
            {/* Full-Page Expansive MagicRings in Light Pink */}
            <div className="pointer-events-auto absolute inset-0 overflow-hidden -z-0 opacity-90">
              <MagicRings
                color="#F472B6"
                colorTwo="#FDA4AF"
                motion="pulse"
                ringCount={9}
                speed={0.85}
                lineThickness={2}
                glow={1.6}
                hoverScale={1.12}
                clickBurst={true}
                centerOffsetY={messages.length > 0 ? 0.35 : 0.46}
              />
            </div>

            {/* Background Airbrush Glow Splash */}
            <div className="absolute top-[42%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[340px] bg-gradient-to-tr from-rose-500/25 via-red-500/20 to-purple-500/15 blur-[95px] rounded-full pointer-events-none -z-0" />

            <div
              className={`relative max-w-5xl mx-auto w-full px-4 sm:px-10 h-full flex flex-col ${
                messages.length > 0 ? "py-4" : "justify-center items-center py-6"
              }`}
            >
              {/* ================= HERO SECTION (REMOVED ONCE CHATTING STARTS) ================= */}
              {messages.length === 0 && (
                <div className="w-full flex flex-col items-center animate-fadeIn">
                  <div className="relative z-10 text-center space-y-3 sm:space-y-4 pt-2">
                    {/* Headline: Welcome {name}, Pathly here */}
                    <h1 className="text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#111111] leading-[1.18] max-w-4xl mx-auto">
                      Welcome {userName ? `${userName}, ` : ""}{" "}
                      <span className="relative inline-block px-5 py-1 rounded-full bg-rose-100/80 text-[#111111] border border-rose-200/70 shadow-2xs whitespace-nowrap">
                        Pathly here
                      </span>
                    </h1>

                    {/* Subtitle */}
                    <p className="text-xs sm:text-sm text-neutral-500 max-w-xl mx-auto leading-relaxed">
                      Smarter interview preparations that make your career acceleration easier, targeted, and faster.
                    </p>

                    {/* 4 Prompt Buttons */}
                    <div className="flex flex-wrap items-center justify-center gap-2 pt-2 sm:pt-3">
                      {SUGGESTIONS.map((s, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => handleSuggestionClick(s)}
                          className="px-4 py-2 rounded-full border border-neutral-200/90 bg-white/85 backdrop-blur-xs text-xs font-medium text-neutral-700 shadow-2xs hover:border-black/30 hover:bg-white hover:text-black hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer"
                        >
                          {s.title}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Typing Area (Floating Glassmorphic Prompt Card) */}
                  <div className="relative z-10 my-5 sm:my-6 w-full max-w-2xl mx-auto">
                    <div className="rounded-[32px] border border-rose-200/90 bg-white/75 backdrop-blur-2xl shadow-[0_20px_50px_rgba(225,29,72,0.10)] p-5 sm:p-6 transition-all duration-300 hover:shadow-[0_25px_60px_rgba(225,29,72,0.15)] hover:border-rose-300">
                      <input
                        ref={inputRef}
                        type="text"
                        value={inputMessage}
                        onChange={(e) => setInputMessage(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="Type your prompt here... (Ask in English ya Hinglish!)"
                        className="w-full bg-transparent text-sm sm:text-base text-neutral-900 placeholder:text-neutral-400 focus:outline-none mb-5 font-normal"
                      />

                      {/* Bottom controls of the glassmorphic card */}
                      <div className="flex items-center justify-between pt-2 border-t border-black/[0.04]">
                        <button
                          type="button"
                          onClick={() => setShowConfigModal(true)}
                          title="Configure targets and study parameters"
                          className="flex h-8 w-8 items-center justify-center rounded-full bg-white/80 text-neutral-600 border border-neutral-200/80 shadow-2xs hover:bg-[#BE185D] hover:text-white hover:border-[#BE185D] transition-all cursor-pointer"
                        >
                          <Plus size={16} />
                        </button>

                        <div className="flex items-center gap-2.5">
                          <button
                            type="button"
                            onClick={() => {
                              if (SUGGESTIONS[0]) handleSuggestionClick(SUGGESTIONS[0]);
                            }}
                            title="Instant Suggestions"
                            className="flex h-8 w-8 items-center justify-center rounded-full text-neutral-400 hover:text-black transition cursor-pointer"
                          >
                            <Mic size={15} />
                          </button>

                          <button
                            type="button"
                            disabled={!inputMessage.trim() || isStreaming}
                            onClick={() => handleSendMessage()}
                            className="flex h-8 w-8 items-center justify-center rounded-full bg-[#E11D48] text-white shadow-md shadow-rose-500/30 hover:bg-[#BE123C] hover:scale-105 active:scale-95 transition-all disabled:opacity-40 cursor-pointer"
                          >
                            {isStreaming ? (
                              <LoaderCircle size={14} className="animate-spin" />
                            ) : (
                              <ArrowUp size={15} />
                            )}
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Social Proof Badge */}
                    <div className="mt-3.5 flex justify-center">
                      <div className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200/80 bg-white/70 backdrop-blur-md px-4 py-1 text-[11px] font-medium text-neutral-600 shadow-2xs">
                        <Star size={12} className="fill-amber-400 text-amber-500" />
                        <span>Deterministic benchmarks across Google, Microsoft, Meta & Oracle</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* ================= CHAT CONVERSATION VIEW (HERO REMOVED) ================= */}
              {messages.length > 0 && (
                <div className="relative z-10 flex flex-col flex-1 min-h-0 w-full max-w-3xl mx-auto animate-fadeIn">
                  <div className="flex items-center justify-between border-b border-neutral-100 pb-3 shrink-0">
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                      <span className="text-xs font-semibold text-neutral-700">
                        Active Consultation Conversation
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      {planResult && (
                        <button
                          type="button"
                          onClick={() => setShowPlanView(!showPlanView)}
                          className="text-xs font-semibold text-neutral-800 bg-neutral-100 hover:bg-neutral-200 px-3 py-1 rounded-lg transition"
                        >
                          {showPlanView ? "Hide Workspace" : "View Full Plan Workspace"}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setMessages([]);
                          setShowPlanView(false);
                        }}
                        className="text-xs font-medium text-neutral-500 hover:text-black flex items-center gap-1 cursor-pointer transition px-2.5 py-1 rounded-lg hover:bg-neutral-100"
                      >
                        <RefreshCw size={11} />
                        <span>New Chat</span>
                      </button>
                    </div>
                  </div>

                  {/* Messages Feed */}
                  <div className="flex-1 overflow-y-auto py-4 space-y-4 pr-1">
                    {messages.map((msg) => {
                      const isUser = msg.sender === "user";
                      return (
                        <div
                          key={msg.id}
                          className={`flex gap-3 ${isUser ? "flex-row-reverse" : "flex-row"}`}
                        >
                          <div
                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                              isUser ? "bg-[#BE185D] text-white shadow-xs" : "bg-rose-50 text-rose-600 border border-rose-100 shadow-xs"
                            }`}
                          >
                            {isUser ? <User size={14} /> : <Bot size={14} />}
                          </div>

                          <div className={`max-w-[85%] space-y-1.5 ${isUser ? "items-end" : "items-start"}`}>
                            <div
                              className={`rounded-2xl px-5 py-3.5 text-xs sm:text-sm leading-relaxed ${
                                isUser
                                  ? "bg-[#BE185D] text-white shadow-sm shadow-pink-900/15"
                                  : "border border-neutral-200/90 bg-white/95 backdrop-blur-md text-neutral-800 shadow-sm"
                              }`}
                            >
                              <p className="whitespace-pre-wrap">{msg.text}</p>

                              {msg.diagramCode && (
                                <div className="mt-3 overflow-hidden rounded-xl border border-neutral-200 bg-white p-3">
                                  <MermaidDiagram code={msg.diagramCode} theme="neutral" />
                                </div>
                              )}
                            </div>

                            <div
                              suppressHydrationWarning
                              className={`text-[10px] text-neutral-400 px-1 ${isUser ? "text-right" : "text-left"}`}
                            >
                              {msg.timestamp}
                            </div>
                          </div>
                        </div>
                      );
                    })}

                    {isStreaming && (
                      <div className="flex items-center gap-2 text-xs text-neutral-500 pl-11">
                        <LoaderCircle size={14} className="animate-spin text-rose-600" />
                        <span>Pathly is formulating recommendations...</span>
                      </div>
                    )}
                    <div ref={chatSectionRef} />
                  </div>

                  {/* Bottom Typing Area when in conversation */}
                  <div className="pt-2 pb-2 shrink-0">
                    <div className="rounded-[28px] border border-rose-200/90 bg-white/85 backdrop-blur-2xl shadow-[0_10px_35px_rgba(225,29,72,0.08)] p-3.5 sm:p-4 transition-all duration-300 hover:shadow-[0_15px_45px_rgba(225,29,72,0.12)] hover:border-rose-300">
                      <input
                        type="text"
                        value={inputMessage}
                        onChange={(e) => setInputMessage(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="Type your message to Pathly... (English ya Hinglish dono chalega!)"
                        className="w-full bg-transparent text-xs sm:text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none mb-3 font-normal"
                      />

                      <div className="flex items-center justify-between pt-1.5 border-t border-black/[0.04]">
                        <button
                          type="button"
                          onClick={() => setShowConfigModal(true)}
                          title="Configure targets and study parameters"
                          className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-neutral-600 border border-neutral-200/80 shadow-2xs hover:bg-[#BE185D] hover:text-white hover:border-[#BE185D] transition-all cursor-pointer"
                        >
                          <Plus size={14} />
                        </button>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              if (SUGGESTIONS[0]) handleSuggestionClick(SUGGESTIONS[0]);
                            }}
                            title="Instant Suggestions"
                            className="flex h-7 w-7 items-center justify-center rounded-full text-neutral-400 hover:text-black transition cursor-pointer"
                          >
                            <Mic size={14} />
                          </button>

                          <button
                            type="button"
                            disabled={!inputMessage.trim() || isStreaming}
                            onClick={() => handleSendMessage()}
                            className="flex h-7 w-7 items-center justify-center rounded-full bg-[#E11D48] text-white shadow-md shadow-rose-500/30 hover:bg-[#BE123C] hover:scale-105 active:scale-95 transition-all disabled:opacity-40 cursor-pointer"
                          >
                            {isStreaming ? (
                              <LoaderCircle size={13} className="animate-spin" />
                            ) : (
                              <ArrowUp size={14} />
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Full Plan Workspace (Rendered when plan exists and toggled) */}
          {showPlanView && planResult && (
            <div className="flex w-full lg:w-1/2 flex-col bg-[#FAFAFA] overflow-hidden">
              {/* Workspace Navigation Bar */}
              <div className="flex items-center justify-between border-b border-[#EAEAEA] bg-white px-5 py-3">
                <div className="flex items-center gap-1 rounded-xl bg-neutral-100 p-1 text-xs">
                  <button
                    type="button"
                    onClick={() => setActiveTab("document")}
                    className={`flex items-center gap-1.5 rounded-lg px-3 py-1 font-medium transition ${
                      activeTab === "document"
                        ? "bg-white text-black shadow-2xs font-semibold"
                        : "text-neutral-600 hover:text-black"
                    }`}
                  >
                    <FileText size={13} />
                    Document
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("roadmap")}
                    className={`flex items-center gap-1.5 rounded-lg px-3 py-1 font-medium transition ${
                      activeTab === "roadmap"
                        ? "bg-white text-black shadow-2xs font-semibold"
                        : "text-neutral-600 hover:text-black"
                    }`}
                  >
                    <Calendar size={13} />
                    Roadmap
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("checklist")}
                    className={`flex items-center gap-1.5 rounded-lg px-3 py-1 font-medium transition ${
                      activeTab === "checklist"
                        ? "bg-white text-black shadow-2xs font-semibold"
                        : "text-neutral-600 hover:text-black"
                    }`}
                  >
                    <CheckCircle2 size={13} />
                    Checklist
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("stats")}
                    className={`flex items-center gap-1.5 rounded-lg px-3 py-1 font-medium transition ${
                      activeTab === "stats"
                        ? "bg-white text-black shadow-2xs font-semibold"
                        : "text-neutral-600 hover:text-black"
                    }`}
                  >
                    <BarChart3 size={13} />
                    Stats
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs text-neutral-500 font-mono hidden sm:inline">
                    Readiness: {planResult.plan_json?.stats?.readiness.toFixed(1)}%
                  </span>
                  <DownloadMenu
                    markdown={planResult?.markdown}
                    mermaid={planResult?.plan_json?.mermaid}
                    disabled={!planResult}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPlanView(false)}
                    className="p-1 rounded-lg text-neutral-400 hover:text-black hover:bg-neutral-100 transition cursor-pointer"
                  >
                    <X size={15} />
                  </button>
                </div>
              </div>

              {/* Workspace Tab Contents */}
              <div className="flex-1 overflow-y-auto p-5 sm:p-7">
                {activeTab === "document" && (
                  <div className="rounded-2xl border border-neutral-200 bg-white p-6 sm:p-8 shadow-2xs">
                    <PlanDocument
                      markdown={planResult.markdown}
                      candidateId={candidateId}
                    />
                  </div>
                )}

                {activeTab === "roadmap" && (
                  <RoadmapTab
                    schedule={planResult.plan_json?.schedule}
                    mermaid={planResult.plan_json?.mermaid}
                  />
                )}

                {activeTab === "checklist" && (
                  <ChecklistTab
                    checklists={planResult.plan_json?.checklists}
                    candidateId={candidateId}
                  />
                )}

                {activeTab === "stats" && (
                  <StatsPanel
                    stats={planResult.plan_json?.stats}
                    gaps={planResult.plan_json?.gaps}
                    mermaid={planResult.plan_json?.mermaid}
                  />
                )}
              </div>
            </div>
          )}
        </div>

        {/* Target Benchmark & Planning Config Modal */}
        {showConfigModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
            <div className="w-full max-w-md rounded-2xl border border-rose-200/80 bg-white p-6 shadow-2xl space-y-4">
              <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
                <div className="flex items-center gap-2">
                  <SlidersHorizontal size={16} className="text-[#BE185D]" />
                  <h3 className="text-sm font-bold text-neutral-900">Career Targets & Timeframe</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowConfigModal(false)}
                  className="rounded-lg p-1 text-neutral-400 hover:bg-neutral-100 hover:text-black cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Company Selection */}
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-2">
                  Select Target Company Benchmarks
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {companies.map((c) => {
                    const isSelected = selectedCompanies.includes(c.id);
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => toggleCompany(c.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                          isSelected
                            ? "bg-[#BE185D] text-white shadow-xs hover:bg-[#9D174D]"
                            : "border border-neutral-200 bg-white text-neutral-700 hover:border-rose-200 hover:bg-rose-50/40"
                        }`}
                      >
                        {c.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Timeframe Inputs */}
              <div className="grid grid-cols-2 gap-3 pt-2">
                <div>
                  <label className="block text-xs font-medium text-neutral-600 mb-1 flex items-center gap-1">
                    <Calendar size={13} className="text-[#BE185D]" /> Weeks Available
                  </label>
                  <input
                    type="number"
                    min={2}
                    max={24}
                    value={weeksAvailable}
                    onChange={(e) => setWeeksAvailable(Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-xs text-neutral-900 focus:border-rose-400 focus:ring-1 focus:ring-rose-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-600 mb-1 flex items-center gap-1">
                    <Clock size={13} className="text-[#BE185D]" /> Hours / Week
                  </label>
                  <input
                    type="number"
                    min={2}
                    max={60}
                    value={hoursPerWeek}
                    onChange={(e) => setHoursPerWeek(Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-xs text-neutral-900 focus:border-rose-400 focus:ring-1 focus:ring-rose-400 focus:outline-none"
                  />
                </div>
              </div>

              <div className="pt-3 flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowConfigModal(false)}
                  className="flex-1 rounded-xl bg-[#BE185D] hover:bg-[#9D174D] py-2.5 text-xs font-semibold text-white shadow-md shadow-pink-900/20 hover:scale-[1.01] active:scale-[0.99] transition-all cursor-pointer"
                >
                  Save & Apply
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
