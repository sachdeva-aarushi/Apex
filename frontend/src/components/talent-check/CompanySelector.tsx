import React from "react";
import { CompanyOption } from "@/types/apex";
import { Select } from "@/components/ui/select";
import { Building2 } from "lucide-react";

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
  return (
    <div className="flex items-center gap-3">
      <div className="w-9 h-9 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 shrink-0">
        <Building2 className="h-4 w-4" />
      </div>
      <div className="flex-1">
        <label className="text-xs text-slate-400 block mb-1">Target Organization</label>
        <Select
          value={selectedCompanyId}
          onChange={(e) => onSelect(e.target.value)}
          disabled={isLoading}
          className="bg-slate-900 border-slate-800"
        >
          {companies.map((c) => (
            <option key={c.id} value={c.id} className="bg-slate-950 text-slate-100">
              {c.name}
            </option>
          ))}
        </Select>
      </div>
    </div>
  );
}
