import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Standard shadcn/ui class combiner
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/**
 * Returns monochrome score styling tokens based on 0-100 score threshold
 * Uses contrast, weight, and neutral surface fills instead of chromatic red/green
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
      text: "text-neutral-950",
      bg: "bg-neutral-100",
      border: "border-neutral-300",
      badge: "bg-neutral-900 text-white border-neutral-900",
      accent: "#141414",
    };
  }
  if (score >= 60) {
    return {
      text: "text-neutral-800",
      bg: "bg-neutral-50",
      border: "border-neutral-200",
      badge: "bg-neutral-100 text-neutral-800 border-neutral-200",
      accent: "#52525b",
    };
  }
  return {
    text: "text-neutral-600",
    bg: "bg-neutral-50",
    border: "border-neutral-200",
    badge: "bg-neutral-50 text-neutral-600 border-neutral-200",
    accent: "#71717a",
  };
}

/**
 * Format score percentage with 1 decimal place or integer
 */
export function formatPercentage(score: number): string {
  return `${Math.round(score)}%`;
}
