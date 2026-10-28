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
    <div className="flex items-center gap-3.5">
      <div className="w-10 h-10 rounded-xl bg-neutral-100 border border-neutral-200/80 flex items-center justify-center text-[#141414] shrink-0">
        <Building2 className="h-5 w-5" />
      </div>
      <div className="flex-1">
        <label className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400 block mb-1.5">
          Target Organization Benchmark
        </label>
        <Select
          value={selectedCompanyId}
          onChange={(e) => onSelect(e.target.value)}
          disabled={isLoading}
          className="bg-[#F4F4F5] border-[#E4E4E7] text-[#141414] font-medium rounded-full px-4"
        >
          {companies.map((c) => (
            <option key={c.id} value={c.id} className="bg-white text-[#141414]">
              {c.name}
            </option>
          ))}
        </Select>
      </div>
    </div>
  );
}
