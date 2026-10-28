"use client";

import React, { useState } from "react";
import { ChevronDown } from "lucide-react";

interface FAQItem {
  id: string;
  question: string;
  answer: string;
  tag: string;
}

const FAQ_ITEMS: readonly FAQItem[] = [
  {
    id: "faq-engineers",
    question: "Is APEX exclusively designed for engineers?",
    tag: "Scope",
    answer:
      "Yes. APEX is purpose-built for technical software engineering candidates. The intelligence model is calibrated around the 12 RADIX categories (from Distributed Systems and Data Structures to Production Engineering, Cloud Architecture, and Culture Fit), evaluating competencies with mathematical precision.",
  },
  {
    id: "faq-readiness-score",
    question: "How is the Readiness Score calculated?",
    tag: "Scoring Model",
    answer:
      "The Readiness Score uses a transparent two-dimensional model: 65% is determined by verified technical proficiency across 12 RADIX categories against target job requirements, and 35% evaluates team culture compatibility (including autonomy preferences, collaboration style, and pace of work).",
  },
  {
    id: "faq-privacy",
    question: "How is candidate resume data handled and protected?",
    tag: "Privacy & Data",
    answer:
      "Your uploaded documents are processed securely and strictly to compute structured competencies, extract contact details, and calculate your personalized readiness reports and gap recommendations. Your career profile data is never sold to third-party data brokers.",
  },
  {
    id: "faq-radix-categories",
    question: "What are the 12 RADIX categories?",
    tag: "Taxonomy",
    answer:
      "RADIX is a standardized engineering taxonomy covering 12 distinct domains: Coding Standards, Data Structures & Algorithms, Object-Oriented Design, Distributed Systems, Cloud & Infrastructure, Production SWE, Data & Storage, Network & Security, Operating Systems, AI & ML Integration, Critical Aptitude, and Team & Culture Fit.",
  },
  {
    id: "faq-guarantee",
    question: "Does APEX guarantee interview invitations or job offers?",
    tag: "Honest Truth",
    answer:
      "No. APEX does not guarantee employment. What it delivers is absolute clarity: it tells you where your profile stands against target hiring bars, diagnoses exact skill gaps holding you back, and gives you a structured plan with curated study topics so you apply with verified confidence.",
  },
  {
    id: "faq-fallbacks",
    question: "What happens if external AI services experience latency?",
    tag: "Reliability",
    answer:
      "APEX incorporates deterministic heuristic fallbacks and pre-computed benchmark tables. If external AI endpoints encounter latency, automated rule-based extractors take over immediately so you never lose access to your reports or radar summaries.",
  },
] as const;

export function FAQ() {
  const [openId, setOpenId] = useState<string | null>("faq-readiness-score");

  return (
    <section
      id="faq"
      className="w-full bg-white py-20 md:py-24 scroll-mt-12 text-[#1d1d1f]"
    >
      <div className="max-w-4xl mx-auto px-6 lg:px-12">
        {/* Apple White Tile Header */}
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="text-[12px] font-semibold text-[#7a7a7a] uppercase tracking-wider block mb-2">
            Questions & Answers
          </span>
          <h2 className="text-[34px] sm:text-[40px] font-semibold tracking-tight text-[#1d1d1f] leading-[1.10]">
            Frequently Asked Questions
          </h2>
          <p className="mt-3 text-[17px] sm:text-[19px] text-[#7a7a7a] font-normal leading-[1.47]">
            Everything you need to know about the APEX intelligence model.
          </p>
        </div>

        {/* Minimalist Apple Disclosure Accordions */}
        <div className="divide-y divide-[#e0e0e0] border-t border-b border-[#e0e0e0]">
          {FAQ_ITEMS.map((item) => {
            const isOpen = openId === item.id;
            return (
              <div key={item.id} className="py-5">
                <button
                  onClick={() => setOpenId(isOpen ? null : item.id)}
                  className="w-full flex items-center justify-between text-left group"
                >
                  <span className="text-[18px] sm:text-[20px] font-semibold text-[#1d1d1f] tracking-tight group-hover:text-[#0066cc] transition-colors pr-4">
                    {item.question}
                  </span>
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-[#7a7a7a] transition-transform duration-200 shrink-0 ${
                      isOpen ? "rotate-180 text-[#0066cc]" : ""
                    }`}
                  >
                    <ChevronDown className="w-5 h-5" />
                  </div>
                </button>

                {isOpen && (
                  <div className="mt-3 text-[16px] leading-[1.6] text-[#7a7a7a] pr-8 animate-fadeIn">
                    <p>{item.answer}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
