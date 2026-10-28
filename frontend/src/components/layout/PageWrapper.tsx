import React from "react";
import { cn } from "@/lib/utils";

interface PageWrapperProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
}

export function PageWrapper({
  title,
  subtitle,
  children,
  actions,
  className,
}: PageWrapperProps) {
  return (
    <div className={cn("p-6 lg:p-8 max-w-7xl mx-auto space-y-8 animate-fadeIn", className)}>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-5 border-b border-[#E4E4E7]">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold tracking-tight text-[#141414] leading-tight">{title}</h1>
          {subtitle && <p className="text-xs sm:text-sm text-[#71717A] mt-1.5 max-w-3xl leading-relaxed font-normal">{subtitle}</p>}
        </div>
        {actions && <div className="flex items-center gap-3 shrink-0">{actions}</div>}
      </div>
      {children}
    </div>
  );
}
