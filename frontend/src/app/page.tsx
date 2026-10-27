import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  ShieldCheck,
  FileSearch,
  FileText,
  UserCheck,
  Sparkles,
  Bot,
  ArrowRight,
  Zap,
  CheckCircle,
} from "lucide-react";

const MODULES = [
  {
    title: "Talent Check",
    href: "/talent-check",
    icon: ShieldCheck,
    color: "from-blue-500 to-indigo-600",
    desc: "Evaluate your technical profile against 15+ tech giants with 12-axis readiness radars and concrete gap breakdowns.",
  },
  {
    title: "JD Analytics",
    href: "/jd-analytics",
    icon: FileSearch,
    color: "from-indigo-500 to-purple-600",
    desc: "Upload any Job Description. LangChain parses required skills into canonical categories and detects subtle culture signals.",
  },
  {
    title: "Resume Parser",
    href: "/resume-parser",
    icon: FileText,
    color: "from-purple-500 to-pink-600",
    desc: "Extract structured experience, skills, and contact data with automated confidence scores using PyMuPDF and LLMs.",
  },
  {
    title: "Profile Builder",
    href: "/profile",
    icon: UserCheck,
    color: "from-emerald-500 to-teal-600",
    desc: "Fine-tune self-assessed competency levels across 12 disciplines, culture preferences, and versioned accomplishments.",
  },
  {
    title: "Skill Match Engine",
    href: "/skill-match",
    icon: Sparkles,
    color: "from-amber-500 to-orange-600",
    desc: "Two-pass semantic matching using dense sentence-transformer embeddings to detect exact and conceptual skill alignment.",
  },
  {
    title: "AI Career Advisor",
    href: "/chat",
    icon: Bot,
    color: "from-cyan-500 to-blue-600",
    desc: "Interactive RAG assistant with live streaming guidance on closing technical bars, interview preparation, and career strategy.",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-indigo-500 selection:text-white">
      {/* Top Navbar */}
      <header className="border-b border-slate-800/80 px-6 py-4 flex items-center justify-between max-w-7xl mx-auto w-full">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-cyan-400 flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <Zap className="h-6 w-6 text-white" />
          </div>
          <div>
            <span className="font-extrabold text-xl tracking-wider text-white">APEX</span>
            <span className="block text-[10px] uppercase font-semibold text-indigo-400 tracking-widest">
              Career Intelligence
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Link href="/dashboard">
            <Button variant="outline" className="border-slate-700 text-slate-200">
              Go to Dashboard
            </Button>
          </Link>
          <Link href="/talent-check">
            <Button className="bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-600/20">
              Run Talent Check
            </Button>
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="px-6 py-20 lg:py-28 max-w-5xl mx-auto text-center space-y-8">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-xs text-indigo-400 font-medium">
          <Sparkles className="h-3.5 w-3.5" />
          Next-Gen Career Intelligence Platform
        </div>

        <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-white leading-tight">
          Adaptive Profile & Experience{" "}
          <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent">
            eXaminer
          </span>
        </h1>

        <p className="text-base sm:text-lg text-slate-400 max-w-2xl mx-auto leading-relaxed">
          Benchmark your engineering and leadership competencies against top technology firms.
          Discover precise skill deficits, explore tailored study paths, and receive personalized AI career advisory.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
          <Link href="/dashboard">
            <Button size="lg" className="gap-2 bg-indigo-600 hover:bg-indigo-700 text-white shadow-xl shadow-indigo-500/25">
              Launch Candidate Console <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
          <Link href="/profile">
            <Button size="lg" variant="secondary" className="border border-slate-700">
              Build Your Profile
            </Button>
          </Link>
        </div>

        <div className="flex items-center justify-center gap-6 pt-6 text-xs text-slate-500">
          <span className="flex items-center gap-1.5">
            <CheckCircle className="h-4 w-4 text-emerald-500" /> 12 Core Competencies
          </span>
          <span className="flex items-center gap-1.5">
            <CheckCircle className="h-4 w-4 text-emerald-500" /> Vector Similarity Culture Fit
          </span>
          <span className="flex items-center gap-1.5">
            <CheckCircle className="h-4 w-4 text-emerald-500" /> Curated Study Curriculums
          </span>
        </div>
      </section>

      {/* Feature Modules Grid */}
      <section className="px-6 py-16 max-w-7xl mx-auto w-full">
        <div className="text-center mb-12">
          <h2 className="text-2xl sm:text-3xl font-bold text-white">5 Core Intelligence Engines</h2>
          <p className="text-sm text-slate-400 mt-2">
            Engineered for candidates seeking objective evaluation and career acceleration.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {MODULES.map((mod, idx) => {
            const Icon = mod.icon;
            return (
              <Link key={idx} href={mod.href} className="group">
                <Card className="h-full bg-slate-900/50 border-slate-800 hover:border-slate-700 hover:bg-slate-900/80 transition-all duration-300">
                  <CardContent className="p-6 space-y-4">
                    <div
                      className={`w-12 h-12 rounded-xl bg-gradient-to-tr ${mod.color} flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition-transform`}
                    >
                      <Icon className="h-6 w-6" />
                    </div>
                    <h3 className="text-lg font-semibold text-white group-hover:text-indigo-400 transition-colors">
                      {mod.title}
                    </h3>
                    <p className="text-xs text-slate-400 leading-relaxed">{mod.desc}</p>
                    <div className="pt-2 flex items-center text-xs font-semibold text-indigo-400 gap-1 group-hover:translate-x-1 transition-transform">
                      <span>Explore Engine</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-800/80 py-8 text-center text-xs text-slate-500">
        <p>© 2026 APEX Intelligence Platform. All rights reserved.</p>
      </footer>
    </div>
  );
}
