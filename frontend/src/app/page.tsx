"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useAuth } from "@/hooks/useAuth";
import { Globe } from "@/components/ui/globe";
import Threads from "@/components/ui/Threads";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { PainPoints } from "@/components/landing/PainPoints";
import { RadixTaxonomy } from "@/components/landing/RadixTaxonomy";
import { BeforeAfter } from "@/components/landing/BeforeAfter";
import { Personas } from "@/components/landing/Personas";
import { DayInTheLife } from "@/components/landing/DayInTheLife";
import { FAQ } from "@/components/landing/FAQ";
import { FinalCTA } from "@/components/landing/FinalCTA";
import { InteractiveFolderGallery, GalleryCardItem } from "@/components/ui/interactive-folder-gallery";
import {
  ArrowRight,
  FileSearch,
  FileText,
  UserCheck,
  Zap,
  ChevronRight,
  Menu,
  X,
  Target,
  Bot,
  Search,
} from "lucide-react";

interface BenchmarkCompany {
  name: string;
  domain: string;
}

const BENCHMARK_COMPANIES: readonly BenchmarkCompany[] = [
  { name: "Google", domain: "google.com" },
  { name: "Apple", domain: "apple.com" },
  { name: "Microsoft", domain: "microsoft.com" },
  { name: "Amazon", domain: "amazon.com" },
  { name: "NVIDIA", domain: "nvidia.com" },
  { name: "OpenAI", domain: "openai.com" },
  { name: "DeepMind", domain: "deepmind.google" },
  { name: "Netflix", domain: "netflix.com" },
  { name: "Atlassian", domain: "atlassian.com" },
  { name: "Snowflake", domain: "snowflake.com" },
  { name: "Palantir Technologies", domain: "palantir.com" },
  { name: "Adobe", domain: "adobe.com" },
  { name: "Cisco Systems", domain: "cisco.com" },
  { name: "ServiceNow", domain: "servicenow.com" },
  { name: "Uber Technologies", domain: "uber.com" },
  { name: "JPMorgan Chase", domain: "jpmorganchase.com" },
  { name: "Morgan Stanley", domain: "morganstanley.com" },
  { name: "Barclays", domain: "barclays.com" },
  { name: "Citigroup", domain: "citi.com" },
  { name: "Wells Fargo", domain: "wellsfargo.com" },
  { name: "BNY Mellon", domain: "bnymellon.com" },
  { name: "Fidelity Investments", domain: "fidelity.com" },
  { name: "PayPal", domain: "paypal.com" },
  { name: "SpaceX", domain: "spacex.com" },
  { name: "Walmart", domain: "walmart.com" },
  { name: "Oracle", domain: "oracle.com" },
  { name: "Oracle Financial", domain: "oracle.com" },
  { name: "SAP Labs", domain: "sap.com" },
  { name: "IBM", domain: "ibm.com" },
  { name: "Dell Technologies", domain: "dell.com" },
  { name: "HP", domain: "hp.com" },
  { name: "Airbus", domain: "airbus.com" },
  { name: "Volvo Group", domain: "volvogroup.com" },
  { name: "Robert Bosch", domain: "bosch.com" },
  { name: "Philips", domain: "philips.com" },
  { name: "Schneider Electric", domain: "se.com" },
  { name: "Capgemini", domain: "capgemini.com" },
  { name: "Accenture", domain: "accenture.com" },
  { name: "Tata Consultancy Services", domain: "tcs.com" },
  { name: "Infosys", domain: "infosys.com" },
  { name: "Wipro", domain: "wipro.com" },
  { name: "Cognizant", domain: "cognizant.com" },
  { name: "HCLTech", domain: "hcltech.com" },
  { name: "Tech Mahindra", domain: "techmahindra.com" },
  { name: "L&T Infotech", domain: "ltimindtree.com" },
  { name: "DXC Technology", domain: "dxc.com" },
  { name: "NTT DATA", domain: "nttdata.com" },
  { name: "Virtusa", domain: "virtusa.com" },
  { name: "Commonwealth Bank", domain: "commbank.com.au" },
  { name: "MUFG Bank", domain: "mufg.jp" },
  { name: "CME Group", domain: "cmegroup.com" },
  { name: "Akamai Technologies", domain: "akamai.com" },
  { name: "Nutanix", domain: "nutanix.com" },
  { name: "Cloudera", domain: "cloudera.com" },
  { name: "Guidewire Software", domain: "guidewire.com" },
  { name: "Amadeus IT Group", domain: "amadeus.com" },
  { name: "Autodesk", domain: "autodesk.com" },
  { name: "Electronic Arts", domain: "ea.com" },
  { name: "Warner Bros. Discovery", domain: "wbd.com" },
  { name: "Freshworks", domain: "freshworks.com" },
  { name: "Darwinbox", domain: "darwinbox.com" },
  { name: "DevRev", domain: "devrev.ai" },
  { name: "Increff", domain: "increff.com" },
  { name: "MoveInSync", domain: "moveinsync.com" },
  { name: "Motorq", domain: "motorq.com" },
  { name: "HyperVerge", domain: "hyperverge.co" },
  { name: "Fractal Analytics", domain: "fractal.ai" },
  { name: "Tredence", domain: "tredence.com" },
  { name: "ZS Associates", domain: "zs.com" },
  { name: "Bain Capability Network", domain: "bain.com" },
  { name: "Flipkart", domain: "flipkart.com" },
  { name: "Swiggy", domain: "swiggy.com" },
  { name: "Blinkit", domain: "blinkit.com" },
  { name: "Zepto", domain: "zeptonow.com" },
  { name: "BigBasket", domain: "bigbasket.com" },
  { name: "Myntra", domain: "myntra.com" },
  { name: "Cleartrip", domain: "cleartrip.com" },
  { name: "Paytm Money", domain: "paytm.com" },
  { name: "BharatPe", domain: "bharatpe.com" },
  { name: "MobiKwik", domain: "mobikwik.com" },
  { name: "Zerodha", domain: "zerodha.com" },
  { name: "Groww", domain: "groww.in" },
  { name: "INDmoney", domain: "indmoney.com" },
  { name: "Juspay", domain: "juspay.in" },
  { name: "Epifi", domain: "fi.money" },
  { name: "Leap Finance", domain: "leapfinance.com" },
  { name: "Rupeek", domain: "rupeek.com" },
  { name: "Bajaj Finserv Health", domain: "bajajfinserv.in" },
  { name: "Acko General Insurance", domain: "acko.com" },
  { name: "Even Healthcare", domain: "even.in" },
  { name: "PhysicsWallah", domain: "pw.live" },
  { name: "Udemy", domain: "udemy.com" },
  { name: "upGrad", domain: "upgrad.com" },
  { name: "Simplilearn", domain: "simplilearn.com" },
  { name: "Byju’s", domain: "byjus.com" },
  { name: "Shadowfax", domain: "shadowfax.in" },
  { name: "Ecom Express", domain: "ecomexpress.in" },
  { name: "Llama Logisol", domain: "llamalogisol.com" },
  { name: "Dunzo", domain: "dunzo.com" },
  { name: "Samsung PRISM", domain: "samsung.com" },
  { name: "Optum", domain: "optum.com" },
  { name: "Genpact", domain: "genpact.com" },
  { name: "Concentrix", domain: "concentrix.com" },
  { name: "Xperi", domain: "xperi.com" },
  { name: "Consilio", domain: "consilio.com" },
  { name: "BT Group", domain: "bt.com" },
  { name: "Skyhigh Security", domain: "skyhighsecurity.com" },
  { name: "MintAir", domain: "mintair.io" },
  { name: "Nurix Therapeutics", domain: "nurixtx.com" },
  { name: "FLAM Gaming", domain: "flamapp.com" },
  { name: "3i Infotech", domain: "3i-infotech.com" },
  { name: "Kyndryl", domain: "kyndryl.com" },
  { name: "Kalvi Education", domain: "kalvi.education" },
  { name: "Proactively", domain: "proactively.com" },
  { name: "Hexagon", domain: "hexagon.com" },
  { name: "NielsenIQ", domain: "nielseniq.com" },
] as const;

