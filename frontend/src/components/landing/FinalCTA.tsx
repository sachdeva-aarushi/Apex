"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import StringTieFooter from "@/components/ui/string-tie-footer";

export function FinalCTA() {
  return (
    <StringTieFooter
      meta={[]}
      title="Ready to"
      titleAccent="Benchmark"
      tapes={["Verified Qualification Over Guessing", "Launch Your APEX Dossier"]}
      note={{
        kicker: "Autonomous Career Intelligence",
        text: "Evaluate your qualification against Big Tech hiring rubrics, uncover exact skill gaps, and apply with verified confidence.",
        cta: "Launch APEX Free",
        href: "/auth/login?redirect=/dashboard",
      }}
      accent="#0066cc"
      cord="#2563eb"
      paper="#ffffff"
      ink="#0b0f19"
      bodyInk="#e2e8f0"
      height="100svh"
    >
      <div className="w-full text-white/90">
        {/* Top Brand & Summary */}
        <div className="pb-8 border-b border-white/10 flex flex-col md:flex-row items-start justify-between gap-6">
          <div>
            <div className="flex items-center gap-2.5 mb-2">
              <span className="w-6 h-6 rounded-full bg-white flex items-center justify-center overflow-hidden shrink-0 shadow-sm p-0.5">
                <Image
                  src="/images/apex-logo.png"
                  alt="APEX Logo"
                  width={20}
                  height={20}
                  className="w-full h-full object-contain"
                />
              </span>
              <span className="font-semibold text-[17px] text-white tracking-tight">
                APEX Intelligence Platform
              </span>
            </div>
            <p className="text-[13px] text-[#94a3b8] max-w-xl leading-relaxed">
              Adaptive Profile & Experience eXaminer. The autonomous career intelligence engine helping engineers benchmark qualification, diagnose skill gaps, and verify team culture compatibility.
            </p>
          </div>

          <div className="text-[13px] text-[#94a3b8] md:text-right shrink-0">
            <span>Single unified evaluation: 65% Skills + 35% Culture Fit.</span>
          </div>
        </div>

        {/* 4 Multi-column Directory */}
        <div className="pt-8 pb-4 grid grid-cols-2 sm:grid-cols-4 gap-8 text-[13px] text-[#cbd5e1]">
          <div>
            <span className="font-semibold text-[13px] text-white block mb-2.5">
              Platform Navigation
            </span>
            <ul className="space-y-1.5 leading-relaxed list-none p-0 m-0">
              <li><Link href="#features" className="hover:text-[#38bdf8] transition-colors">Platform Tools</Link></li>
              <li><Link href="#methodology" className="hover:text-[#38bdf8] transition-colors">12 RADIX Taxonomy</Link></li>
              <li><Link href="#walkthrough" className="hover:text-[#38bdf8] transition-colors">How It Works</Link></li>
              <li><Link href="#comparison" className="hover:text-[#38bdf8] transition-colors">Why APEX</Link></li>
              <li><Link href="#personas" className="hover:text-[#38bdf8] transition-colors">Who It Is Built For</Link></li>
              <li><Link href="#faq" className="hover:text-[#38bdf8] transition-colors">FAQ</Link></li>
            </ul>
          </div>

          <div>
            <span className="font-semibold text-[13px] text-white block mb-2.5">
              Evaluation Tools
            </span>
            <ul className="space-y-1.5 leading-relaxed list-none p-0 m-0">
              <li><Link href="/auth/login?redirect=/jd-analytics" className="hover:text-[#38bdf8] transition-colors">JD Analytics</Link></li>
              <li><Link href="/auth/login?redirect=/resume-parser" className="hover:text-[#38bdf8] transition-colors">Resume Parser</Link></li>
              <li><Link href="/auth/login?redirect=/skill-match" className="hover:text-[#38bdf8] transition-colors">Skill Match &amp; Rubrics</Link></li>
              <li><Link href="/auth/login?redirect=/talent-check" className="hover:text-[#38bdf8] transition-colors">Talent Check Bar</Link></li>
              <li><Link href="/auth/login?redirect=/chat" className="hover:text-[#38bdf8] transition-colors">AI Career Advisor</Link></li>
            </ul>
          </div>

          <div>
            <span className="font-semibold text-[13px] text-white block mb-2.5">
              Candidate Console
            </span>
            <ul className="space-y-1.5 leading-relaxed list-none p-0 m-0">
              <li><Link href="/auth/login" className="hover:text-[#38bdf8] transition-colors">Sign In</Link></li>
              <li><Link href="/auth/register" className="hover:text-[#38bdf8] transition-colors">Create Free Account</Link></li>
              <li><Link href="/auth/login?redirect=/dashboard" className="hover:text-[#38bdf8] transition-colors">Candidate Dashboard</Link></li>
              <li><Link href="/auth/login?redirect=/profile" className="hover:text-[#38bdf8] transition-colors">Candidate Profile</Link></li>
            </ul>
          </div>

          <div>
            <span className="font-semibold text-[13px] text-white block mb-2.5">
              Target Benchmarks
            </span>
            <ul className="space-y-1.5 leading-relaxed list-none p-0 m-0 text-[#94a3b8]">
              <li>Google L4–L7 Rubrics</li>
              <li>Meta IC4–IC7 Rubrics</li>
              <li>Amazon SDE II–PE Rubrics</li>
              <li>Stripe L2–L4 Rubrics</li>
              <li>Apple ICT3–ICT5 Rubrics</li>
            </ul>
          </div>
        </div>
      </div>
    </StringTieFooter>
  );
}
