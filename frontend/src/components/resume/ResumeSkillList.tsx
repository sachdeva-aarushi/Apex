"use client";

import React, { useState, useMemo } from "react";
import { Skill } from "@/types/apex";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Layers, Search, Sparkles, Check, Filter } from "lucide-react";
import { cn } from "@/lib/utils";

interface ResumeSkillListProps {
  skills: Skill[];
}

export function ResumeSkillList({ skills }: ResumeSkillListProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");

  // Extract unique categories dynamically
  const categories = useMemo(() => {
    if (!skills || skills.length === 0) return ["All"];
    const cats = new Set<string>();
    skills.forEach((s) => {
      if (s.category) cats.add(s.category);
    });
    return ["All", ...Array.from(cats).sort()];
  }, [skills]);

  // Filter skills by search query and category
  const filteredSkills = useMemo(() => {
    if (!skills) return [];
    return skills.filter((skill) => {
      const matchesSearch =
        searchQuery.trim() === "" ||
        skill.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (skill.category && skill.category.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesCategory =
        selectedCategory === "All" || skill.category === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [skills, searchQuery, selectedCategory]);

  if (!skills || skills.length === 0) {
    return (
      <div className="text-neutral-400 text-xs py-8 text-center bg-white rounded-2xl border border-neutral-200 shadow-xs">
        No skills parsed yet. Upload a resume to extract technical competencies.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-neutral-100 border border-neutral-200 flex items-center justify-center text-[#141414] shadow-2xs">
            <Layers className="h-3.5 w-3.5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#141414] tracking-tight">
              Parsed Skills & Model Confidence
            </h3>
            <p className="text-[11px] text-neutral-500 font-normal">
              Extracted competencies mapped to standardized taxonomies.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="px-2.5 py-1 rounded-full bg-neutral-100 border border-neutral-200 text-neutral-800 font-semibold shadow-2xs">
            {filteredSkills.length} of {skills.length} skills
          </span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        {/* Search input */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-neutral-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search extracted skills (e.g., React, Python, Docker)..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-white border border-neutral-200 text-xs text-[#141414] placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-400/20 focus:border-neutral-400 shadow-2xs transition"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-neutral-400 hover:text-neutral-600 px-1 rounded cursor-pointer"
            >
              Clear
            </button>
          )}
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={cn(
                  "px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer shadow-2xs",
                  isSelected
                    ? "bg-[#141414] text-white border border-transparent shadow-xs"
                    : "bg-white text-neutral-600 border border-neutral-200 hover:bg-neutral-50 hover:text-neutral-900"
                )}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Skills Grid */}
      {filteredSkills.length === 0 ? (
        <div className="py-8 text-center text-xs text-neutral-400 bg-white rounded-2xl border border-neutral-200 shadow-xs">
          No skills match your filter "{searchQuery}".
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filteredSkills.map((skill, index) => {
            const rawConfidence = skill.confidence ?? 0.85;
            const confidencePct = Math.round(rawConfidence * 100);

            return (
              <div
                key={`${skill.name}-${index}`}
                className="p-3.5 rounded-2xl bg-white border border-neutral-200/90 shadow-2xs space-y-2.5 hover:border-neutral-300 hover:shadow-xs transition group"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#141414] truncate group-hover:text-black">
                    {skill.name}
                  </span>
                  <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-neutral-100 text-neutral-700 border border-neutral-200/80 shrink-0">
                    {skill.category || "General"}
                  </span>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] text-neutral-500">
                    <span className="flex items-center gap-1">
                      <Sparkles className="h-3 w-3 text-neutral-400" />
                      Confidence
                    </span>
                    <span className="font-bold text-[#141414]">{confidencePct}%</span>
                  </div>
                  <div className="w-full bg-neutral-100 rounded-full h-1.5 overflow-hidden border border-neutral-200/50">
                    <div
                      className="h-full bg-[#141414] rounded-full transition-all duration-500"
                      style={{ width: `${confidencePct}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
