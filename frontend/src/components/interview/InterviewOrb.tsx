"use client";

import React, { useEffect, useRef } from "react";

export interface InterviewOrbProps {
  state: "idle" | "listening" | "thinking" | "speaking";
  audioLevel?: number; // 0-1 amplitude
}

export default function InterviewOrb({ state, audioLevel = 0 }: InterviewOrbProps) {
  const orbRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let animId: number;
    const updateCSS = () => {
      if (orbRef.current) {
        const clampedLevel = Math.max(0, Math.min(1, audioLevel));
        const dynamicScale = 1.0 + clampedLevel * 0.35;
        const outerScale = 1.0 + clampedLevel * 0.75;
        orbRef.current.style.setProperty("--orb-scale", dynamicScale.toFixed(3));
        orbRef.current.style.setProperty("--ring-scale", outerScale.toFixed(3));
        orbRef.current.style.setProperty(
          "--orb-glow",
          `${(15 + clampedLevel * 35).toFixed(0)}px`
        );
      }
      animId = requestAnimationFrame(updateCSS);
    };

    animId = requestAnimationFrame(updateCSS);
    return () => cancelAnimationFrame(animId);
  }, [audioLevel]);

  // Label configuration
  const stateLabelMap = {
    idle: "",
    listening: "Listening...",
    thinking: "Thinking...",
    speaking: "Speaking...",
  };

  const stateColorMap = {
    idle: "text-neutral-400",
    listening: "text-emerald-400",
    thinking: "text-indigo-400",
    speaking: "text-violet-400",
  };

  return (
    <div className="flex flex-col items-center justify-center space-y-6">
      <style jsx>{`
        @keyframes orb-pulse-idle {
          0%,
          100% {
            transform: scale(1);
            filter: drop-shadow(0 0 20px rgba(99, 102, 241, 0.35));
          }
          50% {
            transform: scale(1.05);
            filter: drop-shadow(0 0 32px rgba(109, 40, 217, 0.55));
          }
        }

        @keyframes ring-spin-slow {
          0% {
            transform: rotate(0deg);
          }
          100% {
            transform: rotate(360deg);
          }
        }

        @keyframes ring-spin-reverse {
          0% {
            transform: rotate(360deg);
          }
          100% {
            transform: rotate(0deg);
          }
        }

        @keyframes thinking-wave {
          0%,
          100% {
            transform: scale(0.96) rotate(0deg);
            filter: drop-shadow(0 0 25px rgba(99, 102, 241, 0.5));
          }
          50% {
            transform: scale(1.06) rotate(180deg);
            filter: drop-shadow(0 0 45px rgba(168, 85, 247, 0.8));
          }
        }

        .orb-core {
          width: 170px;
          height: 170px;
          border-radius: 50%;
          position: relative;
          background: radial-gradient(
            circle at 35% 35%,
            #818cf8 0%,
            #6366f1 45%,
            #4f46e5 75%,
            #312e81 100%
          );
          box-shadow: inset 0 0 35px rgba(255, 255, 255, 0.35),
            0 0 var(--orb-glow, 25px) rgba(99, 102, 241, 0.6);
          transition: transform 0.08s ease-out, box-shadow 0.1s ease-out;
        }

        @media (min-width: 768px) {
          .orb-core {
            width: 220px;
            height: 220px;
          }
        }

        .orb-idle {
          animation: orb-pulse-idle 3s ease-in-out infinite;
        }

        .orb-listening {
          transform: scale(var(--orb-scale, 1));
          box-shadow: inset 0 0 30px rgba(255, 255, 255, 0.4),
            0 0 var(--orb-glow, 35px) rgba(34, 197, 94, 0.7);
          background: radial-gradient(
            circle at 35% 35%,
            #4ade80 0%,
            #22c55e 50%,
            #15803d 85%,
            #14532d 100%
          );
        }

        .orb-thinking {
          animation: thinking-wave 2.2s ease-in-out infinite;
        }

        .orb-speaking {
          transform: scale(var(--orb-scale, 1));
          box-shadow: inset 0 0 35px rgba(255, 255, 255, 0.45),
            0 0 var(--orb-glow, 45px) rgba(168, 85, 247, 0.8);
          background: radial-gradient(
            circle at 35% 35%,
            #c084fc 0%,
            #9333ea 50%,
            #6b21a8 85%,
            #3b0764 100%
          );
        }

        .ring-1 {
          position: absolute;
          inset: -22px;
          border-radius: 50%;
          border: 1.5px dashed rgba(99, 102, 241, 0.4);
          animation: ring-spin-slow 16s linear infinite;
        }

        .ring-2 {
          position: absolute;
          inset: -45px;
          border-radius: 50%;
          border: 1px solid rgba(168, 85, 247, 0.25);
          transform: scale(var(--ring-scale, 1));
          transition: transform 0.08s ease-out;
          animation: ring-spin-reverse 24s linear infinite;
        }

        .ring-3 {
          position: absolute;
          inset: -68px;
          border-radius: 50%;
          border: 1px dotted rgba(255, 255, 255, 0.15);
        }

        .ring-listening {
          border-color: rgba(34, 197, 94, 0.5) !important;
        }

        .ring-speaking {
          border-color: rgba(168, 85, 247, 0.6) !important;
        }
      `}</style>

      {/* Visual Canvas / Nested Circles */}
      <div className="relative flex items-center justify-center p-12">
        {/* Ring 3 */}
        <div className="ring-3 pointer-events-none" />

        {/* Ring 2 */}
        <div
          className={`ring-2 pointer-events-none ${
            state === "listening"
              ? "ring-listening"
              : state === "speaking"
              ? "ring-speaking"
              : ""
          }`}
        />

        {/* Ring 1 */}
        <div
          className={`ring-1 pointer-events-none ${
            state === "listening"
              ? "ring-listening"
              : state === "speaking"
              ? "ring-speaking"
              : ""
          }`}
        />

        {/* Core Animated Orb */}
        <div
          ref={orbRef}
          className={`orb-core ${
            state === "idle"
              ? "orb-idle"
              : state === "listening"
              ? "orb-listening"
              : state === "thinking"
              ? "orb-thinking"
              : "orb-speaking"
          }`}
        />
      </div>

      {/* Dynamic State Indicator Label */}
      <div className="h-6 flex items-center justify-center">
        {stateLabelMap[state] && (
          <p
            className={`text-sm font-semibold tracking-wide flex items-center gap-2 ${stateColorMap[state]}`}
          >
            {state === "thinking" && (
              <span className="w-2 h-2 rounded-full bg-indigo-400 animate-ping" />
            )}
            {state === "listening" && (
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            )}
            {state === "speaking" && (
              <span className="w-2 h-2 rounded-full bg-violet-400 animate-pulse" />
            )}
            <span>{stateLabelMap[state]}</span>
          </p>
        )}
      </div>
    </div>
  );
}

