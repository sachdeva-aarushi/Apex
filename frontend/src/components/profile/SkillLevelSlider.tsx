import React from "react";

interface SkillLevelSliderProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  description?: string;
}

export function SkillLevelSlider({
  label,
  value,
  onChange,
  description,
}: SkillLevelSliderProps) {
  return (
    <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2">
      <div className="flex items-center justify-between">
        <div>
          <span className="text-sm font-medium text-slate-200">{label}</span>
          {description && <p className="text-[11px] text-slate-500">{description}</p>}
        </div>
        <span className="text-sm font-bold text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20">
          {value}/10
        </span>
      </div>

      <input
        type="range"
        min={1}
        max={10}
        step={1}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
      />

      <div className="flex justify-between text-[10px] text-slate-600 px-0.5">
        <span>Novice (1)</span>
        <span>Competent (5)</span>
        <span>Principal (10)</span>
      </div>
    </div>
  );
}
