"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import {
  ArrowLeft,
  ArrowRight,
  Lock,
  Mail,
  User,
  AlertCircle,
  Eye,
  EyeOff,
} from "lucide-react";

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTarget = searchParams.get("redirect") || "/dashboard";

  const { signUp } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [termsAgreed, setTermsAgreed] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setErrorMessage("Please enter both email and password.");
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      await signUp(email, password, redirectTarget);
    } catch (err: any) {
      setErrorMessage(err?.message || "Failed to create account. Please try again.");
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#030712] text-white flex flex-col font-sans selection:bg-[#0066cc] selection:text-white relative overflow-hidden">
      {/* Ambient background glow & cyber grid */}
      <div
        className="absolute inset-0 pointer-events-none opacity-20"
        style={{
          backgroundImage: `radial-gradient(rgba(56, 189, 248, 0.3) 1px, transparent 1px)`,
          backgroundSize: "28px 28px",
        }}
      />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-blue-600/10 blur-[140px] rounded-full pointer-events-none" />

      {/* Top Bar */}
      <header className="w-full max-w-7xl mx-auto px-6 lg:px-12 pt-7 pb-4 flex items-center justify-between relative z-10">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="w-9 h-9 rounded-full bg-white border border-white/20 flex items-center justify-center overflow-hidden p-0.5 shadow-md group-hover:scale-105 transition-transform">
            <Image
              src="/images/apex-logo.png"
              alt="APEX Logo"
              width={32}
              height={32}
              className="w-full h-full object-contain"
            />
          </div>
          <div className="flex flex-col">
            <span className="font-extrabold text-xl tracking-tight text-white leading-none">
              APEX
            </span>
            <span className="text-[9.5px] uppercase tracking-widest font-semibold text-[#38bdf8] mt-1">
              Career Intelligence Platform
            </span>
          </div>
        </Link>

        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-medium text-[#94a3b8] hover:text-white transition-colors px-3 py-1.5 rounded-full bg-white/[0.04] border border-white/10 hover:bg-white/[0.08]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Home</span>
        </Link>
      </header>

      {/* Main Authentication Section */}
      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 py-10 sm:py-14 relative z-10">
        <div className="w-full max-w-md rounded-[24px] border border-white/10 shadow-[0_25px_70px_-15px_rgba(0,0,0,0.8),0_0_40px_rgba(0,102,204,0.15)] bg-[#070b16]/95 backdrop-blur-xl p-8 sm:p-10">
          <div className="mb-6 text-center">
            <span className="text-[11px] uppercase font-bold text-[#38bdf8] tracking-widest inline-block mb-1">
              Start Free
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Create Candidate Profile
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-[#94a3b8]">
              Set up your credentials to save analyses and track career dossiers.
            </p>
          </div>

          {errorMessage && (
            <div className="mb-5 p-3.5 rounded-xl bg-red-950/40 border border-red-500/30 text-red-200 text-xs flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="name-input"
                className="block text-[11px] font-semibold uppercase tracking-wider text-[#94a3b8] mb-1.5"
              >
                Full Name
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#64748b]">
                  <User className="w-4 h-4" />
                </div>
                <input
                  id="name-input"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Chen"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white placeholder-slate-500 focus:border-[#0066cc] focus:ring-2 focus:ring-[#0066cc]/25 focus:outline-none transition-all"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="email-input"
                className="block text-[11px] font-semibold uppercase tracking-wider text-[#94a3b8] mb-1.5"
              >
                Work or Personal Email
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#64748b]">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  id="email-input"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="alex.chen@engineer.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white placeholder-slate-500 focus:border-[#0066cc] focus:ring-2 focus:ring-[#0066cc]/25 focus:outline-none transition-all"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="password-input"
                className="block text-[11px] font-semibold uppercase tracking-wider text-[#94a3b8] mb-1.5"
              >
                Choose Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#64748b]">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  id="password-input"
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white placeholder-slate-500 focus:border-[#0066cc] focus:ring-2 focus:ring-[#0066cc]/25 focus:outline-none transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-[#64748b] hover:text-[#94a3b8]"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center pt-0.5">
              <input
                id="terms"
                type="checkbox"
                checked={termsAgreed}
                onChange={(e) => setTermsAgreed(e.target.checked)}
                className="w-4 h-4 rounded border-white/20 bg-white/5 text-[#0066cc] focus:ring-[#0066cc]/30 cursor-pointer"
              />
              <label htmlFor="terms" className="ml-2 block text-xs text-[#94a3b8] cursor-pointer select-none">
                I agree to the evaluation terms and privacy standards
              </label>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full mt-2 inline-flex items-center justify-center px-6 py-3 rounded-xl bg-gradient-to-r from-[#0066cc] to-[#0284c7] hover:from-[#0077ed] hover:to-[#0ea5e9] text-white text-sm font-semibold shadow-[0_0_20px_rgba(0,102,204,0.35)] transition-all active:scale-[0.99] disabled:opacity-50 cursor-pointer border border-white/10"
            >
              {isSubmitting ? (
                <span>Creating Profile...</span>
              ) : (
                <span className="inline-flex items-center gap-2">
                  <span>Create Account &amp; Benchmark</span>
                  <ArrowRight className="w-4 h-4" />
                </span>
              )}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-white/10 text-center text-xs text-[#94a3b8]">
            Already have an APEX profile?{" "}
            <Link
              href="/auth/login"
              className="font-semibold text-[#38bdf8] hover:text-white transition-colors ml-1"
            >
              Sign In →
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#030712] flex items-center justify-center">
          <div className="w-8 h-8 rounded-full border-2 border-[#0066cc] border-t-transparent animate-spin" />
        </div>
      }
    >
      <RegisterForm />
    </Suspense>
  );
}
