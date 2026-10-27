import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Standard shadcn/ui class combiner
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/**
 * Returns color classes depending on 0-100 score threshold
 */
export function getScoreColor(score: number): {
  text: string;
  bg: string;
  border: string;
  badge: string;
} {
  if (score >= 80) {
    return {
      text: "text-emerald-500",
      bg: "bg-emerald-500/10",
      border: "border-emerald-500/20",
      badge: "bg-emerald-500/10 text-emerald-600 border-emerald-500/30",
    };
  }
  if (score >= 60) {
    return {
      text: "text-amber-500",
      bg: "bg-amber-500/10",
      border: "border-amber-500/20",
      badge: "bg-amber-500/10 text-amber-600 border-amber-500/30",
    };
  }
  return {
    text: "text-rose-500",
    bg: "bg-rose-500/10",
    border: "border-rose-500/20",
    badge: "bg-rose-500/10 text-rose-600 border-rose-500/30",
  };
}

/**
 * Format score percentage with 1 decimal place
 */
export function formatPercentage(score: number): string {
  return `${Math.round(score)}%`;
}
