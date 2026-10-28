"use client";

import React from "react";
import Image from "next/image";

export function HeroMosaic() {
  return (
    <div className="relative w-full max-w-[450px] mx-auto select-none">
      {/* 3-column responsive layout */}
      <div className="relative grid grid-cols-12 gap-3">
        
        {/* ================= COLUMN 1 (Left 4 cols) ================= */}
        <div className="col-span-4 flex flex-col gap-3">
          {/* Shape 1: Sage green arch with inner dark pine "Problem / Solution" capsule */}
          <div className="relative w-full h-[185px] rounded-t-full rounded-b-[36px] bg-[#8EBAB1] p-2 flex flex-col items-center justify-center shadow-sm">
            <div className="w-full h-full rounded-t-full rounded-b-[32px] bg-[#184D45] text-white flex flex-col items-center justify-between py-4 px-2 text-center">
              <span className="text-[11px] font-semibold tracking-wide text-white/90">
                Raw Resume
              </span>
              {/* Down Arrow */}
              <div className="w-5 h-5 flex items-center justify-center my-auto">
                <svg
                  className="w-3.5 h-5 text-white stroke-[2.5]"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 4v16m0 0l-5-5m5 5l5-5"
                  />
                </svg>
              </div>
              <span className="text-[11px] font-semibold tracking-wide text-white/90">
                Verified Fit
              </span>
            </div>
          </div>

          {/* Shape 2: Pill Left (Arrow) & Connected Capsule */}
          <div className="relative z-20 w-full h-[88px]">
            {/* Connected horizontal capsule extending across Col 1 & 2 */}
            <div className="absolute top-0 left-0 w-[215%] h-full rounded-full flex items-center shadow-sm">
              {/* Left Circle: Orange with Arrow */}
              <div className="w-[88px] h-[88px] rounded-full bg-[#E85D26] flex items-center justify-center shrink-0 shadow-sm cursor-pointer hover:scale-105 transition-transform group">
                <svg
                  className="w-7 h-7 text-white stroke-[2.5] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M7 17L17 7M17 7H9M17 7V15"
                  />
                </svg>
              </div>

              {/* Right Body: Sage Green with Headline */}
              <div className="flex-1 h-full -ml-7 pl-10 pr-5 rounded-r-full bg-[#8EBAB1] flex items-center">
                <p className="text-[#184D45] font-bold text-[11.5px] sm:text-[12px] leading-[1.22] tracking-tight">
                  One Intelligence Engine<br />
                  To Know Where<br />
                  You Stand
                </p>
              </div>
            </div>
          </div>

          {/* Shape 3: Hypnotic contour card with inset avatar */}
          <div className="relative w-full h-[125px] rounded-[30px] bg-[#FAF6EE] border border-[#E7DFD1] overflow-hidden p-2 flex items-center justify-center shadow-sm">
            {/* Topographic Orange Linework Pattern */}
            <svg
              className="absolute inset-0 w-full h-full pointer-events-none"
              viewBox="0 0 160 160"
              fill="none"
              stroke="#E85D26"
              strokeWidth="2.5"
            >
              <ellipse cx="80" cy="80" rx="20" ry="20" />
              <ellipse cx="80" cy="80" rx="34" ry="34" />
              <ellipse cx="80" cy="80" rx="48" ry="48" />
              <ellipse cx="80" cy="80" rx="62" ry="62" />
              <ellipse cx="80" cy="80" rx="76" ry="76" />
              <ellipse cx="80" cy="80" rx="90" ry="90" />
              <ellipse cx="80" cy="80" rx="105" ry="105" />
            </svg>

            {/* Inset Photo Avatar */}
            <div className="relative z-10 w-13 h-13 rounded-full overflow-hidden border-2 border-white shadow-md bg-stone-200">
              <Image
                src="/images/hero-glasses.jpg"
                alt="Candidate profile"
                fill
                className="object-cover"
              />
            </div>
          </div>
        </div>

        {/* ================= COLUMN 2 (Middle 4 cols) ================= */}
        <div className="col-span-4 flex flex-col gap-3">
          {/* Shape 4: Terracotta Orange Arch Capsule */}
          <div className="w-full h-[125px] rounded-t-full rounded-b-[30px] bg-[#E85D26] shadow-sm" />

          {/* Shape 5: Lattice Weave Ribbon Tile */}
          <div className="relative w-full h-[115px] rounded-[30px] bg-[#FAF6EE] border border-[#E7DFD1] p-2.5 flex items-center justify-center overflow-hidden shadow-sm">
            <svg
              className="w-full h-full text-[#E85D26]"
              viewBox="0 0 100 100"
              fill="none"
              stroke="#E85D26"
              strokeWidth="5"
              strokeLinecap="round"
            >
              {/* Geometric Interlocking Weave */}
              <line x1="20" y1="15" x2="20" y2="85" />
              <line x1="40" y1="15" x2="40" y2="85" />
              <line x1="60" y1="15" x2="60" y2="85" />
              <line x1="80" y1="15" x2="80" y2="85" />

              <line x1="15" y1="20" x2="85" y2="20" />
              <line x1="15" y1="40" x2="85" y2="40" />
              <line x1="15" y1="60" x2="85" y2="60" />
              <line x1="15" y1="80" x2="85" y2="80" />
            </svg>
          </div>

          {/* Shape 6: Pine Teal rounded block */}
          <div className="w-full h-[155px] rounded-[30px] bg-[#184D45] shadow-sm" />
        </div>

        {/* ================= COLUMN 3 (Right 4 cols) ================= */}
        <div className="col-span-4 flex flex-col gap-3">
          {/* Shape 7: Top photo portrait arch (smiling curly haired man) */}
          <div className="relative w-full h-[130px] rounded-t-full rounded-b-[30px] overflow-hidden shadow-sm bg-stone-200">
            <Image
              src="/images/hero-curly.jpg"
              alt="Verified candidate profile"
              fill
              priority
              className="object-cover object-top hover:scale-105 transition-transform duration-500"
            />
          </div>

          {/* Shape 8: Pine Teal tall tile with vertical white spiral spring coil */}
          <div className="relative w-full h-[175px] rounded-[30px] bg-[#184D45] overflow-hidden flex items-center justify-center shadow-sm p-2.5">
            <svg
              className="w-full h-full"
              viewBox="0 0 100 200"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              {/* Vertical spine */}
              <line x1="55" y1="15" x2="55" y2="185" />
              {/* Helical loops to the left of the line */}
              <path d="M 55 35 C 10 35, 10 65, 55 65" />
              <path d="M 55 65 C 10 65, 10 95, 55 95" />
              <path d="M 55 95 C 10 95, 10 125, 55 125" />
              <path d="M 55 125 C 10 125, 10 155, 55 155" />
              <path d="M 55 155 C 10 155, 10 185, 55 185" />
            </svg>
          </div>

          {/* Shape 9: Concentric wavy horizontal contour lines with eye avatar */}
          <div className="relative w-full h-[90px] rounded-[28px] bg-[#FAF6EE] border border-[#E7DFD1] overflow-hidden p-2 flex items-center justify-center shadow-sm">
            <svg
              className="absolute inset-0 w-full h-full"
              viewBox="0 0 140 100"
              fill="none"
              stroke="#E85D26"
              strokeWidth="2.2"
            >
              <ellipse cx="70" cy="50" rx="16" ry="10" />
              <ellipse cx="70" cy="50" rx="30" ry="20" />
              <ellipse cx="70" cy="50" rx="46" ry="30" />
              <ellipse cx="70" cy="50" rx="62" ry="40" />
              <ellipse cx="70" cy="50" rx="78" ry="50" />
              <ellipse cx="70" cy="50" rx="95" ry="60" />
            </svg>
            <div className="relative z-10 w-8 h-8 rounded-full overflow-hidden border-2 border-white shadow-sm bg-stone-200">
              <Image
                src="/images/hero-mentor.jpg"
                alt="Talent assessment"
                fill
                className="object-cover"
              />
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
