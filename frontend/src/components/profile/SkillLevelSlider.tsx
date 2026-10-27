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
    <div className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-2.5 hover:border-indigo-200 transition-colors">
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="text-sm font-bold text-slate-900 block">{label}</span>
          {description && <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">{description}</p>}
        </div>
        <span className="text-xs font-extrabold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-lg border border-indigo-200/70 shrink-0">
          {value}/10
        </span>
      </div>

      <div className="pt-1">
        <input
          type="range"
          min={1}
          max={10}
          step={1}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
        />
      </div>

      <div className="flex justify-between text-[10px] font-medium text-slate-400 px-0.5">
        <span>Novice (1)</span>
        <span>Competent (5)</span>
        <span>Principal (10)</span>
      </div>
    </div>
  );
}
