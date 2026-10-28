"use client";

import React, { useState } from "react";

interface StepConfig {
  stepNumber: string;
  label: string;
  title: string;
  lines: string[];
  x: number;
  y: number;
  subtitle: string;
  tagline: string;
  description: string;
  highlightBadge: string;
  toolName: string;
  actionUrl: string;
  mockType: "resume" | "jd" | "score" | "gap" | "roadmap" | "sparring";
}

const STEPS: readonly StepConfig[] = [
  {
    stepNumber: "01",
    label: "01",
    title: "Upload CV",
    lines: ["Upload CV"],
    x: 100,
    y: 280,
    subtitle: "AI Structure Extraction",
    tagline: "Instant Entity Extraction & RADIX Mapping",
    description:
      "Drop your existing PDF or Word resume. APEX extracts contact details, experience depth, and auto-maps verified competencies across the 12 RADIX categories in seconds without recruiter buzzword filtering.",
    highlightBadge: "Resume Parser",
    toolName: "Resume Parser",
    actionUrl: "/auth/login?redirect=/resume-parser",
    mockType: "resume",
  },
  {
    stepNumber: "02",
    label: "02",
    title: "Target JD",
    lines: ["Target JD"],
    x: 260,
    y: 245,
    subtitle: "Requirement Deconstruction",
    tagline: "Recruiter Boilerplate Stripping & Level Isolation",
    description:
      "Paste any target job description or link. APEX strips recruiter boilerplate and isolates required competencies, seniority expectations (L4 vs L5), and team working pace.",
    highlightBadge: "JD Analytics",
    toolName: "JD Analytics",
    actionUrl: "/auth/login?redirect=/jd-analytics",
    mockType: "jd",
  },
  {
    stepNumber: "03",
    label: "03",
    title: "Readiness Score",
    lines: ["Readiness", "Score"],
    x: 420,
    y: 210,
    subtitle: "Two-Dimensional Math",
    tagline: "65% Technical Depth + 35% Culture Fit",
    description:
      "Instant qualification breakdown computed from 65% verified technical competency against Big Tech rubrics + 35% team operating style alignment. Zero black-box guessing.",
    highlightBadge: "88/100 Calibrated Score",
    toolName: "Skill Match Engine",
    actionUrl: "/auth/login?redirect=/skill-match",
    mockType: "score",
  },
  {
    stepNumber: "04",
    label: "04",
    title: "Spot the Gap",
    lines: ["Spot the Gap"],
    x: 580,
    y: 175,
    subtitle: "Granular Diagnostics",
    tagline: "Level-Specific Rubric Deficits",
    description:
      "Pinpoint where the bar is missed before applying: System Design Candidate Level 3 vs Required Level 5. Clear, actionable diagnostic diff with zero vague jargon.",
    highlightBadge: "System Design Gap",
    toolName: "Talent Check Bar",
    actionUrl: "/auth/login?redirect=/talent-check",
    mockType: "gap",
  },
  {
    stepNumber: "05",
    label: "05",
    title: "Targeted Roadmap",
    lines: ["Targeted", "Roadmap"],
    x: 740,
    y: 140,
    subtitle: "Curated Study Topics",
    tagline: "Sprint Roadmaps for Exact Missing Levels",
    description:
      "Break out of tutorial paralysis. APEX builds a targeted study roadmap addressing only the exact missing rubric levels: Raft Consensus, Saga Pattern, and Multi-region Replication.",
    highlightBadge: "Curated Roadmaps",
    toolName: "Study Sprint Generator",
    actionUrl: "/auth/login?redirect=/dashboard",
    mockType: "roadmap",
  },
  {
    stepNumber: "06",
    label: "06",
    title: "Interview Sparring",
    lines: ["Interview", "Sparring"],
    x: 900,
    y: 105,
    subtitle: "AI Career Advisor",
    tagline: "Live Mock Sparring Calibrated to FAANG Rubrics",
    description:
      "Spar on live technical architecture and behavioral prompts with the AI advisor calibrated to Google, Meta, or Amazon interview rubrics with real-time diagnostic grading.",
    highlightBadge: "AI Career Advisor",
    toolName: "AI Advisor",
    actionUrl: "/auth/login?redirect=/chat",
    mockType: "sparring",
  },
] as const;

