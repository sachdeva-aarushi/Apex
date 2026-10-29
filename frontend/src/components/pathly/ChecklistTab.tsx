"use client";

import React, { useEffect, useState } from "react";
import { PathlyChecklistItem, getStoredCandidateId } from "@/lib/pathly-api";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Circle, RotateCcw, ListFilter } from "lucide-react";

interface ChecklistTabProps {
  checklists?: Record<string, PathlyChecklistItem[]>;
  candidateId?: string;
}

export function ChecklistTab({ checklists = {}, candidateId }: ChecklistTabProps) {
  const effectiveCandidateId = candidateId || getStoredCandidateId();
  const storageKey = `apex_pathly_checklist_${effectiveCandidateId}`;

  const [checkedMap, setCheckedMap] = useState<Record<string, boolean>>({});
  const [selectedGroup, setSelectedGroup] = useState<string>("All");

  useEffect(() => {
    try {
      const stored = localStorage.getItem(storageKey);
      if (stored) {
        setCheckedMap(JSON.parse(stored));
      }
    } catch {
      // ignore
    }
  }, [storageKey]);

  const groups = Object.keys(checklists);

  // Compute item key for persistence
  const getItemKey = (group: string, idx: number, item: PathlyChecklistItem) => {
    return `${group}-${idx}-${item.category_code}-${item.text.slice(0, 25)}`;
  };

  const toggleItem = (key: string) => {
    setCheckedMap((prev) => {
      const updated = { ...prev, [key]: !prev[key] };
      try {
        localStorage.setItem(storageKey, JSON.stringify(updated));
      } catch {
        // ignore
      }
      return updated;
    });
  };

  const handleResetChecklist = () => {
    if (window.confirm("Reset all saved checklist items for your roadmap?")) {
      setCheckedMap({});
      try {
        localStorage.removeItem(storageKey);
      } catch {
        // ignore
      }
    }
  };

  // Compute aggregate completion
  let totalCount = 0;
  let completedCount = 0;

  groups.forEach((grp) => {
    (checklists[grp] || []).forEach((item, idx) => {
      totalCount++;
      const key = getItemKey(grp, idx, item);
      if (checkedMap[key]) completedCount++;
    });
  });

  const percent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const displayGroups = selectedGroup === "All" ? groups : [selectedGroup];

  return (
    <div className="space-y-6">
      {/* Overall Progress Banner */}
      <div className="rounded-xl border border-[#E4E4E7] bg-white p-5 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-[#141414] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-neutral-800" />
              Actionable Execution Checklist
            </h3>
            <p className="text-xs text-neutral-500 mt-0.5">
              Track key tasks across skills, hands-on projects, resume revisions, and mocks.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm font-bold font-mono text-[#141414]">
              {completedCount} / {totalCount} ({percent}%)
            </span>
            <button
              onClick={handleResetChecklist}
              title="Reset progress"
              className="p-1.5 rounded-lg border border-neutral-200 text-neutral-500 hover:text-black hover:bg-neutral-100 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Minimalist Black-and-White Progress Bar */}
        <div className="w-full bg-neutral-100 h-2 rounded-full overflow-hidden">
          <div
            className="bg-[#141414] h-full transition-all duration-300 rounded-full"
            style={{ width: `${percent}%` }}
          />
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
        <button
          onClick={() => setSelectedGroup("All")}
          className={`px-3 py-1.5 rounded-lg font-medium transition-colors shrink-0 ${
            selectedGroup === "All"
              ? "bg-[#141414] text-white shadow-xs"
              : "border border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-50 hover:text-black"
          }`}
        >
          All Categories ({totalCount})
        </button>
        {groups.map((grp) => {
          const count = (checklists[grp] || []).length;
          return (
            <button
              key={grp}
              onClick={() => setSelectedGroup(grp)}
              className={`px-3 py-1.5 rounded-lg font-medium transition-colors shrink-0 ${
                selectedGroup === grp
                  ? "bg-[#141414] text-white shadow-xs"
                  : "border border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-50 hover:text-black"
              }`}
            >
              {grp} ({count})
            </button>
          );
        })}
      </div>

      {/* Grouped Checklist Cards */}
      <div className="space-y-4">
        {displayGroups.map((groupName) => {
          const items = checklists[groupName] || [];
          if (items.length === 0) return null;

          return (
            <div
              key={groupName}
              className="rounded-xl border border-[#E4E4E7] bg-white p-5 shadow-xs space-y-3"
            >
              <div className="flex items-center justify-between pb-2 border-b border-[#E4E4E7]">
                <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-800">
                  {groupName}
                </h4>
                <span className="text-[11px] text-neutral-400 font-mono">
                  {items.filter((it, idx) => checkedMap[getItemKey(groupName, idx, it)]).length} / {items.length} done
                </span>
              </div>

              <div className="space-y-2">
                {items.map((item, idx) => {
                  const itemKey = getItemKey(groupName, idx, item);
                  const isDone = Boolean(checkedMap[itemKey]);

                  return (
                    <div
                      key={itemKey}
                      onClick={() => toggleItem(itemKey)}
                      className={`flex items-start gap-3 p-2.5 rounded-lg border transition-all cursor-pointer ${
                        isDone
                          ? "bg-neutral-50/80 border-neutral-200/60 opacity-60"
                          : "bg-white border-[#E4E4E7] hover:border-black/30 hover:bg-neutral-50/50"
                      }`}
                    >
                      <button
                        type="button"
                        className="mt-0.5 text-neutral-500 hover:text-black shrink-0"
                      >
                        {isDone ? (
                          <CheckCircle2 className="w-4 h-4 text-black" />
                        ) : (
                          <Circle className="w-4 h-4 text-neutral-300" />
                        )}
                      </button>

                      <div className="flex-1 min-w-0">
                        <p
                          className={`text-xs leading-relaxed ${
                            isDone ? "line-through text-neutral-400" : "text-neutral-800"
                          }`}
                        >
                          {item.text}
                        </p>
                      </div>

                      <Badge
                        variant="outline"
                        className="text-[10px] bg-neutral-50 text-neutral-600 border-neutral-200 shrink-0 font-mono"
                      >
                        {item.category_code}
                      </Badge>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
