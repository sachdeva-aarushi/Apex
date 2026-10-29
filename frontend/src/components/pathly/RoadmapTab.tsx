"use client";

import React, { useState } from "react";
import { PathlyScheduleItem, PathlyMermaid } from "@/lib/pathly-api";
import { MermaidDiagram } from "./MermaidDiagram";
import { Calendar, Layers, MapPin, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface RoadmapTabProps {
  schedule?: PathlyScheduleItem[];
  mermaid?: PathlyMermaid;
}

export function RoadmapTab({ schedule = [], mermaid }: RoadmapTabProps) {
  const [activeView, setActiveView] = useState<"visual" | "flowchart" | "gantt">("visual");

  return (
    <div className="space-y-6">
      {/* Subview Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3 border-b border-[#E4E4E7]">
        <div>
          <h3 className="text-sm font-semibold text-[#141414] flex items-center gap-2">
            <Calendar className="w-4 h-4 text-neutral-800" />
            Preparation Roadmap Timeline
          </h3>
          <p className="text-xs text-neutral-500 mt-0.5">
            Structured week-by-week progression calibrated to your prioritized skill deficits.
          </p>
        </div>

        <div className="flex bg-neutral-100 border border-neutral-200 rounded-lg p-1 text-xs self-start sm:self-auto">
          <button
            onClick={() => setActiveView("visual")}
            className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
              activeView === "visual"
                ? "bg-white text-[#141414] shadow-xs"
                : "text-neutral-600 hover:text-black"
            }`}
          >
            Weekly Cards
          </button>
          <button
            onClick={() => setActiveView("flowchart")}
            className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
              activeView === "flowchart"
                ? "bg-white text-[#141414] shadow-xs"
                : "text-neutral-600 hover:text-black"
            }`}
          >
            Flowchart
          </button>
          <button
            onClick={() => setActiveView("gantt")}
            className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
              activeView === "gantt"
                ? "bg-white text-[#141414] shadow-xs"
                : "text-neutral-600 hover:text-black"
            }`}
          >
            Gantt Timeline
          </button>
        </div>
      </div>

      {/* Visual Weekly Cards View */}
      {activeView === "visual" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {schedule.map((item) => (
            <div
              key={item.week_number}
              className="rounded-xl border border-[#E4E4E7] bg-white p-4 shadow-xs transition-all hover:border-black/40 hover:shadow-sm space-y-3"
            >
              <div className="flex items-center justify-between pb-2 border-b border-[#E4E4E7]">
                <div className="flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#141414] text-[11px] font-bold text-white">
                    W{item.week_number}
                  </span>
                  <span className="text-xs font-semibold text-[#141414]">
                    {item.category_name}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Badge variant="outline" className="text-[10px] bg-neutral-50 text-neutral-800 border-neutral-200">
                    {item.focus_category}
                  </Badge>
                  <span className="flex items-center gap-1 text-[11px] text-neutral-500 font-mono">
                    <Clock className="w-3 h-3" />
                    {item.allocated_hours}h
                  </span>
                </div>
              </div>

              <div>
                <p className="text-[11px] font-medium text-neutral-500 uppercase tracking-wider mb-1.5">
                  Actionable Milestones
                </p>
                <ul className="space-y-1.5 text-xs text-neutral-700">
                  {(item.topics || []).map((m: string, idx: number) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="mt-1 h-1.5 w-1.5 rounded-full bg-neutral-400 shrink-0" />
                      <span>{m}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {item.milestone && (
                <div className="pt-2 border-t border-neutral-100 text-[11px] text-neutral-600 flex items-center gap-1.5">
                  <MapPin className="w-3 h-3 text-neutral-500" />
                  <span className="font-semibold text-neutral-800">Milestone:</span>
                  <span className="truncate">{item.milestone}</span>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Flowchart View */}
      {activeView === "flowchart" && (
        <div className="rounded-xl border border-[#E4E4E7] bg-white p-4 shadow-xs">
          <p className="text-xs text-neutral-500 mb-3 font-mono">
            Roadmap flow visualizer & dependency sequence:
          </p>
          {mermaid?.roadmap_flowchart ? (
            <MermaidDiagram code={mermaid.roadmap_flowchart} theme="neutral" />
          ) : (
            <div className="text-xs text-neutral-400 py-8 text-center font-mono">
              No flowchart diagram generated in plan context.
            </div>
          )}
        </div>
      )}

      {/* Gantt Timeline View */}
      {activeView === "gantt" && (
        <div className="rounded-xl border border-[#E4E4E7] bg-white p-4 shadow-xs">
          <p className="text-xs text-neutral-500 mb-3 font-mono">
            Calendar-aligned weekly effort breakdown:
          </p>
          {mermaid?.gantt ? (
            <MermaidDiagram code={mermaid.gantt} theme="neutral" />
          ) : (
            <div className="text-xs text-neutral-400 py-8 text-center font-mono">
              No Gantt chart generated in plan context.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
