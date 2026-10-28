"use client";

import React, { useRef, useState, useCallback, useEffect, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export interface MagicBentoItem {
  id?: string | number;
  label?: string;
  title?: string;
  description?: string;
  icon?: ReactNode;
  content?: ReactNode;
  href?: string;
  colSpan?: number;
  rowSpan?: number;
  badge?: string;
  onClick?: () => void;
  className?: string;
}

export interface MagicBentoGridProps {
  items?: MagicBentoItem[];
  columns?: number;
  className?: string;
  children?: ReactNode;
  spotlightColor?: string;
  theme?: "light" | "dark";
}

export function MagicBentoGrid({
  items,
  columns = 4,
  className,
  children,
  spotlightColor,
  theme = "light",
}: MagicBentoGridProps) {
  return (
    <div
      className={cn(
        "grid gap-4 w-full",
        columns === 1 && "grid-cols-1",
        columns === 2 && "grid-cols-1 sm:grid-cols-2",
        columns === 3 && "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
        columns === 4 && "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4",
        className
      )}
    >
      {items
        ? items.map((item, idx) => (
            <MagicBentoCardItem
              key={item.id ?? idx}
              item={item}
              theme={theme}
              spotlightColor={spotlightColor}
            />
          ))
        : children}
    </div>
  );
}

export function MagicBentoCardItem({
  item,
  theme = "light",
  spotlightColor,
}: {
  item: MagicBentoItem;
  theme?: "light" | "dark";
  spotlightColor?: string;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [coords, setCoords] = useState({ x: 0, y: 0 });
  const [hovered, setHovered] = useState(false);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    setCoords({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  }, []);

  const defaultSpotlight =
    theme === "dark"
      ? "rgba(255, 255, 255, 0.08)"
      : "rgba(0, 0, 0, 0.04)";

  const spot = spotlightColor || defaultSpotlight;

  const cardContent = (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={item.onClick}
      className={cn(
        "relative rounded-2xl p-5 overflow-hidden transition-all duration-300 flex flex-col justify-between group",
        theme === "dark"
          ? "bg-[#16161A] text-white border border-[#27272A] hover:border-neutral-700"
          : "bg-white text-[#141414] border border-[#E4E4E7] hover:border-[#D4D4D8] shadow-xs hover:shadow-card-hover",
        item.href && "cursor-pointer hover:-translate-y-0.5",
        item.className
      )}
      style={{
        gridColumn: item.colSpan ? `span ${item.colSpan}` : undefined,
        gridRow: item.rowSpan ? `span ${item.rowSpan}` : undefined,
      }}
    >
      {/* Spotlight follower */}
      {hovered && (
        <div
          className="pointer-events-none absolute inset-0 z-0 transition-opacity duration-300"
          style={{
            background: `radial-gradient(280px circle at ${coords.x}px ${coords.y}px, ${spot}, transparent 75%)`,
          }}
        />
      )}

      {/* Card Content */}
      <div className="relative z-1 space-y-3">
        {(item.icon || item.badge || item.label) && (
          <div className="flex items-center justify-between">
            {item.icon && (
              <div
                className={cn(
                  "w-10 h-10 rounded-xl flex items-center justify-center transition-transform group-hover:scale-105",
                  theme === "dark"
                    ? "bg-neutral-800 text-neutral-200 border border-neutral-700"
                    : "bg-neutral-100 text-neutral-900 border border-neutral-200/80"
                )}
              >
                {item.icon}
              </div>
            )}
            {item.badge && (
              <span
                className={cn(
                  "text-[10px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full border",
                  theme === "dark"
                    ? "bg-neutral-800 text-neutral-300 border-neutral-700"
                    : "bg-neutral-100 text-neutral-700 border-neutral-200"
                )}
              >
                {item.badge}
              </span>
            )}
          </div>
        )}

        {item.content ? (
          item.content
        ) : (
          <div className="space-y-1">
            {item.title && (
              <h4 className="text-sm font-bold tracking-tight text-inherit">
                {item.title}
              </h4>
            )}
            {item.description && (
              <p
                className={cn(
                  "text-xs leading-relaxed",
                  theme === "dark" ? "text-neutral-400" : "text-neutral-500"
                )}
              >
                {item.description}
              </p>
            )}
          </div>
        )}
      </div>

      {item.href && (
        <div className="relative z-1 pt-3 flex items-center gap-1 text-xs font-semibold text-neutral-700 group-hover:text-black group-hover:translate-x-0.5 transition-all">
          <span>Explore</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </div>
      )}
    </div>
  );

  if (item.href) {
    return (
      <Link href={item.href} className="block h-full">
        {cardContent}
      </Link>
    );
  }

  return cardContent;
}
