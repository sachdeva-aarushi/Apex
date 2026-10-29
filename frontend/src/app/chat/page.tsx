"use client";

import React, { useEffect, useState, useRef } from "react";
import Link from "next/link";
import {
  Sparkles,
  Send,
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
  ListTodo,
} from "lucide-react";

import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { useAuth } from "@/hooks/useAuth";

import {
  API_BASE_URL,
  getContext,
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
    title: "Close my skill gaps",
    prompt: "Analyze my current skills and suggest a roadmap to close my most important skill gaps.",
  },
  {
    title: "What are my biggest deficits?",
    prompt: "What are my biggest skill gaps and how many hours will it take to close them?",
  },
  {
    title: "Make me a roadmap",
    prompt: "Make me a roadmap and generate my career preparation plan.",
  },
  {
    title: "Compare target companies",
    prompt: "Compare Google and Microsoft requirements for my technical profile.",
  },
];

const DEMO_REPLIES: Record<string, string> = {
  "Close my skill gaps":
    `**Skill Gap Closure Plan** 🎯

Based on your profile, here are the top gaps to close and how to close them:

| Priority | Skill | Current | Target | Action |
|----------|-------|---------|--------|--------|
| 🔴 High | System Design | Basic | Advanced | Study "Designing Data-Intensive Applications" + 2 mock interviews/week |
| 🔴 High | Cloud (AWS/GCP) | Intermediate | Advanced | Complete AWS Solutions Architect cert (4 weeks) |
| 🟡 Med | Docker & K8s | Beginner | Intermediate | Build 2 containerised side projects |
| 🟡 Med | LeetCode DSA | Medium | Hard | Solve 5 problems/day, focus on DP & Graphs |
| 🟢 Low | Communication | Good | Strong | 1 mock behavioural interview/week |

**Estimated total closure time: 8–10 weeks at 15 hrs/week.**
Start with System Design and Cloud — they give you the biggest ROI for senior roles.`,

  "What are my biggest deficits?":
    `**Your Biggest Skill Deficits** 📊

Here's an honest breakdown of where you stand vs. benchmark:

1. **System Design** — Gap: 3 levels | ~40 hrs to close
   - You need to understand distributed systems, CAP theorem, sharding, and caching patterns.

2. **Cloud Infrastructure** — Gap: 2 levels | ~30 hrs to close
   - Hands-on AWS/GCP experience is expected for mid-senior roles. No certifications detected.

3. **Kubernetes / Container Orchestration** — Gap: 2 levels | ~20 hrs to close
   - Most companies expect you to deploy and manage containerised workloads independently.

4. **Advanced DSA** — Gap: 1 level | ~15 hrs to close
   - Hard LeetCode (DP, Segment Trees, Graph algorithms) is tested at FAANG-tier companies.

**Total estimated closure: ~105 hrs (7 weeks, 15 hrs/week)**
Focus on items 1 & 2 first — they unblock the most opportunities.`,

  "Make me a roadmap":
    `**Your 8-Week Career Roadmap** 🗺️

> Target: Senior Software Engineer at a top-tier company

---

**Week 1–2 — Foundation Sprint**
- [ ] Set up daily LeetCode habit (5 problems/day — Easy/Medium)
- [ ] Read "Cracking the Coding Interview" Ch. 1–8
- [ ] Start AWS Cloud Practitioner prep

**Week 3–4 — System Design Deep Dive**
- [ ] Study: Load balancers, CDN, DB indexing, caching (Redis)
- [ ] Complete 4 system design mock sessions (Pramp / Interviewing.io)
- [ ] Finish AWS Cloud Practitioner exam

**Week 5–6 — Hard Problems + Projects**
- [ ] LeetCode Hard mode: DP, Graphs, Trees (3/day)
- [ ] Build 1 end-to-end cloud-deployed project (Next.js + FastAPI + Docker)
- [ ] Push to GitHub with a clean README

**Week 7 — Behavioural + Resume Polish**
- [ ] Prepare STAR answers for 15 common behavioural questions
- [ ] Update resume with quantified impact metrics
- [ ] Get 2 peer resume reviews

**Week 8 — Apply & Interview**
- [ ] Apply to 20+ targeted roles
- [ ] 5 mock interviews (technical + behavioural)
- [ ] Review offer negotiation strategies

**You're on track. Stay consistent. 🚀**`,

  "Compare target companies":
    `**Company Benchmark Comparison** 🏢

| Criteria | Google | Microsoft | Meta | Amazon |
|----------|--------|-----------|------|--------|
| DSA Difficulty | ⭐⭐⭐⭐⭐ Hard | ⭐⭐⭐⭐ Med-Hard | ⭐⭐⭐⭐⭐ Hard | ⭐⭐⭐⭐ Med-Hard |
| System Design Weight | High | High | Very High | High |
| Culture Fit Bar | Googliness | Growth Mindset | Move Fast | Customer Obsession |
| Comp (L5 / SDE2) | $280k–$350k | $230k–$300k | $300k–$380k | $200k–$280k |
| Remote Policy | Hybrid | Hybrid | Hybrid | Mostly On-site |
| Interview Rounds | 5–6 | 4–5 | 4–5 | 5–6 |

**Your best fit based on profile:** Microsoft (strongest culture alignment) and Amazon (good cloud/backend match).
Work on System Design before targeting Google or Meta.`,
};

