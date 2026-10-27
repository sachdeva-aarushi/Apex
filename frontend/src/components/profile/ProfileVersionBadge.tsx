import React from "react";
import { Badge } from "@/components/ui/badge";
import { GitCommit } from "lucide-react";

interface ProfileVersionBadgeProps {
  version: number;
}

export function ProfileVersionBadge({ version }: ProfileVersionBadgeProps) {
  return (
    <Badge variant="outline" className="flex items-center gap-1.5 px-2.5 py-1 text-xs border-indigo-500/30 text-indigo-400 bg-indigo-500/10">
      <GitCommit className="h-3.5 w-3.5" />
      <span>v{version} (Active)</span>
    </Badge>
  );
}
