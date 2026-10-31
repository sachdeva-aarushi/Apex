"use client";

import React, { useState, useEffect, useMemo } from "react";
import { Skill, CandidateProfile } from "@/types/apex";
import {
  JobMatchEvaluation,
  CrawlAuditReport,
  discoverJobs,
  crawlLiveJobs,
} from "@/lib/job-discovery-api";
import { JobMatchCard } from "./JobMatchCard";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { Button } from "@/components/ui/button";
import {
  Briefcase,
  Search,
  Filter,
  Sparkles,
  Loader2,
  AlertCircle,
  TrendingUp,
  Building2,
  RefreshCw,
  Award,
  Layers,
  Globe,
  CheckCircle2,
  Cpu,
  Clock,
} from "lucide-react";

interface JobDiscoveryAgentProps {
  profile: CandidateProfile | null;
}

export function JobDiscoveryAgent({ profile }: JobDiscoveryAgentProps) {
  const [evaluations, setEvaluations] = useState<JobMatchEvaluation[]>([]);
  const [crawlAudit, setCrawlAudit] = useState<CrawlAuditReport | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isCrawling, setIsCrawling] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasDiscovered, setHasDiscovered] = useState(false);

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCompany, setSelectedCompany] = useState<string>("all");
  const [selectedSourceType, setSelectedSourceType] = useState<"all" | "crawled" | "benchmark">("all");
  const [minScoreFilter, setMinScoreFilter] = useState<number>(0);

  const candidateSkills: Skill[] = useMemo(() => {
    return Array.isArray(profile?.skills) ? profile.skills : [];
  }, [profile]);

  // Initial discovery with live crawler
  const runDiscovery = async () => {
    if (!profile) return;
    setIsLoading(true);
    setError(null);

    try {
      const response = await crawlLiveJobs(candidateSkills);
      setEvaluations(response.evaluations);
      if (response.crawl_audit) {
        setCrawlAudit(response.crawl_audit);
      }
      setHasDiscovered(true);
    } catch (err) {
      console.error("Job discovery agent error:", err);
      // Fallback to discoverJobs
      try {
        const fallbackResults = await discoverJobs(candidateSkills);
        setEvaluations(fallbackResults);
        setHasDiscovered(true);
      } catch (fbErr) {
        setError(
          err instanceof Error ? err.message : "Failed to crawl and match active job listings"
        );
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Explicit re-crawl trigger
  const handleLiveCrawl = async () => {
    if (!profile) return;
    setIsCrawling(true);
    setError(null);

    try {
      const response = await crawlLiveJobs(candidateSkills);
      setEvaluations(response.evaluations);
      if (response.crawl_audit) {
        setCrawlAudit(response.crawl_audit);
      }
      setHasDiscovered(true);
    } catch (err) {
      console.error("Live crawl error:", err);
      setError(err instanceof Error ? err.message : "Live web crawl failed");
    } finally {
      setIsCrawling(false);
    }
  };

  // Auto-run discovery on mount when profile is present
  useEffect(() => {
    if (profile && !hasDiscovered && !isLoading && evaluations.length === 0) {
      runDiscovery();
    }
  }, [profile]);

  // Extract unique companies for dropdown
  const uniqueCompanies = useMemo(() => {
    const set = new Set<string>();
    evaluations.forEach((e) => set.add(e.job.company));
    return Array.from(set).sort();
  }, [evaluations]);

  // Count by source
  const liveCrawledCount = useMemo(() => evaluations.filter((e) => e.is_live_crawled).length, [evaluations]);
  const benchmarkCount = useMemo(() => evaluations.filter((e) => !e.is_live_crawled).length, [evaluations]);

  // Filtered jobs
  const filteredEvaluations = useMemo(() => {
    return evaluations.filter((item) => {
      // Score filter
      if (item.match_score < minScoreFilter) return false;

      // Source type filter
      if (selectedSourceType === "crawled" && !item.is_live_crawled) return false;
      if (selectedSourceType === "benchmark" && item.is_live_crawled) return false;

      // Company filter
      if (selectedCompany !== "all" && item.job.company.toLowerCase() !== selectedCompany.toLowerCase()) {
        return false;
      }

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesTitle = item.job.title.toLowerCase().includes(q);
        const matchesCompany = item.job.company.toLowerCase().includes(q);
        const matchesSkill = item.job.required_skills.some((s) => s.name.toLowerCase().includes(q));
        const matchesSource = (item.source_website || "").toLowerCase().includes(q);
        if (!matchesTitle && !matchesCompany && !matchesSkill && !matchesSource) {
          return false;
        }
      }

      return true;
    });
  }, [evaluations, searchQuery, selectedCompany, selectedSourceType, minScoreFilter]);

  // Summary Metrics
  const stats = useMemo(() => {
    if (evaluations.length === 0) return null;
    const topMatch = evaluations[0]?.match_score || 0;
    const avgMatch = Math.round(
      evaluations.reduce((sum, e) => sum + e.match_score, 0) / evaluations.length
    );
    const highMatchCount = evaluations.filter((e) => e.match_score >= 50).length;
    return { topMatch, avgMatch, highMatchCount };
  }, [evaluations]);

  return (
    <div className="space-y-6">
      {/* Intro & Discovery Action Header */}
      <SpotlightCard className="p-6 rounded-2xl bg-white border border-[#E4E4E7] shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200">
                <Globe className="h-3 w-3" />
                <span>Live Web Crawler Active</span>
              </span>
              <span className="text-xs text-neutral-400 font-medium">
                RemoteOK · Arbeitnow · Jobicy · Verified Portals
              </span>
            </div>
            <h2 className="text-lg font-bold text-[#141414]">
              Job Discovery & Match Improvement Agent
            </h2>
            <p className="text-xs text-neutral-500 max-w-2xl leading-relaxed">
              Crawls live tech job boards and enterprise career portals in real-time. Parses HTML job descriptions using BeautifulSoup4, extracts technical competencies into APEX&apos;s 12 RADIX categories, and ranks matches specifically against your verified skill profile.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Button
              onClick={handleLiveCrawl}
              disabled={isCrawling || isLoading || !profile}
              className="rounded-full bg-[#141414] hover:bg-black text-white text-xs font-semibold px-4 py-2.5 h-auto shadow-xs gap-2 shrink-0 disabled:opacity-50 cursor-pointer"
            >
              {isCrawling || isLoading ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Crawling Live Web...</span>
                </>
              ) : (
                <>
                  <Globe className="h-3.5 w-3.5" />
                  <span>Crawl Live Web for My Skills</span>
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Live Crawler Audit Diagnostic Banner */}
        {crawlAudit && (
          <div className="mt-4 p-3.5 rounded-xl bg-blue-50/70 border border-blue-200/80 text-xs text-blue-950 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
              <span className="font-bold">Live Crawler Report:</span>
              <span className="text-blue-800">
                Parsed {crawlAudit.total_parsed} web openings across {crawlAudit.sources_succeeded.join(", ")}
              </span>
              <span className="text-blue-600 font-mono text-[11px]">
                ({crawlAudit.execution_time_seconds}s)
              </span>
            </div>

            <div className="flex items-center gap-1.5 flex-wrap text-[11px] text-blue-700">
              <Cpu className="h-3 w-3 text-blue-600 shrink-0" />
              <span className="font-semibold">Engine:</span>
              <span>BeautifulSoup4 DOM Parser</span>
              <span className="text-blue-300">·</span>
              <span className="font-semibold">Matched:</span>
              <span className="font-mono">{crawlAudit.matching_jobs_found} positions</span>
            </div>
          </div>
        )}

        {/* Aggregate Stats Strip */}
        {stats && evaluations.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4 pt-4 border-t border-neutral-100">
            <div className="p-3 rounded-xl bg-neutral-50 border border-neutral-100">
              <span className="text-[10px] uppercase font-bold text-neutral-400 tracking-wider">
                Total Matches
              </span>
              <p className="text-xl font-black text-neutral-900 mt-0.5">
                {evaluations.length} Active
              </p>
              <p className="text-[10px] text-neutral-400 mt-0.5">
                {liveCrawledCount} live crawled · {benchmarkCount} catalog
              </p>
            </div>

            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-100">
              <span className="text-[10px] uppercase font-bold text-emerald-700 tracking-wider">
                Highest Match
              </span>
              <p className="text-xl font-black text-emerald-800 mt-0.5">
                {Math.round(stats.topMatch)}%
              </p>
              <p className="text-[10px] text-emerald-600 mt-0.5">Top compatible role</p>
            </div>

            <div className="p-3 rounded-xl bg-indigo-50 border border-indigo-100">
              <span className="text-[10px] uppercase font-bold text-indigo-700 tracking-wider">
                Average Match
              </span>
              <p className="text-xl font-black text-indigo-900 mt-0.5">
                {stats.avgMatch}%
              </p>
              <p className="text-[10px] text-indigo-600 mt-0.5">Across all opportunities</p>
            </div>

            <div className="p-3 rounded-xl bg-neutral-50 border border-neutral-200">
              <span className="text-[10px] uppercase font-bold text-neutral-500 tracking-wider">
                Target Positions
              </span>
              <p className="text-xl font-black text-neutral-900 mt-0.5">
                {stats.highMatchCount} Roles
              </p>
              <p className="text-[10px] text-neutral-500 mt-0.5">&ge; 50% match score</p>
            </div>
          </div>
        )}
      </SpotlightCard>

      {/* Filter and Search Bar */}
      {evaluations.length > 0 && (
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 p-3 bg-white rounded-xl border border-neutral-200/90 shadow-2xs">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-neutral-400" />
            <input
              type="text"
              placeholder="Search by role title, company, skill (e.g. Python, Docker, Go)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs text-neutral-800 placeholder:text-neutral-400 bg-neutral-50 rounded-lg border border-neutral-200 focus:outline-hidden focus:bg-white focus:border-neutral-900 transition-colors"
            />
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Source Type Filter (All / Live Crawled / Benchmarks) */}
            <div className="flex items-center gap-1 bg-neutral-50 p-0.5 rounded-lg border border-neutral-200 text-xs">
              <button
                type="button"
                onClick={() => setSelectedSourceType("all")}
                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors ${
                  selectedSourceType === "all"
                    ? "bg-white text-[#141414] shadow-2xs font-bold"
                    : "text-neutral-500 hover:text-neutral-800"
                }`}
              >
                All ({evaluations.length})
              </button>
              <button
                type="button"
                onClick={() => setSelectedSourceType("crawled")}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors ${
                  selectedSourceType === "crawled"
                    ? "bg-white text-blue-700 shadow-2xs font-bold"
                    : "text-neutral-500 hover:text-neutral-800"
                }`}
              >
                <Globe className="h-3 w-3" />
                <span>Live Crawled ({liveCrawledCount})</span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedSourceType("benchmark")}
                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors ${
                  selectedSourceType === "benchmark"
                    ? "bg-white text-[#141414] shadow-2xs font-bold"
                    : "text-neutral-500 hover:text-neutral-800"
                }`}
              >
                Catalog ({benchmarkCount})
              </button>
            </div>

            {/* Company Filter Dropdown */}
            <div className="flex items-center gap-1.5 bg-neutral-50 px-2.5 py-1.5 rounded-lg border border-neutral-200 text-xs">
              <Building2 className="h-3.5 w-3.5 text-neutral-400 shrink-0" />
              <select
                value={selectedCompany}
                onChange={(e) => setSelectedCompany(e.target.value)}
                className="bg-transparent font-medium text-neutral-700 focus:outline-hidden text-xs cursor-pointer max-w-[140px] truncate"
              >
                <option value="all">All Employers ({uniqueCompanies.length})</option>
                {uniqueCompanies.map((comp) => (
                  <option key={comp} value={comp}>
                    {comp}
                  </option>
                ))}
              </select>
            </div>

            {/* Min Score Threshold */}
            <div className="flex items-center gap-1 bg-neutral-50 p-0.5 rounded-lg border border-neutral-200 text-xs">
              {[
                { label: "All", value: 0 },
                { label: "40%+", value: 40 },
                { label: "60%+", value: 60 },
              ].map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setMinScoreFilter(opt.value)}
                  className={`px-2 py-1 rounded-md text-[11px] font-semibold transition-colors ${
                    minScoreFilter === opt.value
                      ? "bg-white text-[#141414] shadow-2xs font-bold"
                      : "text-neutral-500 hover:text-neutral-800"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center gap-2">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Loading Skeleton */}
      {(isLoading || isCrawling) && (
        <div className="p-12 text-center bg-white rounded-2xl border border-neutral-200 space-y-3">
          <Loader2 className="h-8 w-8 animate-spin text-[#141414] mx-auto" />
          <h3 className="text-sm font-bold text-neutral-800">
            Crawling Live Web for Matching Openings...
          </h3>
          <p className="text-xs text-neutral-400 max-w-sm mx-auto">
            Parsing active HTML postings across RemoteOK, Arbeitnow, and Jobicy using BeautifulSoup4. Extracting RADIX technical competencies matching your verified skill profile.
          </p>
        </div>
      )}

      {/* Job Cards Grid */}
      {!isLoading && !isCrawling && filteredEvaluations.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs text-neutral-500 font-medium px-1">
            <span>
              Showing {filteredEvaluations.length} of {evaluations.length} active opportunities
            </span>
            <span>Ranked by profile compatibility score</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredEvaluations.map((evalItem, index) => (
              <JobMatchCard
                key={evalItem.job.id}
                evaluation={evalItem}
                rank={index + 1}
                candidateSkills={candidateSkills}
              />
            ))}
          </div>
        </div>
      )}

      {/* Empty State after search filter */}
      {!isLoading && !isCrawling && evaluations.length > 0 && filteredEvaluations.length === 0 && (
        <div className="p-12 text-center bg-white rounded-2xl border border-neutral-200 space-y-3">
          <Briefcase className="h-8 w-8 text-neutral-300 mx-auto" />
          <h3 className="text-sm font-bold text-neutral-800">No jobs match your filter</h3>
          <p className="text-xs text-neutral-400">
            Try adjusting your search terms or lowering the minimum match score.
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setSearchQuery("");
              setSelectedCompany("all");
              setSelectedSourceType("all");
              setMinScoreFilter(0);
            }}
            className="rounded-xl text-xs font-semibold"
          >
            Reset Filters
          </Button>
        </div>
      )}
    </div>
  );
}
