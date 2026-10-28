import React from "react";
import { Badge } from "@/components/ui/badge";
import { GitCommit } from "lucide-react";

interface ProfileVersionBadgeProps {
  version: number;
}

export function ProfileVersionBadge({ version }: ProfileVersionBadgeProps) {
  return (
    <Badge variant="outline" className="flex items-center gap-1.5 px-3 py-1 text-xs border-[#E4E4E7] text-[#141414] bg-neutral-100 font-semibold rounded-full shadow-xs">
      <GitCommit className="h-3.5 w-3.5 text-neutral-500" />
      <span>v{version} (Active Specification)</span>
    </Badge>
  );
}
