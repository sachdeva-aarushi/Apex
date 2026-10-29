"use client";

import React, { useState } from "react";
import { Clock, FileText, MoreVertical, Eye, Download, Trash2, CheckCircle2 } from "lucide-react";
import { ResumeExtraction } from "@/types/apex";

export interface RecentResumeItem {
  id: string;
  fileName: string;
  date: string;
  data: ResumeExtraction;
}

interface ResumeRecentListProps {
  analyses: RecentResumeItem[];
  onSelectAnalysis: (data: ResumeExtraction) => void;
  onDeleteAnalysis?: (id: string) => void;
}

export function ResumeRecentList({
  analyses,
  onSelectAnalysis,
  onDeleteAnalysis,
}: ResumeRecentListProps) {
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);

  const handleDownloadJSON = (item: RecentResumeItem) => {
    const dataStr =
      "data:text/json;charset=utf-8," +
      encodeURIComponent(JSON.stringify(item.data, null, 2));
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute(
      "download",
      `${item.fileName.replace(/\.[^/.]+$/, "")}_extracted_profile.json`
    );
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    setActiveMenuId(null);
  };

  return (
    <div className="rounded-2xl border border-[#E4E4E7] bg-white p-5 shadow-xs">
      <div className="flex items-center justify-between pb-3 border-b border-[#E4E4E7]">
        <div>
          <h3 className="text-sm sm:text-base font-bold text-[#141414] tracking-tight">
            Recent Analyses
          </h3>
          <p className="text-xs text-neutral-500 font-normal">
            Your recently analyzed resumes.
          </p>
        </div>

        {analyses.length > 0 && (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border border-neutral-200 bg-neutral-50 text-[11px] font-semibold text-neutral-700 shadow-2xs">
            <Clock className="h-3 w-3 text-neutral-500" />
            <span>{analyses.length}</span>
          </span>
        )}
      </div>

      <div className="pt-3">
        {analyses.length === 0 ? (
          <div className="py-6 text-center text-xs text-neutral-400 font-normal">
            No recent analyses yet. Upload a resume to parse and view results.
          </div>
        ) : (
          <div className="space-y-2">
            {analyses.map((item) => (
              <div
                key={item.id}
                className="p-3 rounded-xl border border-neutral-200/90 bg-neutral-50/50 hover:bg-neutral-50 flex items-center justify-between gap-2 transition-colors"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-7 h-7 rounded-lg bg-white border border-neutral-200 flex items-center justify-center text-[#141414] shrink-0 shadow-2xs">
                    <FileText className="h-3.5 w-3.5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#141414] truncate">
                      {item.fileName}
                    </p>
                    <p className="text-[10px] text-neutral-400">{item.date}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 relative">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white border border-neutral-200 text-[10px] font-semibold text-neutral-700">
                    <CheckCircle2 className="h-2.5 w-2.5 text-neutral-700" />
                    Completed
                  </span>

                  <button
                    type="button"
                    onClick={() => onSelectAnalysis(item.data)}
                    className="px-2.5 py-1 rounded-full border border-neutral-200 bg-white hover:bg-neutral-100 text-[11px] font-semibold text-[#141414] transition-colors cursor-pointer shadow-2xs"
                  >
                    View
                  </button>

                  <div className="relative">
                    <button
                      type="button"
                      aria-label="More options"
                      onClick={() =>
                        setActiveMenuId(activeMenuId === item.id ? null : item.id)
                      }
                      className="p-1 rounded-md text-neutral-400 hover:text-neutral-800 transition-colors cursor-pointer"
                    >
                      <MoreVertical className="h-3.5 w-3.5" />
                    </button>

                    {activeMenuId === item.id && (
                      <>
                        <div
                          className="fixed inset-0 z-30"
                          onClick={() => setActiveMenuId(null)}
                        />
                        <div className="absolute right-0 top-full mt-1 w-44 rounded-xl border border-neutral-200 bg-white shadow-xl py-1 z-40 text-left animate-fadeIn">
                          <button
                            type="button"
                            onClick={() => {
                              onSelectAnalysis(item.data);
                              setActiveMenuId(null);
                            }}
                            className="w-full px-3 py-1.5 text-xs text-neutral-700 hover:bg-neutral-100 flex items-center gap-2 cursor-pointer font-medium"
                          >
                            <Eye className="h-3.5 w-3.5 text-neutral-500" />
                            <span>View Details</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDownloadJSON(item)}
                            className="w-full px-3 py-1.5 text-xs text-neutral-700 hover:bg-neutral-100 flex items-center gap-2 cursor-pointer font-medium"
                          >
                            <Download className="h-3.5 w-3.5 text-neutral-500" />
                            <span>Download JSON</span>
                          </button>
                          {onDeleteAnalysis && (
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteAnalysis(item.id);
                                setActiveMenuId(null);
                              }}
                              className="w-full px-3 py-1.5 text-xs text-red-600 hover:bg-red-50 flex items-center gap-2 border-t border-neutral-100 cursor-pointer font-medium"
                            >
                              <Trash2 className="h-3.5 w-3.5 text-red-500" />
                              <span>Remove from history</span>
                            </button>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

