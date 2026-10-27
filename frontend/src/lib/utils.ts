import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Standard shadcn/ui class combiner
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/**
 * Returns color classes depending on 0-100 score threshold (light-first optimized)
 */
export function getScoreColor(score: number): {
  text: string;
  bg: string;
  border: string;
  badge: string;
  accent: string;
} {
  if (score >= 80) {
    return {
      text: "text-emerald-700",
      bg: "bg-emerald-50",
      border: "border-emerald-200",
      badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
      accent: "#059669",
    };
  }
  if (score >= 60) {
    return {
      text: "text-amber-700",
      bg: "bg-amber-50",
      border: "border-amber-200",
      badge: "bg-amber-50 text-amber-700 border-amber-200",
      accent: "#D97706",
    };
  }
  return {
    text: "text-rose-700",
    bg: "bg-rose-50",
    border: "border-rose-200",
    badge: "bg-rose-50 text-rose-700 border-rose-200",
    accent: "#E11D48",
  };
}

/**
 * Format score percentage with 1 decimal place or integer
 */
export function formatPercentage(score: number): string {
  return `${Math.round(score)}%`;
}