function CompanyLogo({ name, domain }: { name: string; domain: string }) {
  const [error, setError] = useState(false);

  return (
    <span className="w-5 h-5 rounded-md bg-white border border-black/[0.07] flex items-center justify-center overflow-hidden shrink-0 shadow-2xs group-hover:border-[#0066cc]/40 transition-colors">
      {!error ? (
        <img
          src={`https://www.google.com/s2/favicons?domain=${domain}&sz=64`}
          alt={`${name} logo`}
          className="w-3.5 h-3.5 object-contain"
          onError={() => setError(true)}
          loading="lazy"
        />
      ) : (
        <span className="text-[9px] font-bold text-[#1d1d1f] leading-none uppercase">
          {name.charAt(0)}
        </span>
      )}
    </span>
  );
}

const GLOBAL_NAV_LINKS = [
  { href: "#features", label: "Tools" },
  { href: "#methodology", label: "12 RADIX" },
  { href: "#comparison", label: "Why APEX" },
  { href: "#how-it-works", label: "How It Works" },
  { href: "#personas", label: "Audience" },
  { href: "#faq", label: "FAQ" },
] as const;

const PLATFORM_TOOL_CARDS: readonly GalleryCardItem[] = [
  {
    id: "jd-analytics",
    title: "JD Analytics",
    description:
      "Deconstructs messy job postings into explicit technical competencies, implicit seniority bars, and team working style expectations.",
    link: "/auth/login?redirect=/jd-analytics",
    linkText: "Deconstruct Job Description",
    icon: FileSearch,
  },
  {
    id: "resume-parser",
    title: "Resume Parser",
    description:
      "Extracts candidate experience depth, contact details, and automatically categorizes skill proficiencies into the 12 RADIX ontology.",
    link: "/auth/login?redirect=/resume-parser",
    linkText: "Parse Resume Structure",
    icon: FileText,
  },
  {
    id: "skill-match",
    title: "Skill Match & Benchmarks",
    description:
      "Benchmarks capabilities against Big Tech engineering rubrics with semantic gap analysis and targeted study roadmaps.",
    link: "/auth/login?redirect=/skill-match",
    linkText: "Benchmark Engineering Skills",
    icon: Zap,
  },
  {
    id: "talent-check",
    title: "Talent Check",
    description:
      "Validates work history continuity, computes role confidence scores, and verifies credentials against current hiring standards.",
    link: "/auth/login?redirect=/talent-check",
    linkText: "Verify Career Confidence",
    icon: UserCheck,
  },
  {
    id: "chat",
    title: "AI Career Advisor",
    description:
      "Technical interview sparring, behavioral mock questions, and personalized roadmaps to accelerate gap closure before application.",
    link: "/auth/login?redirect=/chat",
    linkText: "Spar with Career Advisor",
    icon: Bot,
  },
  {
    id: "company-ranker",
    title: "Best Fit Company Ranker",
    description:
      "Ranks prospective employers by computing alignment with both verified technical capabilities and personal work environment preferences.",
    link: "/auth/login?redirect=/skill-match",
    linkText: "Explore Ranked Companies",
    icon: Target,
  },
] as const;

