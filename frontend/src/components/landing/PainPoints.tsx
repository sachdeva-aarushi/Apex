"use client";

import React from "react";
import { Marquee } from "@/components/ui/marquee";

interface RelatablePainPoint {
  quote: string;
  tag: string;
  role: string;
  name: string;
  country: string;
  avatar: string;
}

const RELATABLE_CARDS: readonly RelatablePainPoint[] = [
  {
    name: "Alex V.",
    role: "Senior Backend SWE • 7 YoE",
    country: "🇺🇸 US",
    tag: "Resume Black Holes",
    quote: "I applied to 80 companies and got 2 automated replies.",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&crop=faces",
  },
  {
    name: "Mateo R.",
    role: "Full Stack Engineer • Ex-Unicorn",
    country: "🇬🇧 UK",
    tag: "Opaque Rubrics",
    quote: "Solved both LeetCode hard problems, still rejected for 'cultural synergy'.",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=faces",
  },
  {
    name: "Priya S.",
    role: "Frontend Engineer • React/Next",
    country: "🇮🇳 India",
    tag: "Skill Blind Spots",
    quote: "I don't even know which specific skills I'm actually missing.",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop&crop=faces",
  },
  {
    name: "David K.",
    role: "DevOps / SRE Engineer",
    country: "🇨🇦 Canada",
    tag: "Inflated JDs",
    quote: "Every JD asks for 15 tools. Which 3 actually matter to the hiring manager?",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop&crop=faces",
  },
  {
    name: "Elena B.",
    role: "Staff Infrastructure Eng",
    country: "🇩🇪 Germany",
    tag: "Downleveling Bias",
    quote: "Applied for Staff, offered Junior with 'massive internal upside'.",
    avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=100&h=100&fit=crop&crop=faces",
  },
  {
    name: "Marcus T.",
    role: "Data Platform Engineer",
    country: "🇸🇬 Singapore",
    tag: "Algorithmic Filters",
    quote: "ATS screen rejected my application in 4 minutes on a Sunday night.",
    avatar: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=100&h=100&fit=crop&crop=faces",
  },
  {
    name: "Lucas S.",
    role: "Distributed Systems SWE",
    country: "🇦🇺 Australia",
    tag: "Recruiter Ghosting",
    quote: "6 rounds of grueling whiteboard loops, then the recruiter ghosted completely.",
    avatar: "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=100&h=100&fit=crop&crop=faces",
  },
  {
    name: "Sarah W.",
    role: "Cloud Architect",
    country: "🇳🇱 Netherlands",
    tag: "Culture Mismatch",
    quote: "Got the offer, but discovered toxic 24/7 on-call crunch 2 weeks in.",
    avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&h=100&fit=crop&crop=faces",
  },
  {
    name: "Rahul M.",
    role: "Self-Taught Engineer",
    country: "🇮🇳 India",
    tag: "Tutorial Paralysis",
    quote: "I've done 100 tutorials and projects. I still don't know what to study next.",
    avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=100&h=100&fit=crop&crop=faces",
  },
  {
    name: "Carlos R.",
    role: "iOS / Mobile Developer",
    country: "🇺🇸 US",
    tag: "Unpaid Take-Homes",
    quote: "Spent 18 hours on an unpaid take-home test. Received an automated 1-liner rejection.",
    avatar: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=100&h=100&fit=crop&crop=faces",
  },
  {
    name: "Aidan O.",
    role: "Junior Cloud Engineer",
    country: "🇮🇪 Ireland",
    tag: "Unrealistic Bars",
    quote: "They asked for 5 years of production Kubernetes for an entry-level position.",
    avatar: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=100&h=100&fit=crop&crop=faces",
  },
  {
    name: "Kenji T.",
    role: "Principal Architect",
    country: "🇯🇵 Japan",
    tag: "Trivia Interviews",
    quote: "I can build distributed microservices in my sleep, but failed on language trivia.",
    avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=faces",
  },
  {
    name: "Camille D.",
    role: "Lead DevOps Engineer",
    country: "🇫🇷 France",
    tag: "Keyword Roulette",
    quote: "My resume shows $2M in infra savings, but ATS looked for the keyword 'agile'.",
    avatar: "https://images.unsplash.com/photo-1517256673644-36ad11246d21?w=100&h=100&fit=crop&crop=faces",
  },
  {
    name: "Jordan N.",
    role: "Senior ML Engineer",
    country: "🇨🇦 Canada",
    tag: "Headcount Mirage",
    quote: "Passed all 4 technical rounds. Then the team had an unannounced headcount freeze.",
    avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=100&h=100&fit=crop&crop=faces",
  },
  {
    name: "Sofia L.",
    role: "Engineering Manager",
    country: "🇸🇪 Sweden",
    tag: "Uncalibrated Teams",
    quote: "Interviewers couldn't agree on what seniority level they were actually hiring for.",
    avatar: "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=100&h=100&fit=crop&crop=faces",
  },
  {
    name: "Nate H.",
    role: "Mid-Level Software Engineer",
    country: "🇺🇸 US",
    tag: "Invisible Benchmarks",
    quote: "I have no idea what Google L5 or Meta E5 actually evaluates beyond LeetCode.",
    avatar: "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=100&h=100&fit=crop&crop=faces",
  },
];

