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
    default: "border-neutral-200 bg-neutral-100 text-neutral-900 font-medium",
    brand: "border-neutral-900 bg-[#141414] text-white font-medium shadow-2xs",
    secondary: "border-neutral-200 bg-neutral-100 text-neutral-700 font-medium",
    destructive: "border-neutral-300 bg-neutral-100 text-neutral-900 font-medium",
    outline: "text-neutral-800 border-neutral-200 bg-white shadow-2xs",
    success: "border-neutral-300 bg-neutral-100 text-neutral-900 font-medium",
    warning: "border-neutral-200 bg-neutral-50 text-neutral-700 font-medium",
  };

  return (
    <div
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] transition-colors focus:outline-none focus:ring-2 focus:ring-neutral-900",
        variantStyles[variant],
        className
      )}
      {...props}
    />
  );
}

export { Badge };
