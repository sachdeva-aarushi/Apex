import React from "react";
import { CulturePreferences } from "@/types/apex";
import { SkillLevelSlider } from "./SkillLevelSlider";
import { Compass } from "lucide-react";

interface CulturePreferenceFormProps {
  preferences: CulturePreferences;
  onChange: (updated: CulturePreferences) => void;
}

export function CulturePreferenceForm({
  preferences,
  onChange,
}: CulturePreferenceFormProps) {
  const handleUpdate = (field: keyof CulturePreferences, value: number) => {
    onChange({
      ...preferences,
      [field]: value,
    });
  };

  return (
    <div className="space-y-4">
      <div className="border-b border-[#E4E4E7] pb-3 flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Compass className="h-4 w-4 text-[#141414]" />
            <h3 className="text-base font-bold text-[#141414] tracking-tight">Workplace Culture & Alignment Parameters</h3>
          </div>
          <p className="text-xs text-neutral-500 mt-0.5">
            Evaluated via cosine similarity against engineering cultures (e.g. Google autonomy vs Amazon speed).
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <SkillLevelSlider
          label="Sprint & Crunch Tolerance"
          description="Tolerance for fast-paced sprint crunch vs predictable work-life balance"
          value={preferences.burnout_tolerance ?? 5}
          onChange={(val) => handleUpdate("burnout_tolerance", val)}
        />
        <SkillLevelSlider
          label="Remote vs On-Site Dynamics"
          description="1 = Strict In-Office, 10 = Fully Remote / Async-First"
          value={preferences.remote_preference ?? 5}
          onChange={(val) => handleUpdate("remote_preference", val)}
        />
        <SkillLevelSlider
          label="Collaboration vs Solo Autonomy"
          description="Preference for pair programming & team consensus vs solo execution"
          value={preferences.collaboration_level ?? 5}
          onChange={(val) => handleUpdate("collaboration_level", val)}
        />
        <SkillLevelSlider
          label="Pace of Work & Velocity"
          description="High frequency rapid shipping vs methodical multi-quarter roadmaps"
          value={preferences.pace_of_work ?? 5}
          onChange={(val) => handleUpdate("pace_of_work", val)}
        />
        <SkillLevelSlider
          label="Nascent Tech & Bleeding-Edge Appetite"
          description="Desire to test nascent tech vs battle-tested enterprise stacks"
          value={preferences.innovation_appetite ?? 5}
          onChange={(val) => handleUpdate("innovation_appetite", val)}
        />
      </div>
    </div>
  );
}
