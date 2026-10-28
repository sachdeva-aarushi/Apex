"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { ChevronRight } from "lucide-react";

export interface GalleryCardItem {
  id: string | number;
  image?: string;
  title: string;
  description: string;
  link: string;
  linkText: string;
  icon: React.ComponentType<{ className?: string }>;
  tag?: string;
}

export interface InteractiveFolderGalleryProps {
  cards?: GalleryCardItem[];
  folderName?: string;
  dragHintText?: string;
  className?: string;
}

export function InteractiveFolderGallery({
  cards = [],
  folderName,
  dragHintText = "Click to close folder",
  className,
}: InteractiveFolderGalleryProps) {
  const [isFolderOpen, setIsFolderOpen] = useState(false);
  const [hoverFolder, setHoverFolder] = useState(false);

  const total = cards.length;

  return (
    <div className={`w-full pt-0 pb-8 relative select-none ${className || ""}`}>
      <div className="relative w-full flex flex-col items-center justify-center">
        {/* Main interactive folder stage */}
        <div className="relative w-full max-w-[1200px] h-[400px] sm:h-[420px] flex justify-center items-end">
          
          {/* Back folder flap */}
          <motion.div
            className="absolute bottom-6 w-80 h-56 drop-shadow-2xl z-0"
            animate={{ opacity: isFolderOpen ? 0 : 1, scale: isFolderOpen ? 0.9 : 1 }}
            transition={{ duration: 0.3 }}
          >
            <div className="absolute top-0 left-0 w-32 h-10 bg-gradient-to-t from-[#1e1e1e] to-[#2a2a2a] rounded-t-xl border-t border-l border-r border-white/10" />
            <div className="absolute top-8 left-0 right-0 bottom-0 bg-gradient-to-b from-[#1e1e1e] to-[#0a0a0a] rounded-b-xl rounded-tr-xl border border-white/10 shadow-[inset_0_0_40px_rgba(0,0,0,0.8)]" />
            <div className="absolute top-10 left-2 right-2 bottom-2 bg-black rounded-lg shadow-inner pointer-events-none" />
          </motion.div>

          {/* Cards Stack / Fanned Gallery */}
          <div className="absolute bottom-10 z-10 flex justify-center items-center">
            {cards.map((card, i) => {
              const Icon = card.icon;
              // Center offset calculation dynamically for any count
              const offset = i - (total - 1) / 2;

              // Stacked states inside folder
              const stackY = hoverFolder ? offset * -6 - 45 : offset * -4;
              const stackX = hoverFolder ? offset * 28 : offset * 3;
              const stackRotate = hoverFolder ? offset * 6 : offset * 2.5;
              const stackScale = 1 - Math.abs(offset) * 0.025;

              // Opened fanned-out state
              const openY = -40;
              const openX = offset * 185;
              const openRotate = offset * 3;
              const openScale = 1.0;

              return (
                <motion.div
                  key={card.id}
                  drag={isFolderOpen ? true : false}
                  dragSnapToOrigin={true}
                  onDragEnd={(e, info) => {
                    if (info.offset.y > 80 && isFolderOpen) {
                      setIsFolderOpen(false);
                      setHoverFolder(false);
                    }
                  }}
                  className={`absolute bottom-0 w-[200px] sm:w-[220px] h-[320px] sm:h-[340px] rounded-2xl shadow-2xl overflow-hidden border border-white/10 origin-bottom bg-gradient-to-b from-[#1c1c1f] via-[#141416] to-[#0c0c0e] text-white p-5 flex flex-col justify-between ${
                    isFolderOpen
                      ? "cursor-grab active:cursor-grabbing pointer-events-auto shadow-[0_25px_50px_rgba(0,0,0,0.8)]"
                      : "pointer-events-none"
                  }`}
                  animate={
                    !isFolderOpen
                      ? {
                          y: stackY,
                          x: stackX,
                          rotate: stackRotate,
                          scale: stackScale,
                          zIndex: i + 10,
                        }
                      : {
                          y: openY,
                          x: openX,
                          rotate: openRotate,
                          scale: openScale,
                          zIndex: 50 + i,
                        }
                  }
                  whileHover={
                    isFolderOpen
                      ? {
                          scale: openScale + 0.08,
                          y: openY - 20,
                          rotate: 0,
                          zIndex: 120,
                          boxShadow: "0 30px 60px rgba(0, 0, 0, 0.9), 0 0 0 1px rgba(255, 255, 255, 0.2)",
                        }
                      : {}
                  }
                  whileDrag={isFolderOpen ? { scale: openScale + 0.12, rotate: 4, zIndex: 150 } : {}}
                  transition={{ type: "spring", stiffness: 320, damping: 28 }}
                >
                  {/* Card Content */}
                  <div>
                    {/* Icon (Numbering removed) */}
                    <div className="flex items-center mb-4">
                      <div className="w-10 h-10 rounded-xl bg-white/[0.08] border border-white/10 flex items-center justify-center text-white shadow-inner">
                        <Icon className="w-5 h-5 text-white" />
                      </div>
                    </div>

                    <h3 className="text-[17px] font-semibold text-white tracking-tight leading-snug">
                      {card.title}
                    </h3>

                    <p className="mt-2 text-[12px] text-[#a1a1a6] leading-relaxed line-clamp-4">
                      {card.description}
                    </p>
                  </div>

                  {/* Bottom Action Link */}
                  <div className="pt-3 border-t border-white/10">
                    <Link
                      href={card.link}
                      className="text-white hover:text-white/80 hover:underline text-[12px] font-medium inline-flex items-center gap-0.5 transition-colors"
                    >
                      <span className="truncate">{card.linkText}</span>
                      <ChevronRight className="w-3.5 h-3.5 shrink-0 text-white/70" />
                    </Link>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Front folder flap (Click to open) */}
          <motion.div
            className="absolute bottom-0 w-[340px] h-44 drop-shadow-[0_-20px_40px_rgba(0,0,0,0.8)] cursor-pointer z-20 pointer-events-auto"
            style={{ transformOrigin: "bottom" }}
            animate={{
              opacity: isFolderOpen ? 0 : 1,
              rotateX: hoverFolder ? -25 : 0,
              y: hoverFolder ? 10 : 0,
              pointerEvents: isFolderOpen ? "none" : "auto",
            }}
            onMouseEnter={() => setHoverFolder(true)}
            onMouseLeave={() => setHoverFolder(false)}
            onClick={() => setIsFolderOpen(true)}
          >
            <div className="w-full h-full bg-gradient-to-b from-[#2a2a2a] to-[#111] rounded-2xl border border-white/20 shadow-[inset_0_2px_10px_rgba(255,255,255,0.1)] relative overflow-hidden flex items-end justify-center pb-8">
              <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent" />

              <div className="px-5 py-2.5 bg-black rounded-lg border border-black/80 shadow-inner flex items-center justify-center backdrop-blur-md gap-2">
                <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                <span className="text-white text-xs sm:text-sm font-medium tracking-wide">
                  Click to open
                </span>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Drag down hint text / Close pill */}
        <motion.div
          animate={{ opacity: isFolderOpen ? 1 : 0, y: isFolderOpen ? 0 : 40 }}
          className="absolute bottom-2 flex items-center gap-3 z-30"
        >
          <button
            type="button"
            onClick={() => {
              setIsFolderOpen(false);
              setHoverFolder(false);
            }}
            className="px-6 py-2.5 rounded-full bg-white border border-black/15 shadow-md text-[#1d1d1f] hover:bg-[#f5f5f7] transition-all text-xs font-semibold uppercase tracking-wider cursor-pointer"
          >
            {dragHintText}
          </button>
        </motion.div>
      </div>
    </div>
  );
}

export { InteractiveFolderGallery as Component };
export default InteractiveFolderGallery;

