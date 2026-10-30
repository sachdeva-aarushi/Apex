"use client";

import React, { useState, useMemo } from "react";
import { Skill } from "@/types/apex";
import { Layers, Search, Sparkles, Filter } from "lucide-react";
import { cn } from "@/lib/utils";

interface JDSkillListProps {
  skills: Skill[];
}

export function JDSkillList({ skills }: JDSkillListProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");

  // Group by category
  const categories = useMemo(() => {
    const map: Record<string, Skill[]> = {};
    skills.forEach((s) => {
      const cat = s.category || "General";
      if (!map[cat]) map[cat] = [];
      map[cat].push(s);
    });
    return map;
  }, [skills]);

  const categoryNames = useMemo(() => ["ALL", ...Object.keys(categories)], [categories]);

  // Filter skills
  const filteredCategories = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    const result: Record<string, Skill[]> = {};

    Object.entries(categories).forEach(([cat, catSkills]) => {
      if (selectedCategory !== "ALL" && cat !== selectedCategory) return;
      const matched = catSkills.filter(
        (s) => !q || s.name.toLowerCase().includes(q) || cat.toLowerCase().includes(q)
      );
      if (matched.length > 0) {
        result[cat] = matched;
      }
    });

    return result;
  }, [categories, selectedCategory, searchQuery]);

  const totalFilteredCount = useMemo(
    () => Object.values(filteredCategories).reduce((sum, list) => sum + list.length, 0),
    [filteredCategories]
  );

  if (!skills || skills.length === 0) {
    return (
      <div className="text-center py-10 rounded-2xl bg-white border border-neutral-200/90 text-neutral-500 text-xs sm:text-sm">
        No competencies extracted yet. Upload a job posting above to inspect required disciplines.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header with Title and Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-1">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-neutral-100 border border-neutral-200/80 flex items-center justify-center text-[#141414] shadow-2xs shrink-0">
            <Layers className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm sm:text-base font-bold text-[#141414] tracking-tight">
              Standardized Competency Breakdown ({skills.length})
            </h3>
            <p className="text-xs text-neutral-500 font-normal">
              Classified across 12 standardized RADIX engineering disciplines.
            </p>
          </div>
        </div>

        {/* Live Search Input */}
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-neutral-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter competencies..."
            className="w-full pl-9 pr-3 py-1.5 rounded-full border border-neutral-200 bg-white text-xs text-neutral-800 placeholder:text-neutral-400 focus:outline-none focus:border-neutral-900 shadow-2xs transition-colors"
          />
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
        {categoryNames.map((cat) => {
          const isSelected = selectedCategory === cat;
          const count = cat === "ALL" ? skills.length : categories[cat]?.length || 0;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={cn(
                "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer border shadow-2xs",
                isSelected
                  ? "bg-[#141414] text-white border-[#141414]"
                  : "bg-white text-neutral-600 border-neutral-200/90 hover:border-neutral-400 hover:text-black"
              )}
            >
              <span>{cat === "ALL" ? "All Disciplines" : cat.replace(/_/g, " ")}</span>
              <span
                className={cn(
                  "text-[10px] px-1.5 py-0.2 rounded-full font-bold",
                  isSelected ? "bg-white/20 text-white" : "bg-neutral-100 text-neutral-600"
                )}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Grid of Categories */}
      {totalFilteredCount === 0 ? (
        <div className="p-8 text-center rounded-2xl bg-white border border-neutral-200 text-xs text-neutral-500">
          No competencies match &ldquo;{searchQuery}&rdquo;.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Object.entries(filteredCategories).map(([category, catSkills]) => (
            <div
              key={category}
              className="rounded-2xl border border-neutral-200/90 bg-white shadow-2xs hover:shadow-xs hover:border-neutral-300 transition-all overflow-hidden"
            >
              <div className="py-2.5 px-4 border-b border-neutral-200/80 flex items-center justify-between bg-neutral-50/70">
                <span className="text-xs font-bold uppercase tracking-wider text-neutral-800 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-neutral-900" />
                  <span>{category.replace(/_/g, " ")}</span>
                </span>
                <span className="text-[10px] font-semibold text-neutral-600 px-2 py-0.5 rounded-full bg-white border border-neutral-200 shadow-2xs">
                  {catSkills.length} {catSkills.length === 1 ? "skill" : "skills"}
                </span>
              </div>

              <div className="p-4 flex flex-wrap gap-2">
                {catSkills.map((s, idx) => (
                  <div
                    key={`${s.name}-${idx}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-neutral-100/90 border border-neutral-200/80 text-neutral-900 text-xs font-semibold hover:border-neutral-400 hover:bg-white transition-all shadow-2xs group"
                  >
                    <span>{s.name}</span>
                    {s.level && (
                      <span className="text-[10px] bg-[#141414] text-white px-1.5 py-0.5 rounded-md font-bold tracking-tight">
                        L{s.level}
                      </span>
                    )}
                    {s.confidence && (
                      <span className="text-[10px] text-neutral-400 font-normal">
                        {Math.round(s.confidence * 100)}%
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
