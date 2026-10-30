"use client";

import React, { useState } from "react";
import { SkillLevelSlider } from "./SkillLevelSlider";
import { Button } from "@/components/ui/button";
import { Check, Sparkles } from "lucide-react";
import { CulturePreferences } from "@/types/apex";

interface CulturePreferenceFormProps {
  initialData?: CulturePreferences;
  onSave?: (data: CulturePreferences) => void;
  preferences?: CulturePreferences;
  onChange?: React.Dispatch<React.SetStateAction<CulturePreferences>> | ((data: CulturePreferences) => void);
}

export function CulturePreferenceForm({
  initialData,
  onSave,
  preferences: controlledPreferences,
  onChange,
}: CulturePreferenceFormProps) {
  const [internalPreferences, setInternalPreferences] = useState<CulturePreferences>(
    initialData || {
      burnout_tolerance: 5,
      remote_preference: 8,
      collaboration_level: 8,
      pace_of_work: 7,
      innovation_appetite: 8,
    }
  );
  const [saved, setSaved] = useState(false);

  const preferences = controlledPreferences ?? internalPreferences;

  const handleUpdate = (field: keyof CulturePreferences, value: number) => {
    if (onChange) {
      if (typeof onChange === "function") {
        (onChange as any)((prev: CulturePreferences) => ({ ...prev, [field]: value }));
      }
    } else {
      setInternalPreferences((prev) => ({ ...prev, [field]: value }));
    }
    setSaved(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onSave) {
      onSave(preferences);
    }
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-neutral-900">
            Workplace Culture & Operating Model
          </h3>
          <p className="text-sm text-neutral-500">
            Calibrate your ideal work environment to match organizational cultural DNA.
          </p>
        </div>
        <Button
          type="button"
          onClick={handleSubmit}
          className="bg-[#141414] hover:bg-neutral-800 text-white gap-2 rounded-xl text-xs font-semibold"
        >
          {saved ? (
            <>
              <Check className="h-4 w-4" />
              <span>Calibrated</span>
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" />
              <span>Save Calibration</span>
            </>
          )}
        </Button>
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
          value={preferences.remote_preference ?? 8}
          onChange={(val) => handleUpdate("remote_preference", val)}
        />
        <SkillLevelSlider
          label="Collaboration vs Solo Autonomy"
          description="Preference for pair programming & team consensus vs solo execution"
          value={preferences.collaboration_level ?? 8}
          onChange={(val) => handleUpdate("collaboration_level", val)}
        />
        <SkillLevelSlider
          label="Pace of Work & Velocity"
          description="High frequency rapid shipping vs methodical multi-quarter roadmaps"
          value={preferences.pace_of_work ?? 7}
          onChange={(val) => handleUpdate("pace_of_work", val)}
        />
        <SkillLevelSlider
          label="Nascent Tech & Bleeding-Edge Appetite"
          description="Desire to test nascent tech vs battle-tested enterprise stacks"
          value={preferences.innovation_appetite ?? 8}
          onChange={(val) => handleUpdate("innovation_appetite", val)}
        />
      </div>
    </div>
  );
}
