"use client";

import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { Skill } from "@/types/apex";
import {
  JobListing,
  MissingSkillDetail,
  WhatIfSimulationResult,
  simulateJobImprovement,
} from "@/lib/job-discovery-api";
import {
  X,
  Sparkles,
  TrendingUp,
  CheckCircle2,
  AlertCircle,
  Sliders,
  ArrowRight,
  Loader2,
  Check,
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface WhatIfSimulatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  job: JobListing;
  initialScore: number;
  initialMatchedCount: number;
  totalRequired: number;
  candidateSkills: Skill[];
  missingSkills: MissingSkillDetail[];
}

export function WhatIfSimulatorModal({
  isOpen,
  onClose,
  job,
  initialScore,
  initialMatchedCount,
  totalRequired,
  candidateSkills,
  missingSkills,
}: WhatIfSimulatorModalProps) {
  const [mounted, setMounted] = useState(false);
  const [selectedSkills, setSelectedSkills] = useState<Record<string, { selected: boolean; level: number }>>({});
  const [isSimulating, setIsSimulating] = useState(false);
  const [simulationResult, setSimulationResult] = useState<WhatIfSimulationResult | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Initialize selected skills state whenever modal opens or missingSkills change
  useEffect(() => {
    if (isOpen) {
      const initial: Record<string, { selected: boolean; level: number }> = {};
      missingSkills.forEach((s) => {
        initial[s.name] = {
          selected: false,
          level: s.required_level || 7,
        };
      });
      setSelectedSkills(initial);
      setSimulationResult(null);
    }
  }, [isOpen, missingSkills]);

  // Lock body scroll and handle Escape key
  useEffect(() => {
    if (!isOpen) return;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen || !mounted) return null;

  const toggleSkill = (skillName: string) => {
    setSelectedSkills((prev) => {
      const curr = prev[skillName] || { selected: false, level: 7 };
      return {
        ...prev,
        [skillName]: { ...curr, selected: !curr.selected },
      };
    });
  };

  const updateSkillLevel = (skillName: string, level: number) => {
    setSelectedSkills((prev) => {
      const curr = prev[skillName] || { selected: true, level: 7 };
      return {
        ...prev,
        [skillName]: { ...curr, level },
      };
    });
  };

  const selectAll = () => {
    setSelectedSkills((prev) => {
      const next: Record<string, { selected: boolean; level: number }> = {};
      Object.keys(prev).forEach((k) => {
        next[k] = { ...prev[k], selected: true };
      });
      return next;
    });
  };

  const deselectAll = () => {
    setSelectedSkills((prev) => {
      const next: Record<string, { selected: boolean; level: number }> = {};
      Object.keys(prev).forEach((k) => {
        next[k] = { ...prev[k], selected: false };
      });
      return next;
    });
  };

  const handleSimulate = async () => {
    setIsSimulating(true);
    try {
      const hypothetical: Skill[] = [];
      Object.entries(selectedSkills).forEach(([skillName, state]) => {
        if (state.selected) {
          const original = missingSkills.find((s) => s.name === skillName);
          hypothetical.push({
            name: skillName,
            category: original?.category || "SWE",
            confidence: 1.0,
            level: state.level,
          });
        }
      });

      const res = await simulateJobImprovement(job.id, candidateSkills, hypothetical);
      setSimulationResult(res);
    } catch (err) {
      console.error("Simulation failed:", err);
    } finally {
      setIsSimulating(false);
    }
  };

  const currentDisplayScore = simulationResult ? simulationResult.projected_score : initialScore;
  const currentDelta = simulationResult ? simulationResult.score_delta : 0;
  const activeSelectedCount = Object.values(selectedSkills).filter((s) => s.selected).length;

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6 bg-black/75 backdrop-blur-sm animate-fadeIn"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-2xl max-h-[90vh] bg-white rounded-3xl border border-neutral-200 shadow-2xl flex flex-col overflow-hidden animate-scaleIn">
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-neutral-100 flex items-center justify-between bg-neutral-50/70">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-neutral-900 border border-neutral-800 flex items-center justify-center text-white shadow-2xs">
              <Sliders className="h-5 w-5 text-white" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-[#141414] leading-tight">
                What-If Match Simulator
              </h2>
              <p className="text-xs text-neutral-500 font-normal">
                {job.title} · <span className="font-semibold text-neutral-800">{job.company}</span>
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-xl flex items-center justify-center text-neutral-400 hover:text-neutral-800 hover:bg-neutral-100 transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Dynamic Score Dashboard (Dark High-End Glass Strip) */}
        <div className="p-5 sm:p-6 bg-[#0E131F] text-white flex flex-col sm:flex-row items-center justify-between gap-5 border-b border-neutral-800">
          <div className="flex items-center gap-6 sm:gap-8 w-full sm:w-auto justify-between sm:justify-start">
            <div>
              <p className="text-[10px] uppercase tracking-wider text-neutral-400 font-bold">
                Current Match
              </p>
              <p className="text-2xl sm:text-3xl font-black text-white">{Math.round(initialScore)}%</p>
              <p className="text-[11px] text-neutral-400">
                {initialMatchedCount} of {totalRequired} skills matched
              </p>
            </div>

            <ArrowRight className="h-5 w-5 text-neutral-500 hidden sm:block" />

            <div>
              <p className="text-[10px] uppercase tracking-wider text-neutral-300 font-bold">
                Projected Match
              </p>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl sm:text-4xl font-black text-white">
                  {Math.round(currentDisplayScore)}%
                </span>
                {currentDelta > 0 && (
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                    +{currentDelta}%
                  </span>
                )}
              </div>
              <p className="text-[11px] text-neutral-400">
                {simulationResult
                  ? `${simulationResult.projected_matched_count} of ${totalRequired} skills satisfied`
                  : "Select skills below to simulate"}
              </p>
            </div>
          </div>

          <Button
            onClick={handleSimulate}
            disabled={isSimulating || activeSelectedCount === 0}
            className="w-full sm:w-auto rounded-full bg-white hover:bg-neutral-100 text-[#141414] text-xs font-bold px-6 py-3 h-auto shadow-md gap-2 shrink-0 disabled:opacity-50 cursor-pointer active:scale-98 transition-all"
          >
            {isSimulating ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin text-neutral-900" />
                <span>Simulating...</span>
              </>
            ) : (
              <>
                <Sparkles className="h-3.5 w-3.5 text-neutral-900" />
                <span>Calculate Projected Score</span>
              </>
            )}
          </Button>
        </div>

        {/* Skill Selection Content */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#141414]">
                Hypothetical Skill Upgrades ({missingSkills.length} Deficits Detected)
              </h3>
              <p className="text-[11px] text-neutral-500">
                Check skills you plan to learn and specify your target proficiency level (1-10)
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={selectAll}
                className="text-[11px] font-bold text-[#141414] hover:underline cursor-pointer"
              >
                Select All
              </button>
              <span className="text-neutral-300">|</span>
              <button
                type="button"
                onClick={deselectAll}
                className="text-[11px] font-semibold text-neutral-500 hover:text-black cursor-pointer"
              >
                Clear
              </button>
            </div>
          </div>

          {missingSkills.length === 0 ? (
            <div className="p-8 text-center bg-emerald-50 rounded-2xl border border-emerald-200">
              <CheckCircle2 className="h-8 w-8 text-emerald-600 mx-auto mb-2" />
              <p className="text-sm font-bold text-emerald-900">
                100% Skill Coverage!
              </p>
              <p className="text-xs text-emerald-700">
                Your profile matches all verified skill requirements for this position.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {missingSkills.map((skill) => {
                const isChecked = selectedSkills[skill.name]?.selected || false;
                const currentLevel = selectedSkills[skill.name]?.level || skill.required_level || 7;

                return (
                  <div
                    key={skill.name}
                    className={`p-3.5 rounded-2xl border transition-all ${
                      isChecked
                        ? "bg-neutral-50 border-neutral-400 shadow-xs"
                        : "bg-white border-neutral-200/90 hover:border-neutral-300"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <button
                          type="button"
                          onClick={() => toggleSkill(skill.name)}
                          className={`mt-0.5 w-5 h-5 rounded-md flex items-center justify-center border transition-colors cursor-pointer ${
                            isChecked
                              ? "bg-[#141414] border-[#141414] text-white"
                              : "border-neutral-300 bg-white hover:border-neutral-400"
                          }`}
                        >
                          {isChecked && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                        </button>

                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-[#141414]">
                              {skill.name}
                            </span>
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-neutral-100 text-neutral-600 border border-neutral-200/60">
                              {skill.category}
                            </span>
                            {skill.is_required && (
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                                Required
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-neutral-500 mt-0.5">
                            Required Level: {skill.required_level}/10 · Impact on score:{" "}
                            <span className="font-bold text-neutral-900">
                              +{skill.impact_score}%
                            </span>
                          </p>
                        </div>
                      </div>

                      {/* Level selector if selected */}
                      {isChecked && (
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="text-[11px] text-neutral-500 font-medium">Target Level:</span>
                          <select
                            value={currentLevel}
                            onChange={(e) => updateSkillLevel(skill.name, parseInt(e.target.value, 10))}
                            className="text-xs font-semibold bg-white border border-neutral-300 rounded-lg px-2 py-1 focus:outline-none focus:border-neutral-900 cursor-pointer"
                          >
                            {[5, 6, 7, 8, 9, 10].map((lvl) => (
                              <option key={lvl} value={lvl}>
                                Level {lvl}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Simulation Outcome Details */}
          {simulationResult && (
            <div className="p-4 rounded-2xl bg-neutral-50 border border-neutral-200 space-y-2">
              <div className="flex items-center gap-2 text-neutral-900 font-bold text-xs">
                <TrendingUp className="h-4 w-4 text-emerald-600" />
                <span>
                  Simulation Succeeded: Projected readiness increases from {Math.round(initialScore)}% to{" "}
                  {Math.round(simulationResult.projected_score)}%
                </span>
              </div>
              {simulationResult.newly_satisfied_skills.length > 0 && (
                <p className="text-[11px] text-neutral-700">
                  Newly satisfied requirements:{" "}
                  <span className="font-bold text-emerald-800">
                    {simulationResult.newly_satisfied_skills.join(", ")}
                  </span>
                </p>
              )}
              {simulationResult.remaining_missing_skills.length > 0 && (
                <p className="text-[11px] text-neutral-500">
                  Remaining deficits to address: {simulationResult.remaining_missing_skills.join(", ")}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 sm:p-5 border-t border-neutral-100 flex items-center justify-between bg-neutral-50/70">
          <p className="text-[11px] text-neutral-400 font-normal">
            Calculated deterministically using APEX weighted category scoring
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={onClose}
            className="rounded-full border-neutral-300 hover:bg-neutral-100 text-xs font-bold px-5 py-2 cursor-pointer shadow-2xs"
          >
            Done Exploring
          </Button>
        </div>
      </div>
    </div>,
    document.body
  );
}