export default function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, isAuthenticated, signOut } = useAuth();

  return (
    <div className="min-h-screen bg-white text-[#1d1d1f] font-apple selection:bg-[#0066cc] selection:text-white">
      
      {/* ================= 1. GLOBAL NAV (44px, TRUE BLACK) ================= */}
      <nav className="sticky top-0 z-50 w-full bg-[#000000] text-white h-[44px] flex items-center border-b border-white/10">
        <div className="w-full max-w-6xl mx-auto px-6 flex items-center justify-between text-[12px] tracking-[-0.12px]">
          
          {/* Apple-style APEX wordmark with official logo */}
          <Link href="/" className="font-semibold text-white tracking-tight flex items-center gap-2 hover:text-[#cccccc] transition-colors group">
            <span className="w-5 h-5 rounded-full bg-white flex items-center justify-center overflow-hidden shrink-0 shadow-2xs">
              <Image
                src="/images/apex-logo.png"
                alt="APEX Logo"
                width={20}
                height={20}
                className="w-full h-full object-contain p-0.5"
              />
            </span>
            <span className="tracking-tight font-semibold text-[13px]">APEX</span>
          </Link>

          {/* Center Links (Desktop) */}
          <div className="hidden md:flex items-center gap-8 text-[#cccccc]">
            {GLOBAL_NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="hover:text-white transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Right Actions */}
          <div className="hidden md:flex items-center gap-3">
            {isAuthenticated ? (
              <div className="flex items-center gap-2.5">
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-white/[0.08] hover:bg-white/[0.14] border border-white/10 text-white text-[12px] transition-all group"
                  title={user?.email || "Candidate"}
                >
                  <span className="w-5 h-5 rounded-full bg-[#0066cc] text-white flex items-center justify-center text-[10px] font-bold shadow-xs">
                    {user?.name ? user.name[0].toUpperCase() : "A"}
                  </span>
                  <span className="font-medium text-white group-hover:text-[#38bdf8] transition-colors max-w-[120px] truncate">
                    {user?.name || "Candidate"}
                  </span>
                </Link>
                <Link
                  href="/dashboard"
                  className="inline-flex items-center justify-center px-3 py-1 rounded-full bg-[#0066cc] text-white text-[12px] font-normal hover:bg-[#0077ed] active:scale-95 transition-all shadow-xs"
                >
                  Dashboard →
                </Link>
                <button
                  type="button"
                  onClick={() => signOut()}
                  className="text-[11px] text-[#86868b] hover:text-white transition-colors cursor-pointer ml-1"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-4 text-[#cccccc]">
                <Link
                  href="/auth/login"
                  className="hover:text-white transition-colors text-[12px]"
                >
                  Sign In
                </Link>
                <Link
                  href="/auth/login?redirect=/dashboard"
                  className="inline-flex items-center justify-center px-3.5 py-1 rounded-full bg-[#0066cc] text-white text-[12px] font-normal hover:bg-[#0077ed] active:scale-95 transition-all shadow-xs"
                >
                  Launch APEX
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden text-white p-1"
            aria-label="Toggle navigation"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile Dropdown */}
        {mobileMenuOpen && (
          <div className="md:hidden absolute top-[44px] left-0 w-full bg-[#000000] border-b border-white/10 p-6 space-y-4">
            {GLOBAL_NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="block text-[15px] text-[#cccccc] hover:text-white"
              >
                {link.label}
              </Link>
            ))}
            <div className="pt-4 border-t border-white/10 flex items-center justify-between">
              {isAuthenticated ? (
                <>
                  <div className="flex items-center gap-2.5">
                    <span className="w-7 h-7 rounded-full bg-[#0066cc] text-white flex items-center justify-center text-xs font-bold shadow-xs">
                      {user?.name ? user.name[0].toUpperCase() : "A"}
                    </span>
                    <div>
                      <p className="text-[13px] text-white font-medium leading-none">{user?.name || "Candidate"}</p>
                      <p className="text-[10px] text-[#86868b] mt-0.5">{user?.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Link
                      href="/dashboard"
                      onClick={() => setMobileMenuOpen(false)}
                      className="px-3.5 py-1.5 rounded-full bg-[#0066cc] text-white text-[12px] font-medium"
                    >
                      Dashboard
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        signOut();
                      }}
                      className="text-[12px] text-[#86868b] hover:text-white px-2 py-1"
                    >
                      Sign Out
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <Link
                    href="/auth/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="text-[14px] text-white font-medium"
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/auth/login?redirect=/dashboard"
                    onClick={() => setMobileMenuOpen(false)}
                    className="px-4 py-1.5 rounded-full bg-[#0066cc] text-white text-[13px]"
                  >
                    Launch APEX
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </nav>

      {/* ================= 3. HERO TILE + BENCHMARK STRIP (FULL VIEWPORT) ================= */}
      <section className="relative w-full min-h-[calc(100vh-44px)] bg-white text-[#1d1d1f] flex flex-col justify-between overflow-hidden">
        
        {/* Animated Background Threads Layer (Behind globe and content - Black/Grey on Bright) */}
        <div className="absolute inset-0 w-full h-full pointer-events-none z-0 overflow-hidden opacity-75">
          <Threads
            color="#4a4d54ff"
            lineCount={90}
            thickness={0.6}
            softness={1.3}
            amplitude={1.7}
            distance={0.4}
            waves={1.05}
            speed={0.6}
            split={0.04}
            fray={0.5}
            angle={25}
            taper={0.85}
            brightness={1.2}
            parting={0}
            enableMouseInteraction={true}
            fade={0}
            opacity={0.85}
          />
        </div>

        {/* 2-Column Hero: Left Globe, Right Stacked Typography */}
        <div className="relative z-10 w-full max-w-7xl mx-auto px-6 py-10 lg:py-16 flex-1 flex items-center">
          <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-8 items-center">
            
            {/* Left Column: Interactive 3D Dotted Globe (Shifted left) */}
            <div className="lg:col-span-6 flex items-center justify-center">
              <div className="relative w-full max-w-[440px] sm:max-w-[480px] lg:max-w-[500px] overflow-visible flex items-center justify-center py-4 -translate-x-4 sm:-translate-x-6 lg:-translate-x-10 xl:-translate-x-14">
                <Globe />
              </div>
            </div>

            {/* Right Column: Hero Typography with borderless merging backdrop box */}
            <div className="relative lg:col-span-6 flex flex-col items-center lg:items-start text-center lg:text-left lg:pl-4 xl:pl-8">
              
              {/* Borderless feather-merged backing box (no border, softly merging into canvas) */}
              <div 
                className="absolute -inset-6 sm:-inset-8 lg:-inset-10 rounded-[40px] bg-white/85 backdrop-blur-md pointer-events-none -z-10 [mask-image:radial-gradient(ellipse_at_center,black_50%,transparent_95%)]"
                aria-hidden="true"
              />

              {/* Display Heading: APEX */}
              <h1 className="text-[52px] sm:text-[68px] md:text-[76px] lg:text-[84px] font-bold tracking-tight text-[#1d1d1f] leading-none">
                APEX
              </h1>

              {/* Sub-Brand Title: Adaptive Profile & Experience eXaminer */}
              <p className="mt-3 text-[20px] sm:text-[24px] md:text-[28px] font-normal text-[#1d1d1f] tracking-tight leading-snug">
                Adaptive Profile & Experience eXaminer
              </p>

              {/* Headline: Know Your Readiness Before Applying */}
              <h2 className="mt-6 text-[22px] sm:text-[26px] md:text-[30px] font-bold text-[#1d1d1f] tracking-tight leading-tight">
                Know Your Readiness Before Applying
              </h2>

              {/* Tagline */}
              <p className="mt-3 text-[15px] sm:text-[17px] text-[#555555] max-w-xl font-normal leading-relaxed">
                Autonomous career intelligence calibrated against Big Tech hiring rubrics.
              </p>

              {/* Two CTA Buttons */}
              <div className="mt-8 flex flex-col sm:flex-row items-center gap-4">
                {/* Primary Action Blue Pill CTA */}
                <Link
                  href="/auth/login?redirect=/dashboard"
                  className="inline-flex items-center justify-center px-7 py-3 rounded-full bg-[#0066cc] text-white text-[15px] sm:text-[16px] font-normal hover:bg-[#0077ed] active:scale-95 transition-all shadow-xs"
                >
                  <span>Launch APEX Free</span>
                  <ArrowRight className="w-4 h-4 ml-1.5" />
                </Link>

                {/* Secondary Ghost Pill CTA */}
                <Link
                  href="#how-it-works"
                  className="inline-flex items-center justify-center px-7 py-3 rounded-full border border-slate-300 bg-white text-[#1d1d1f] text-[15px] sm:text-[16px] font-normal hover:bg-slate-50 active:scale-95 transition-all shadow-2xs"
                >
                  See How It Works
                </Link>
              </div>

              {/* Two-dimensional math subtext */}
              <div className="mt-5 text-[12px] sm:text-[13px] text-[#7a7a7a]">
                Two-dimensional math: 65% Technical Depth + 35% Team Culture Fit.
              </div>

            </div>

          </div>
        </div>

        {/* Animated Moving Benchmark Ticker (Anchored at Bottom of Viewport) */}
        <div className="relative z-10 w-full border-t border-black/[0.07] bg-[#f5f5f7] py-3.5 sm:py-4 overflow-hidden">
          {/* Marquee ticker with smooth fade mask on edges */}
          <div className="relative w-full overflow-hidden mask-marquee">
            <div className="animate-marquee flex items-center gap-7 sm:gap-10 whitespace-nowrap text-[13px] sm:text-[14px] font-semibold text-[#1d1d1f]">
              {[...BENCHMARK_COMPANIES, ...BENCHMARK_COMPANIES].map((company, cIdx) => (
                <span
                  key={cIdx}
                  className="inline-flex items-center gap-2.5 hover:text-[#0066cc] transition-colors cursor-default select-none group"
                >
                  <CompanyLogo name={company.name} domain={company.domain} />
                  <span>{company.name}</span>
                </span>
              ))}
            </div>
          </div>
        </div>

      </section>

      {/* ================= 5. DARK PRODUCT TILE 1: 12 RADIX (NEAR-BLACK TILE 1) ================= */}
      <RadixTaxonomy />

      {/* ================= 6. LIGHT PARCHMENT TILE: THE PROBLEM ================= */}
      <PainPoints />

      {/* ================= 7. WHITE UTILITY TILE: PLATFORM TOOLS (STORE-CARD GRID) ================= */}
      <section id="features" className="w-full bg-white pt-12 pb-16 md:pt-16 md:pb-20 scroll-mt-12 text-[#1d1d1f] relative overflow-hidden">
        {/* Subtle Engineering Grid Background */}
        <div 
          className="absolute inset-0 pointer-events-none z-0"
          style={{
            backgroundImage: `
              linear-gradient(to right, rgba(0, 0, 0, 0.05) 1px, transparent 1px),
              linear-gradient(to bottom, rgba(0, 0, 0, 0.05) 1px, transparent 1px)
            `,
            backgroundSize: "40px 40px",
            maskImage: "radial-gradient(ellipse at center, black 40%, transparent 85%)",
            WebkitMaskImage: "radial-gradient(ellipse at center, black 40%, transparent 85%)",
          }}
        />

        <div className="max-w-6xl mx-auto px-6 lg:px-12 relative z-10">
          
          {/* Header */}
          <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
            <span className="text-[12px] font-semibold text-[#7a7a7a] uppercase tracking-wider block mb-2">
              The Architecture
            </span>
            <h2 className="text-[34px] sm:text-[40px] font-semibold tracking-tight text-[#1d1d1f] leading-[1.10]">
              Platform Tools
            </h2>
            <p className="mt-3 text-[17px] sm:text-[19px] text-[#7a7a7a] font-normal leading-[1.47]">
              Every tool engineered to replace guesswork with concrete, verifiable career data.
            </p>
          </div>

          {/* 6 Interactive Folder Gallery Cards */}
          <InteractiveFolderGallery
            cards={[...PLATFORM_TOOL_CARDS]}
            dragHintText="Click to close folder"
          />
        </div>
      </section>

      {/* ================= 8. DARK PRODUCT TILE 2: HOW IT WORKS ================= */}
      <HowItWorks />

      {/* ================= 9. LIGHT PARCHMENT TILE: WHY APEX ================= */}
      <BeforeAfter />

      {/* ================= 10. PURE WHITE TILE: PERSONAS ================= */}
      <Personas />

      {/* ================= 11. PARCHMENT TILE: SCENARIOS ================= */}
      <DayInTheLife />

      {/* ================= 12. PURE WHITE TILE: FAQ ================= */}
      <FAQ />

      {/* ================= 13. STRING TIE ENVELOPE FOOTER ================= */}
      <FinalCTA />

      {/* ================= 14. MINIMAL LEGAL STRIP ================= */}
      <footer className="w-full bg-[#0b0f19] border-t border-white/10 py-8 text-[#94a3b8] text-[12px]">
        <div className="max-w-6xl mx-auto px-6 lg:px-12 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>
            Copyright &copy; {new Date().getFullYear()} APEX Intelligence Platform. All rights reserved. Built for technical professionals.
          </p>
          <div className="flex items-center gap-4 text-[#94a3b8]">
            <span className="hover:text-white cursor-pointer">Privacy Policy</span>
            <span>·</span>
            <span className="hover:text-white cursor-pointer">Terms of Use</span>
            <span>·</span>
            <span className="hover:text-white cursor-pointer">Evaluation Standards</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
