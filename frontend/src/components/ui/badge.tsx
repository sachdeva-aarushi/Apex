import * as React from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "secondary" | "destructive" | "outline" | "success" | "warning" | "brand";
}

function Badge({
  className,
  variant = "default",
  ...props
}: BadgeProps) {
  const variantStyles = {
    default: "border-indigo-100 bg-indigo-50 text-indigo-700 font-medium",
    brand: "border-indigo-200 bg-gradient-to-r from-indigo-50 to-violet-50 text-indigo-700 font-semibold shadow-xs",
    secondary: "border-slate-200 bg-slate-100 text-slate-700 font-medium",
    destructive: "border-rose-200 bg-rose-50 text-rose-700 font-medium",
    outline: "text-slate-700 border-slate-200 bg-white",
    success: "border-emerald-200 bg-emerald-50 text-emerald-700 font-medium",
    warning: "border-amber-200 bg-amber-50 text-amber-700 font-medium",
  };

  return (
    <div
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500",
        variantStyles[variant],
        className
      )}
      {...props}
    />
  );
}

export { Badge };
