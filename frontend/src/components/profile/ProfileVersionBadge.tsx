import React from "react";
import { Badge } from "@/components/ui/badge";
import { GitCommit } from "lucide-react";

interface ProfileVersionBadgeProps {
  version: number;
}

export function ProfileVersionBadge({ version }: ProfileVersionBadgeProps) {
  return (
    <Badge variant="outline" className="flex items-center gap-1.5 px-3 py-1 text-xs border-indigo-200 text-indigo-700 bg-indigo-50/80 font-bold shadow-xs">
      <GitCommit className="h-3.5 w-3.5 text-indigo-600" />
      <span>v{version} (Active Specification)</span>
    </Badge>
  );
}
