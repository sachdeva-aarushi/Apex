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
      <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 shrink-0 shadow-xs">
        <Building2 className="h-5 w-5" />
      </div>
      <div className="flex-1">
        <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-1">
          Target Organization Benchmark
        </label>
        <Select
          value={selectedCompanyId}
          onChange={(e) => onSelect(e.target.value)}
          disabled={isLoading}
          className="bg-white border-slate-200 text-slate-900 font-medium"
        >
          {companies.map((c) => (
            <option key={c.id} value={c.id} className="bg-white text-slate-900">
              {c.name}
            </option>
          ))}
        </Select>
      </div>
    </div>
  );
}