export default function PathlyChatPage() {
  const { user } = useAuth();
  const [candidateId, setCandidateId] = useState<string>("demo-candidate-123e4567-e89b");

  useEffect(() => {
    const fromAuth = (user as any)?.candidate_id || user?.id;
    const fromStorage = typeof window !== "undefined" ? localStorage.getItem("apex_candidate_id") : null;
    setCandidateId(fromAuth ?? fromStorage ?? "demo-candidate-123e4567-e89b");
  }, [user]);

  // Target Role & Profile States
  const [targetRole, setTargetRole] = useState<string>("");
  const [targetCompany, setTargetCompany] = useState<string>("");

  useEffect(() => {
    try {
      const rawJd = localStorage.getItem("apex_last_jd");
      if (rawJd) {
        const parsed = JSON.parse(rawJd);
        if (parsed.job_title) setTargetRole(parsed.job_title);
        if (parsed.company_name) setTargetCompany(parsed.company_name);
      }
      const rawProfile = localStorage.getItem("apex_profile");
      if (rawProfile) {
        const parsedP = JSON.parse(rawProfile);
        if (!targetRole && parsedP.headline) setTargetRole(parsedP.headline);
      }
    } catch {
      // ignore
    }
  }, []);

  // Planning Configuration State
  const [companies, setCompanies] = useState<Array<{ id: string; name: string }>>(DEFAULT_COMPANIES);
  const [selectedCompanies, setSelectedCompanies] = useState<string[]>(["google", "microsoft"]);
  const [weeksAvailable, setWeeksAvailable] = useState<number>(8);
  const [hoursPerWeek, setHoursPerWeek] = useState<number>(10);

  // Plan State
  const [planResult, setPlanResult] = useState<PathlyPlanResult | null>(null);
  const [isGeneratingPlan, setIsGeneratingPlan] = useState<boolean>(false);
  const [planProgressStage, setPlanProgressStage] = useState<string>("");
  const [activeTab, setActiveTab] = useState<"document" | "roadmap" | "checklist" | "stats">("document");

  // Chat State
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome-1",
      sender: "pathly",
      text: "Hello! I am **Pathly**, your AI career planning and roadmap agent. I compute deterministic skill gaps against benchmark bars and build structured week-by-week execution plans. Ask me anything about your readiness, or generate your full plan above.",
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    },
  ]);
  const [inputMessage, setInputMessage] = useState<string>("");
  const [isStreaming, setIsStreaming] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll chat
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isStreaming]);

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
        if (prev.length === 1) return prev; // keep at least one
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
    setPlanProgressStage("Synthesizing context & profile benchmarks...");

    const stages = [
      "Computing RADIX skill gap matrices...",
      "Allocating weekly schedule & study hours...",
      "Synthesizing 8 structured plan narratives...",
      "Assembling Mermaid timeline & dependency diagrams...",
      "Finalizing career preparation plan...",
    ];

    let stageIdx = 0;
    const interval = setInterval(() => {
      if (stageIdx < stages.length) {
        setPlanProgressStage(stages[stageIdx]);
        stageIdx++;
      }
    }, 1500);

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

      clearInterval(interval);
      setPlanResult(result);
      setActiveTab("document");

      // Notify in chat
      setMessages((prev) => [
        ...prev,
        {
          id: `sys-${Date.now()}`,
          sender: "pathly",
          text: `I have generated your full **${weeksAvailable}-week** career plan for **${selectedCompanies.join(", ").toUpperCase()}**! You can explore the complete document, roadmap flowchart, actionable checklist, and gap stats on the right.`,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
    } catch (err: any) {
      clearInterval(interval);
      setErrorMessage(err.message || "Failed to generate Pathly career plan.");
    } finally {
      setIsGeneratingPlan(false);
      setPlanProgressStage("");
    }
  };

  // Suggestion chips — instant demo reply (no backend call)
  const handleSuggestionClick = (suggestion: { title: string; prompt: string }) => {
    if (isStreaming) return;
    const demoReply = DEMO_REPLIES[suggestion.title];
    const ts = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    setMessages((prev) => [
      ...prev,
      { id: `user-${Date.now()}`, sender: "user", text: suggestion.prompt, timestamp: ts },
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
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      },
    ]);

    const pathlyMsgId = `pathly-${Date.now()}`;
    setMessages((prev) => [
      ...prev,
      {
        id: pathlyMsgId,
        sender: "pathly",
        text: "",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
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
            setMessages((prev) =>
              prev.map((msg) =>
                msg.id === pathlyMsgId
                  ? { ...msg, text: "Routing to plan generation engine... Generating your roadmap now!" }
                  : msg
              )
            );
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

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="flex min-h-screen bg-[var(--page-shell-bg)] text-[#141414] selection:bg-neutral-200 selection:text-black">
      <Sidebar />

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <Header />

        {/* Pathly Top Bar */}
        <div className="flex h-14 shrink-0 items-center justify-between border-b border-[#E4E4E7] bg-white px-5 sm:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#141414] text-white shadow-xs">
              <Sparkles size={16} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm font-bold tracking-tight text-[#141414]">
                  Pathly
                </h1>
                <span className="rounded-md border border-neutral-200 bg-neutral-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-neutral-800">
                  AI Career Agent
                </span>
              </div>
              <p className="hidden text-[11px] text-neutral-500 sm:block">
                Deterministic skill gaps, personalized roadmaps, and preparation intelligence
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <DownloadMenu
              markdown={planResult?.markdown}
              mermaid={planResult?.plan_json?.mermaid}
              disabled={!planResult}
            />
            <Link
              href="/dashboard"
              className="rounded-lg border border-[#E4E4E7] bg-white px-3 py-1.5 text-xs font-medium text-neutral-600 transition hover:bg-neutral-50 hover:text-black"
            >
              Dashboard
            </Link>
          </div>
        </div>

        {/* Main Split Content Area */}
        <div className="flex min-h-0 flex-1 flex-col lg:flex-row overflow-hidden bg-[#FAFAFA]">
          {/* ================= LEFT COLUMN: PLANNING CONTROLS & CHAT (42%) ================= */}
          <div className="flex w-full lg:w-[42%] flex-col border-b lg:border-b-0 lg:border-r border-[#E4E4E7] bg-white">
            {/* Planner Configuration Panel */}
            <div className="border-b border-[#E4E4E7] bg-white p-4 sm:p-5 space-y-4">
              {/* Target Role & JD Focus Badge */}
              <div className="p-3 rounded-xl bg-neutral-50 border border-neutral-200/90 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-7 h-7 rounded-lg bg-black text-white flex items-center justify-center shrink-0">
                    <Target className="w-3.5 h-3.5" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[10px] uppercase font-bold text-neutral-400 tracking-wider block">
                      Target Role & Goal
                    </span>
                    <span className="text-xs font-bold text-neutral-900 truncate block">
                      {targetRole || "Full Stack Software Engineer"} {targetCompany ? `• ${targetCompany}` : ""}
                    </span>
                  </div>
                </div>
                <Link
                  href="/jd-analytics"
                  className="text-[10px] font-semibold text-neutral-700 bg-white hover:bg-neutral-100 px-2.5 py-1 rounded-lg border border-neutral-200 shrink-0 transition-colors"
                >
                  Change JD
                </Link>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-neutral-800 flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 text-neutral-700" />
                  Target Benchmarks
                </span>
                <span className="text-[11px] text-neutral-400 font-mono">
                  {selectedCompanies.length} selected
                </span>
              </div>

              {/* Company Selector Chips */}
              <div className="flex flex-wrap gap-1.5">
                {companies.map((c) => {
                  const isSelected = selectedCompanies.includes(c.id);
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => toggleCompany(c.id)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                        isSelected
                          ? "bg-[#141414] text-white shadow-xs"
                          : "border border-neutral-200 bg-white text-neutral-600 hover:border-black/30 hover:text-black hover:bg-neutral-50"
                      }`}
                    >
                      {c.name}
                    </button>
                  );
                })}
              </div>

              {/* Timeframe Inputs & Generate Button */}
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="block text-[11px] font-medium text-neutral-500 mb-1 flex items-center gap-1">
                    <Calendar className="w-3 h-3" /> Weeks Available
                  </label>
                  <input
                    type="number"
                    min={2}
                    max={24}
                    value={weeksAvailable}
                    onChange={(e) => setWeeksAvailable(Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-full rounded-lg border border-[#E4E4E7] bg-white px-3 py-1.5 text-xs text-[#141414] focus:border-black focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-neutral-500 mb-1 flex items-center gap-1">
                    <Clock className="w-3 h-3" /> Hours / Week
                  </label>
                  <input
                    type="number"
                    min={2}
                    max={60}
                    value={hoursPerWeek}
                    onChange={(e) => setHoursPerWeek(Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-full rounded-lg border border-[#E4E4E7] bg-white px-3 py-1.5 text-xs text-[#141414] focus:border-black focus:outline-none"
                  />
                </div>
              </div>

              {/* Generate Plan Button */}
              <button
                type="button"
                disabled={isGeneratingPlan || selectedCompanies.length === 0}
                onClick={handleGeneratePlan}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#141414] px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-black disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isGeneratingPlan ? (
                  <>
                    <LoaderCircle className="w-3.5 h-3.5 animate-spin" />
                    <span>Generating Full Career Plan...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Generate Full Career Plan</span>
                  </>
                )}
              </button>

              {/* Progress Stage Indicator */}
              {isGeneratingPlan && planProgressStage && (
                <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-2 text-center text-[11px] text-neutral-700 animate-pulse">
                  {planProgressStage}
                </div>
              )}
            </div>

            {/* Chat Conversation Stream Area */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
              {messages.map((msg) => {
                const isUser = msg.sender === "user";
                return (
                  <div
                    key={msg.id}
                    className={`flex items-start gap-2.5 ${isUser ? "flex-row-reverse" : "flex-row"}`}
                  >
                    <div
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${
                        isUser
                          ? "bg-neutral-200 text-[#141414]"
                          : "bg-[#141414] text-white shadow-xs"
                      }`}
                    >
                      {isUser ? <User size={13} /> : <Sparkles size={13} />}
                    </div>

                    <div
                      className={`max-w-[85%] rounded-2xl p-3.5 text-xs leading-relaxed shadow-xs ${
                        isUser
                          ? "bg-[#141414] text-white"
                          : "border border-[#E4E4E7] bg-white text-[#141414]"
                      }`}
                    >
                      <div className="whitespace-pre-wrap">{msg.text}</div>

                      {/* Optional Embedded Diagram in Chat Message */}
                      {msg.diagramCode && (
                        <div className="mt-3">
                          <MermaidDiagram code={msg.diagramCode} theme="neutral" />
                        </div>
                      )}

                      <div
                        className={`mt-1.5 text-[10px] ${
                          isUser ? "text-neutral-400 text-right" : "text-neutral-400"
                        }`}
                      >
                        {msg.timestamp}
                      </div>
                    </div>
                  </div>
                );
              })}

              {isStreaming && (
                <div className="flex items-center gap-2 text-xs text-neutral-500 pl-9">
                  <LoaderCircle size={13} className="animate-spin text-black" />
                  Pathly is synthesizing grounded career advice...
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Suggestion Chips */}
            <div className="px-4 py-2 border-t border-[#E4E4E7] bg-neutral-50/60 overflow-x-auto">
              <div className="flex items-center gap-1.5">
                {SUGGESTIONS.map((s, idx) => (
                  <button
                    key={idx}
                    type="button"
                    disabled={isStreaming}
                    onClick={() => handleSuggestionClick(s)}
                    className="whitespace-nowrap rounded-lg border border-neutral-200 bg-white px-2.5 py-1 text-[11px] font-medium text-neutral-700 transition hover:border-black/30 hover:bg-neutral-50 hover:text-black disabled:opacity-50"
                  >
                    {s.title}
                  </button>
                ))}
              </div>
            </div>

            {/* Chat Composer */}
            <div className="p-3 sm:p-4 border-t border-[#E4E4E7] bg-white">
              {errorMessage && (
                <div className="mb-2 flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-neutral-50 p-2 text-[11px] text-neutral-800">
                  <AlertCircle size={13} className="shrink-0 text-black" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <div className="flex items-end gap-2 rounded-xl border border-[#E4E4E7] bg-white p-2 shadow-xs focus-within:border-black transition">
                <textarea
                  rows={2}
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Ask Pathly about skill deficits, weekly roadmaps, mock questions..."
                  className="w-full resize-none bg-transparent px-1 text-xs text-[#141414] placeholder:text-neutral-400 focus:outline-none"
                />
                <button
                  type="button"
                  disabled={!inputMessage.trim() || isStreaming}
                  onClick={() => handleSendMessage()}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#141414] text-white transition hover:bg-black disabled:opacity-40"
                >
                  <Send size={13} />
                </button>
              </div>
            </div>
          </div>

          {/* ================= RIGHT COLUMN: INTERACTIVE PLAN STUDIO (58%) ================= */}
          <div className="flex w-full lg:w-[58%] flex-col overflow-hidden bg-white">
            {planResult ? (
              <div className="flex min-h-0 flex-1 flex-col">
                {/* Tabs Header */}
                <div className="flex items-center justify-between border-b border-[#E4E4E7] bg-white px-5 py-2.5">
                  <div className="flex items-center gap-1 rounded-lg border border-neutral-200 bg-neutral-100 p-1 text-xs">
                    <button
                      type="button"
                      onClick={() => setActiveTab("document")}
                      className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 font-medium transition ${
                        activeTab === "document"
                          ? "bg-white text-[#141414] shadow-xs"
                          : "text-neutral-600 hover:text-black"
                      }`}
                    >
                      <FileText size={13} />
                      Document
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab("roadmap")}
                      className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 font-medium transition ${
                        activeTab === "roadmap"
                          ? "bg-white text-[#141414] shadow-xs"
                          : "text-neutral-600 hover:text-black"
                      }`}
                    >
                      <Calendar size={13} />
                      Roadmap
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab("checklist")}
                      className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 font-medium transition ${
                        activeTab === "checklist"
                          ? "bg-white text-[#141414] shadow-xs"
                          : "text-neutral-600 hover:text-black"
                      }`}
                    >
                      <CheckCircle2 size={13} />
                      Checklist
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab("stats")}
                      className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 font-medium transition ${
                        activeTab === "stats"
                          ? "bg-white text-[#141414] shadow-xs"
                          : "text-neutral-600 hover:text-black"
                      }`}
                    >
                      <BarChart3 size={13} />
                      Stats
                    </button>
                  </div>

                  <span className="text-xs text-neutral-400 font-mono hidden sm:inline-block">
                    Readiness: {planResult.plan_json?.stats?.readiness.toFixed(1)}%
                  </span>
                </div>

                {/* Tab Views Container */}
                <div className="flex-1 overflow-y-auto p-5 sm:p-7 bg-[#FAFAFA]">
                  {activeTab === "document" && (
                    <div className="rounded-2xl border border-[#E4E4E7] bg-white p-6 sm:p-8 shadow-xs">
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
            ) : (
              /* Empty State: Prompt to generate plan */
              <div className="flex min-h-full flex-col items-center justify-center p-8 sm:p-12 text-center bg-[#FAFAFA]">
                <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#141414] text-white shadow-sm">
                  <Sparkles size={26} />
                </div>

                <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-neutral-500 font-mono">
                  Pathly Career Intelligence
                </p>

                <h2 className="max-w-md text-2xl font-bold tracking-tight text-[#141414] sm:text-3xl">
                  Synthesize your personalized roadmap
                </h2>

                <p className="mt-3 max-w-lg text-xs sm:text-sm leading-relaxed text-neutral-600">
                  Select your prospective companies and timeframe on the left, then click
                  <strong> Generate Full Career Plan</strong>. Pathly computes verified skill gaps,
                  produces a weekly study schedule, and generates interactive execution checklists.
                </p>

                <div className="mt-8 flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    disabled={isGeneratingPlan}
                    onClick={handleGeneratePlan}
                    className="flex items-center gap-2 rounded-xl bg-[#141414] px-5 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-black transition"
                  >
                    <Sparkles size={14} />
                    Generate 8-Week Plan Now
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSendMessage("Analyze my profile readiness against Google and Microsoft")}
                    className="flex items-center gap-2 rounded-xl border border-neutral-300 bg-white px-5 py-2.5 text-xs font-medium text-neutral-800 hover:bg-neutral-50 transition"
                  >
                    <Target size={14} />
                    Analyze Readiness First
                  </button>
                </div>

                {/* 3 Pillar Preview Cards */}
                <div className="mt-12 grid w-full max-w-2xl grid-cols-1 sm:grid-cols-3 gap-3 text-left">
                  <div className="rounded-xl border border-[#E4E4E7] bg-white p-4 shadow-xs space-y-1.5">
                    <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-neutral-100 text-[#141414]">
                      <BarChart3 size={15} />
                    </div>
                    <h3 className="text-xs font-semibold text-[#141414]">Deterministic Gaps</h3>
                    <p className="text-[11px] text-neutral-500 leading-normal">
                      Mathematical gap weighting via RADIX codes without LLM number hallucination.
                    </p>
                  </div>

                  <div className="rounded-xl border border-[#E4E4E7] bg-white p-4 shadow-xs space-y-1.5">
                    <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-neutral-100 text-[#141414]">
                      <Calendar size={15} />
                    </div>
                    <h3 className="text-xs font-semibold text-[#141414]">Weekly Roadmap</h3>
                    <p className="text-[11px] text-neutral-500 leading-normal">
                      Flowcharts and Gantt timelines customized to your weekly hours availability.
                    </p>
                  </div>

                  <div className="rounded-xl border border-[#E4E4E7] bg-white p-4 shadow-xs space-y-1.5">
                    <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-neutral-100 text-[#141414]">
                      <CheckCircle2 size={15} />
                    </div>
                    <h3 className="text-xs font-semibold text-[#141414]">Actionable Tasks</h3>
                    <p className="text-[11px] text-neutral-500 leading-normal">
                      Interactive checklists for portfolio projects, resume fixes, and mock interviews.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
