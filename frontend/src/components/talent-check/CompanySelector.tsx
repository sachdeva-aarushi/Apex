"use client";

import React from "react";
import { CompanyOption } from "@/types/apex";
import { Building2, Sparkles, Check, ChevronDown } from "lucide-react";
import { CompanyLogo } from "./CompanyLogo";

export const COMPANY_BENCHMARK_META: Record<
  string,
  {
    tier: string;
    focus: string;
    badgeBg: string;
    tag: string;
    initials: string;
  }
> = {
  google: {
    tier: "L5 Senior SWE Bar",
    focus: "Distributed Systems, High Concurrency & Algorithmic Depth",
    badgeBg: "bg-rose-50 text-rose-700 border-rose-200/80",
    tag: "Google L5",
    initials: "G",
  },
  microsoft: {
    tier: "Senior SDE Bar",
    focus: "Azure Architecture, Distributed Microservices & Pragmatism",
    badgeBg: "bg-blue-50 text-blue-700 border-blue-200/80",
    tag: "Microsoft L63",
    initials: "MS",
  },
  meta: {
    tier: "E5 Systems & Infra Bar",
    focus: "Massively Scalable Systems, GraphQL & Product Velocity",
    badgeBg: "bg-indigo-50 text-indigo-700 border-indigo-200/80",
    tag: "Meta E5",
    initials: "M",
  },
  amazon: {
    tier: "SDE-III Architecture Bar",
    focus: "AWS Scalability, DynamoDB & Leadership Principles",
    badgeBg: "bg-amber-50 text-amber-800 border-amber-200/80",
    tag: "Amazon L6",
    initials: "A",
  },
  oracle: {
    tier: "OCI Principal / Senior Bar",
    focus: "Cloud Infrastructure, Kernel Internals & High-Throughput DBs",
    badgeBg: "bg-red-50 text-red-700 border-red-200/80",
    tag: "Oracle IC4",
    initials: "O",
  },
};

interface CompanySelectorProps {
  companies: CompanyOption[];
  selectedCompanyId: string;
  onSelect: (companyId: string) => void;
  isLoading?: boolean;
}

export function CompanySelector({
  companies,
  selectedCompanyId,
  onSelect,
  isLoading,
}: CompanySelectorProps) {
  const activeMeta = COMPANY_BENCHMARK_META[selectedCompanyId] || {
    tier: "Enterprise Engineering Bar",
    focus: "Production Systems, Scalability & Architecture",
    badgeBg: "bg-neutral-100 text-neutral-800 border-neutral-200",
    tag: "Enterprise",
    initials: "E",
  };

  return (
    <div className="space-y-3.5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <label className="text-[11px] font-bold uppercase tracking-wider text-neutral-500 flex items-center gap-1.5">
          <Building2 className="h-3.5 w-3.5 text-[#141414]" />
          <span>Select Target Organization Benchmark</span>
        </label>

        {/* Selected Tier Badge */}
        <span
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${activeMeta.badgeBg} shadow-2xs transition-all`}
        >
          <Sparkles className="h-3 w-3" />
          <span>{activeMeta.tier}</span>
        </span>
      </div>

      {/* Quick Select Company Chips */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
        {companies.slice(0, 5).map((c) => {
          const compId = c.id || c.company_id;
          const compName = c.name || c.company_name || compId;
          const isSelected = compId === selectedCompanyId;
          const meta = compId ? COMPANY_BENCHMARK_META[compId] : undefined;

          return (
            <button
              key={compId}
              type="button"
              disabled={isLoading}
              onClick={() => onSelect(compId)}
              className={`group relative flex items-center gap-2.5 p-2.5 rounded-xl border text-left transition-all duration-200 cursor-pointer ${
                isSelected
                  ? "bg-[#141414] text-white border-[#141414] shadow-md shadow-black/10 scale-[1.02]"
                  : "bg-white/80 hover:bg-white text-neutral-700 border-neutral-200/90 hover:border-neutral-300 hover:shadow-2xs"
              }`}
            >
              {/* Official Real Company Logo */}
              <div
                className={`w-8 h-8 rounded-xl flex items-center justify-center p-1.5 shrink-0 transition-all ${
                  isSelected
                    ? "bg-white/10 ring-1 ring-white/20 shadow-xs"
                    : "bg-white border border-neutral-200/90 shadow-2xs group-hover:border-neutral-300"
                }`}
              >
                <CompanyLogo companyId={compId} className="w-5 h-5 object-contain shrink-0" />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold truncate leading-tight">
                  {compName.replace(" LLC", "").replace(" Corporation", "").replace(" Platforms, Inc.", "").replace(".com, Inc.", "")}
                </p>
                <p
                  className={`text-[10px] truncate font-medium ${
                    isSelected ? "text-neutral-300" : "text-neutral-400"
                  }`}
                >
                  {meta?.tag || "Benchmark"}
                </p>
              </div>

              {isSelected && (
                <div className="w-4 h-4 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                  <Check className="h-2.5 w-2.5" />
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Focus Area Pill */}
      <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-neutral-50/80 border border-neutral-200/60 text-[11px] text-neutral-600">
        <span className="font-semibold text-neutral-800">Calibrated Focus:</span>
        <span className="truncate">{activeMeta.focus}</span>
      </div>
    </div>
  );
}