function ProblemCard({ quote, tag, role, name, country, avatar }: RelatablePainPoint) {
  return (
    <div className="w-[260px] sm:w-[285px] p-4 rounded-2xl bg-white border border-black/[0.08] shadow-sm hover:shadow-md hover:border-black/20 transition-all select-none">
      {/* Top author row */}
      <div className="flex items-center gap-2.5 mb-3">
        <img
          src={avatar}
          alt={name}
          className="w-8 h-8 rounded-full object-cover shrink-0 ring-1 ring-black/10"
          loading="lazy"
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between text-[11px] font-semibold text-[#1d1d1f]">
            <span className="truncate">{name}</span>
            <span className="text-[10px] text-[#86868b] shrink-0 ml-1">{country}</span>
          </div>
          <p className="text-[10px] text-[#86868b] truncate">{role}</p>
        </div>
      </div>

      {/* Relatable Quote */}
      <blockquote className="text-[13px] font-semibold text-[#1d1d1f] leading-snug tracking-tight mb-3">
        &ldquo;{quote}&rdquo;
      </blockquote>

      {/* Category / Pain Point Tag */}
      <div className="pt-2 border-t border-black/[0.05] flex items-center justify-between text-[10px]">
        <span className="text-[#86868b]">Paradox:</span>
        <span className="px-2 py-0.5 rounded-full bg-[#f5f5f7] text-[#1d1d1f] font-medium border border-black/[0.05]">
          {tag}
        </span>
      </div>
    </div>
  );
}

export function PainPoints() {
  // Split into 4 balanced columns for the 4 vertical marquees
  const col1 = RELATABLE_CARDS.slice(0, 4);
  const col2 = RELATABLE_CARDS.slice(4, 8);
  const col3 = RELATABLE_CARDS.slice(8, 12);
  const col4 = RELATABLE_CARDS.slice(12, 16);

  return (
    <section
      id="pain-points"
      className="w-full bg-[#f5f5f7] py-20 md:py-28 scroll-mt-12 text-[#1d1d1f] overflow-hidden border-t border-b border-black/[0.06]"
    >
      <div className="max-w-6xl mx-auto px-6 lg:px-12">
        {/* Apple Centered Tile Header */}
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-[12px] font-semibold text-[#7a7a7a] uppercase tracking-wider block mb-2">
            The Problem
          </span>
          <h2 className="text-[34px] sm:text-[42px] font-semibold tracking-tight text-[#1d1d1f] leading-[1.10]">
            The Technical Hiring Paradox
          </h2>
          <p className="mt-3 text-[16px] sm:text-[18px] text-[#7a7a7a] font-normal leading-[1.47]">
            Engineers apply blind. Feedback is silent. Rejection is automated.
          </p>
        </div>

        {/* 3D Angled Vertical Marquee Stage */}
        <div className="relative flex h-[560px] md:h-[620px] w-full flex-row items-center justify-center overflow-hidden rounded-3xl border border-black/[0.08] bg-[#ebebed]/60 shadow-xl [perspective:700px]">
          {/* Subtle blueprint grid canvas */}
          <div
            className="absolute inset-0 pointer-events-none opacity-30"
            style={{
              backgroundImage:
                "linear-gradient(to right, rgba(0,0,0,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(0,0,0,0.05) 1px, transparent 1px)",
              backgroundSize: "36px 36px",
            }}
          />

          {/* 3D Rotated Cluster */}
          <div
            className="flex flex-row items-center gap-4 sm:gap-6"
            style={{
              transform:
                "translateX(-40px) translateY(0px) translateZ(-40px) rotateX(18deg) rotateY(-8deg) rotateZ(16deg)",
            }}
          >
            {/* Column 1 (downwards) */}
            <Marquee vertical pauseOnHover={false} repeat={4} duration="28s" gap="1rem" className="h-[680px]">
              {col1.map((item, idx) => (
                <ProblemCard key={idx} {...item} />
              ))}
            </Marquee>

            {/* Column 2 (upwards / reverse) */}
            <Marquee vertical pauseOnHover={false} reverse repeat={4} duration="34s" gap="1rem" className="h-[680px]">
              {col2.map((item, idx) => (
                <ProblemCard key={idx} {...item} />
              ))}
            </Marquee>

            {/* Column 3 (downwards) */}
            <Marquee vertical pauseOnHover={false} repeat={4} duration="30s" gap="1rem" className="h-[680px]">
              {col3.map((item, idx) => (
                <ProblemCard key={idx} {...item} />
              ))}
            </Marquee>

            {/* Column 4 (upwards / reverse) */}
            <Marquee vertical pauseOnHover={false} reverse repeat={4} duration="36s" gap="1rem" className="h-[680px]">
              {col4.map((item, idx) => (
                <ProblemCard key={idx} {...item} />
              ))}
            </Marquee>
          </div>

          {/* Seamless gradient fade overlays around the stage */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-1/4 bg-gradient-to-b from-[#ebebed] to-transparent z-10" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/4 bg-gradient-to-t from-[#ebebed] to-transparent z-10" />
          <div className="pointer-events-none absolute inset-y-0 left-0 w-1/5 bg-gradient-to-r from-[#ebebed] to-transparent z-10" />
          <div className="pointer-events-none absolute inset-y-0 right-0 w-1/5 bg-gradient-to-l from-[#ebebed] to-transparent z-10" />
        </div>

        {/* Quiet Apple Punchline */}
        <div className="mt-10 text-center">
          <p className="text-[14px] sm:text-[15px] text-[#7a7a7a]">
            APEX replaces subjective guesswork with verified mathematical rubrics.
          </p>
        </div>
      </div>
    </section>
  );
}

export default PainPoints;