export function DayInTheLife() {
  const [activeStep, setActiveStep] = useState<number>(0);
  const current = STEPS[activeStep];

  return (
    <section
      id="walkthrough"
      className="w-full bg-[#f8fafc] py-12 md:py-16 scroll-mt-12 text-[#1d1d1f] relative overflow-hidden"
    >
      {/* Subtle background tech grid */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.035]"
        style={{
          backgroundImage: `radial-gradient(#1e40af 1px, transparent 1px)`,
          backgroundSize: "28px 28px",
        }}
      />

      <div className="max-w-6xl mx-auto px-6 lg:px-12 relative z-10">
        {/* Apple / Futuristic Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-6">
          <h2 className="text-[32px] sm:text-[40px] font-semibold tracking-tight text-[#0f172a] leading-[1.12]">
            The <span className="text-[#0066cc]">Candidate</span> Journey
          </h2>
          <p className="mt-2 text-[15px] sm:text-[17px] text-[#64748b] font-normal leading-[1.47]">
            From initial resume ingest to verified interview offers.
          </p>
        </div>

        {/* 3D Isometric Ascending Circuit Track & Interactive Card (Bright Card) */}
        <div className="w-full bg-white rounded-[24px] border border-[#e2e8f0] p-4 sm:p-6 shadow-xl shadow-blue-900/5 backdrop-blur-sm">
          <div className="w-full overflow-x-auto pb-2 no-scrollbar">
            <div className="min-w-[960px] lg:min-w-full">
              <svg
                viewBox="0 0 1060 360"
                className="w-full h-auto select-none"
                style={{ overflow: "visible" }}
              >
                <defs>
                  {/* Active Neon Aura Blur */}
                  <filter id="neon-glow-lg" x="-50%" y="-50%" width="200%" height="200%">
                    <feGaussianBlur in="SourceGraphic" stdDeviation="16" />
                  </filter>
                  <filter id="neon-glow-sm" x="-50%" y="-50%" width="200%" height="200%">
                    <feGaussianBlur in="SourceGraphic" stdDeviation="6" />
                  </filter>
                  <filter id="shadow-blur" x="-50%" y="-50%" width="200%" height="200%">
                    <feGaussianBlur in="SourceGraphic" stdDeviation="5" />
                  </filter>

                  {/* Active Pedestal Top Gradient */}
                  <linearGradient id="active-top-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#3b82f6" />
                    <stop offset="100%" stopColor="#1d4ed8" />
                  </linearGradient>

                  {/* Active Pedestal Skirt Gradient */}
                  <linearGradient id="active-skirt-grad" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#1d4ed8" />
                    <stop offset="100%" stopColor="#172554" />
                  </linearGradient>

                  {/* Inactive Pedestal Top Gradient (Bright White / Platinum) */}
                  <linearGradient id="inactive-top-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#ffffff" />
                    <stop offset="100%" stopColor="#f8fafc" />
                  </linearGradient>

                  {/* Inactive Pedestal Skirt Gradient */}
                  <linearGradient id="inactive-skirt-grad" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#e2e8f0" />
                    <stop offset="100%" stopColor="#cbd5e1" />
                  </linearGradient>

                  {/* Circuit Line Glow Gradient */}
                  <linearGradient id="circuit-line-grad" x1="0%" y1="100%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#38bdf8" />
                    <stop offset="70%" stopColor="#2563eb" />
                    <stop offset="100%" stopColor="#1d4ed8" />
                  </linearGradient>

                  {/* Glass shield gradient */}
                  <linearGradient id="glass-shield" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="rgba(255,255,255,0.7)" />
                    <stop offset="100%" stopColor="rgba(255,255,255,0.2)" />
                  </linearGradient>

                  {/* Browser focus ring suppression */}
                  <style>
                    {`g:focus, g:focus-visible, rect:focus, rect:focus-visible { outline: none !important; }`}
                  </style>
                </defs>

                {/* Circuit Track Ground Path */}
                {/* 1. Base Circuit Halo Glow */}
                <path
                  d="M 35 305 L 65 305 L 80 290 L 100 280 L 135 280 L 175 280 L 195 260 L 235 260 L 250 245 L 260 245 L 295 245 L 335 245 L 355 225 L 395 225 L 410 210 L 420 210 L 455 210 L 495 210 L 515 190 L 555 190 L 570 175 L 580 175 L 615 175 L 655 175 L 675 155 L 715 155 L 730 140 L 740 140 L 775 140 L 815 140 L 835 120 L 875 120 L 890 105 L 900 105 C 940 100, 985 85, 1025 50"
                  fill="none"
                  stroke="#38bdf8"
                  strokeWidth="8"
                  strokeOpacity="0.25"
                  filter="url(#neon-glow-sm)"
                />

                {/* 2. Core Electric Circuit Line */}
                <path
                  d="M 35 305 L 65 305 L 80 290 L 100 280 L 135 280 L 175 280 L 195 260 L 235 260 L 250 245 L 260 245 L 295 245 L 335 245 L 355 225 L 395 225 L 410 210 L 420 210 L 455 210 L 495 210 L 515 190 L 555 190 L 570 175 L 580 175 L 615 175 L 655 175 L 675 155 L 715 155 L 730 140 L 740 140 L 775 140 L 815 140 L 835 120 L 875 120 L 890 105 L 900 105 C 940 100, 985 85, 1025 50"
                  fill="none"
                  stroke="url(#circuit-line-grad)"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {/* Animated Moving Circuit Pulse */}
                <path
                  d="M 35 305 L 65 305 L 80 290 L 100 280 L 135 280 L 175 280 L 195 260 L 235 260 L 250 245 L 260 245 L 295 245 L 335 245 L 355 225 L 395 225 L 410 210 L 420 210 L 455 210 L 495 210 L 515 190 L 555 190 L 570 175 L 580 175 L 615 175 L 655 175 L 675 155 L 715 155 L 730 140 L 740 140 L 775 140 L 815 140 L 835 120 L 875 120 L 890 105 L 900 105 C 940 100, 985 85, 1025 50"
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth="2.5"
                  strokeDasharray="16 120"
                  strokeLinecap="round"
                  className="animate-pulse"
                />

                {/* Start Terminal Node Pad */}
                <circle cx="35" cy="305" r="5" fill="#f8fafc" stroke="#2563eb" strokeWidth="2.5" />
                <circle cx="35" cy="305" r="2" fill="#2563eb" />

                {/* End Arrowhead at top right pointing ↗ */}
                <g transform="translate(1025, 50) rotate(-42)">
                  <polygon
                    points="0,-3 14,8 0,19 4,8"
                    fill="url(#active-top-grad)"
                    stroke="#60a5fa"
                    strokeWidth="1"
                    filter="drop-shadow(0 2px 4px rgba(37,99,235,0.4))"
                  />
                </g>

                {/* Render the 6 3D Isometric Pedestals */}
                {STEPS.map((s, idx) => {
                  const isActive = activeStep === idx;
                  const { x, y } = s;

                  // 3D Isometric Podium Geometry
                  // Top surface: Rounded isometric diamond
                  const topFacePath =
                    "M 0 -19 Q 6 -19, 14 -15 L 32 -3 Q 38 0, 32 3 L 14 15 Q 6 19, 0 19 Q -6 19, -14 15 L -32 3 Q -38 0, -32 -3 L -14 -15 Q -6 -19, 0 -19 Z";

                  // 3D Front Skirt (thickness extrusion)
                  const frontSkirtPath =
                    "M -38 0 Q -38 0, -32 3 L -14 15 Q -6 19, 0 19 Q 6 19, 14 15 L 32 3 Q 38 0, 38 0 L 38 12 Q 38 12, 32 15 L 14 27 Q 6 31, 0 31 Q -6 31, -14 27 L -32 15 Q -38 12, -38 12 Z";

                  return (
                    <g
                      key={s.stepNumber}
                      transform={`translate(${x}, ${y})`}
                      className={`cursor-pointer transition-opacity duration-150 outline-none focus:outline-none focus:ring-0 select-none ${
                        isActive ? "opacity-100" : "opacity-85 hover:opacity-100"
                      }`}
                      style={{ pointerEvents: "all", outline: "none" }}
                      onClick={() => setActiveStep(idx)}
                      role="button"
                      tabIndex={0}
                      aria-label={`Step ${s.stepNumber}: ${s.title}`}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setActiveStep(idx);
                        }
                      }}
                    >
                      {/* 1. Ground Shadow or Radiant Glow */}
                      {isActive ? (
                        <>
                          <ellipse
                            cx="0"
                            cy="22"
                            rx="58"
                            ry="24"
                            fill="#2563eb"
                            opacity="0.55"
                            filter="url(#neon-glow-lg)"
                          />
                          <ellipse
                            cx="0"
                            cy="16"
                            rx="46"
                            ry="18"
                            fill="#38bdf8"
                            opacity="0.75"
                            filter="url(#neon-glow-sm)"
                          />
                        </>
                      ) : (
                        <ellipse
                          cx="0"
                          cy="18"
                          rx="44"
                          ry="14"
                          fill="rgba(100,116,139,0.18)"
                          filter="url(#shadow-blur)"
                        />
                      )}

                      {/* 2. 3D Front Skirt */}
                      <path
                        d={frontSkirtPath}
                        fill={isActive ? "url(#active-skirt-grad)" : "url(#inactive-skirt-grad)"}
                        stroke={isActive ? "#1e40af" : "#cbd5e1"}
                        strokeWidth="0.8"
                      />

                      {/* 3. 3D Top Surface */}
                      <path
                        d={topFacePath}
                        fill={isActive ? "url(#active-top-grad)" : "url(#inactive-top-grad)"}
                        stroke={isActive ? "#93c5fd" : "#e2e8f0"}
                        strokeWidth={isActive ? "1.6" : "1.2"}
                        filter={isActive ? "drop-shadow(0 2px 4px rgba(37,99,235,0.3))" : "none"}
                      />

                      {/* 4. Glossy Top Bevel Highlight for Active Step */}
                      {isActive && (
                        <path
                          d="M -26 -2 Q -12 -14, 0 -14 Q 12 -14, 26 -2"
                          fill="none"
                          stroke="rgba(255,255,255,0.6)"
                          strokeWidth="1.2"
                        />
                      )}

                      {/* 5. Icon on top of the Pedestal */}
                      <g transform="translate(0, -3)">
                        {/* Glass Backplate for Active Icon */}
                        {isActive && (
                          <rect
                            x="-14"
                            y="-18"
                            width="28"
                            height="24"
                            rx="6"
                            fill="url(#glass-shield)"
                            stroke="rgba(255,255,255,0.7)"
                            strokeWidth="1"
                            className="backdrop-blur-xs"
                          />
                        )}

                        {/* Distinct Icon Per Step */}
                        {idx === 0 && (
                          /* Step 1: Upload CV / Document Icon */
                          <g
                            transform="translate(-7, -15)"
                            stroke={isActive ? "#ffffff" : "#475569"}
                            strokeWidth="1.8"
                            fill="none"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M2 1h7l4 4v10a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1z" />
                            <polyline points="9 1 9 5 13 5" />
                            <line x1="4" y1="8" x2="8" y2="8" />
                            <line x1="4" y1="11" x2="10" y2="11" />
                          </g>
                        )}

                        {idx === 1 && (
                          /* Step 2: Target JD / Bullseye Icon */
                          <g
                            transform="translate(0, -6)"
                            stroke={isActive ? "#ffffff" : "#475569"}
                            strokeWidth="1.8"
                            fill="none"
                          >
                            <circle cx="0" cy="0" r="8" />
                            <circle cx="0" cy="0" r="4" />
                            <circle
                              cx="0"
                              cy="0"
                              r="1.5"
                              fill={isActive ? "#ffffff" : "#475569"}
                            />
                          </g>
                        )}

                        {idx === 2 && (
                          /* Step 3: Readiness Score / Bar Chart Icon */
                          <g
                            transform="translate(-8, -14)"
                            fill={isActive ? "#ffffff" : "#475569"}
                          >
                            <rect x="1" y="9" width="3.5" height="7" rx="1" />
                            <rect x="6.5" y="5" width="3.5" height="11" rx="1" />
                            <rect x="12" y="1" width="3.5" height="15" rx="1" />
                          </g>
                        )}

                        {idx === 3 && (
                          /* Step 4: Spot the Gap / Magnifying Glass Icon */
                          <g
                            transform="translate(-6, -13)"
                            stroke={isActive ? "#ffffff" : "#475569"}
                            strokeWidth="1.8"
                            fill="none"
                            strokeLinecap="round"
                          >
                            <circle cx="5" cy="5" r="4.5" />
                            <line x1="8.5" y1="8.5" x2="13" y2="13" />
                          </g>
                        )}

                        {idx === 4 && (
                          /* Step 5: Targeted Roadmap / Open Book Icon */
                          <g
                            transform="translate(-8, -13)"
                            stroke={isActive ? "#ffffff" : "#475569"}
                            strokeWidth="1.8"
                            fill="none"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M1 3.5c3-1 6-1 7 1v10c-1-2-4-2-7-1V3.5z" />
                            <path d="M15 3.5c-3-1-6-1-7 1v10c1-2 4-2 7-1V3.5z" />
                          </g>
                        )}

                        {idx === 5 && (
                          /* Step 6: Interview Sparring / Chat Bubble with 3 Dots */
                          <g
                            transform="translate(-8, -13)"
                            stroke={isActive ? "#ffffff" : "#475569"}
                            strokeWidth="1.8"
                            fill="none"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M2 13h10a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v10l2-1z" />
                            <circle
                              cx="5.5"
                              cy="6.5"
                              r="0.8"
                              fill={isActive ? "#ffffff" : "#475569"}
                            />
                            <circle
                              cx="8"
                              cy="6.5"
                              r="0.8"
                              fill={isActive ? "#ffffff" : "#475569"}
                            />
                            <circle
                              cx="10.5"
                              cy="6.5"
                              r="0.8"
                              fill={isActive ? "#ffffff" : "#475569"}
                            />
                          </g>
                        )}
                      </g>

                      {/* 6. Vertical Beacon Pins Connecting Pedestal to Text Label */}
                      <line
                        x1="-14"
                        y1="-2"
                        x2="-14"
                        y2="-42"
                        stroke={isActive ? "#38bdf8" : "#cbd5e1"}
                        strokeWidth={isActive ? "1.4" : "1"}
                        strokeDasharray={isActive ? "none" : "2 2"}
                        opacity={isActive ? 0.9 : 0.6}
                      />
                      <circle
                        cx="-14"
                        cy="-2"
                        r={isActive ? "2.2" : "1.6"}
                        fill={isActive ? "#00e5ff" : "#94a3b8"}
                      />

                      <line
                        x1="14"
                        y1="-2"
                        x2="14"
                        y2="-42"
                        stroke={isActive ? "#38bdf8" : "#cbd5e1"}
                        strokeWidth={isActive ? "1.4" : "1"}
                        strokeDasharray={isActive ? "none" : "2 2"}
                        opacity={isActive ? 0.9 : 0.6}
                      />
                      <circle
                        cx="14"
                        cy="-2"
                        r={isActive ? "2.2" : "1.6"}
                        fill={isActive ? "#00e5ff" : "#94a3b8"}
                      />

                      {/* 7. Step Label (Number & Title) */}
                      <g transform="translate(0, -48)">
                        {/* Step Number */}
                        <text
                          x="0"
                          y="-18"
                          textAnchor="middle"
                          className="font-bold tracking-tight select-none"
                          style={{
                            fontSize: "14px",
                            fill: isActive ? "#0066cc" : "#64748b",
                          }}
                        >
                          {s.label}
                        </text>

                        {/* Step Title (Supports multi-line for long titles) */}
                        {s.lines.length === 1 ? (
                          <text
                            x="0"
                            y="-2"
                            textAnchor="middle"
                            className="font-bold tracking-tight select-none"
                            style={{
                              fontSize: "13px",
                              fill: isActive ? "#0f172a" : "#334155",
                            }}
                          >
                            {s.lines[0]}
                          </text>
                        ) : (
                          <>
                            <text
                              x="0"
                              y="-4"
                              textAnchor="middle"
                              className="font-bold tracking-tight select-none"
                              style={{
                                fontSize: "12px",
                                fill: isActive ? "#0f172a" : "#334155",
                              }}
                            >
                              {s.lines[0]}
                            </text>
                            <text
                              x="0"
                              y="10"
                              textAnchor="middle"
                              className="font-bold tracking-tight select-none"
                              style={{
                                fontSize: "12px",
                                fill: isActive ? "#0f172a" : "#334155",
                              }}
                            >
                              {s.lines[1]}
                            </text>
                          </>
                        )}
                      </g>

                      {/* 8. Top-Layer Full Invisible Hit Box covering entire pedestal, title and number */}
                      <rect
                        x="-55"
                        y="-80"
                        width="110"
                        height="125"
                        fill="#000000"
                        fillOpacity="0"
                        stroke="none"
                        pointerEvents="all"
                        className="cursor-pointer outline-none focus:outline-none"
                        style={{ outline: "none", border: "none" }}
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveStep(idx);
                        }}
                      />
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          {/* Quick Step Tabs ("Filter in Bright") */}
          <div className="flex items-center justify-center gap-1.5 sm:gap-2 pt-3 pb-3 flex-wrap border-t border-[#f1f5f9] mt-1">
            {STEPS.map((s, idx) => {
              const isCurrent = activeStep === idx;
              return (
                <button
                  key={s.stepNumber}
                  type="button"
                  onClick={() => setActiveStep(idx)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[12px] font-medium transition-all cursor-pointer ${isCurrent
                      ? "bg-[#0066cc] text-white shadow-md shadow-blue-500/25 border border-blue-400 scale-[1.02]"
                      : "bg-[#f8fafc] text-[#334155] border border-slate-200 shadow-2xs hover:bg-white hover:border-slate-300 hover:text-[#0f172a]"
                    }`}
                >
                  <span className={`text-[11px] font-bold ${isCurrent ? "text-blue-100" : "text-[#0066cc]"}`}>
                    {s.stepNumber}
                  </span>
                  <span>{s.title}</span>
                </button>
              );
            })}
          </div>

          {/* Active Step Description Banner (Dark Darkest Theme) */}
          <div className="p-4 sm:p-5 rounded-xl bg-[#030712] border border-blue-500/30 shadow-[0_4px_30px_rgba(0,0,0,0.4),0_0_20px_rgba(0,102,204,0.18)] flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all duration-200">
            <div className="flex items-start sm:items-center gap-3.5">
              <span className="w-9 h-9 rounded-xl bg-blue-950 text-[#38bdf8] font-bold text-[14px] flex items-center justify-center shrink-0 border border-blue-500/40 shadow-[0_0_12px_rgba(56,189,248,0.25)]">
                {current.stepNumber}
              </span>
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="text-[15px] font-bold text-white tracking-tight">
                    {current.title}
                  </h4>
                  <span className="text-white/20">·</span>
                  <span className="text-[12px] font-semibold text-[#38bdf8]">
                    {current.subtitle}
                  </span>
                </div>
                <p className="text-[13px] text-[#cbd5e1] mt-0.5 max-w-3xl leading-relaxed">
                  {current.description}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
