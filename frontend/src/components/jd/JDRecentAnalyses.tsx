"use client";

import React, { useState } from "react";
import { Clock, FileText, MoreVertical, Eye, Download, Trash2 } from "lucide-react";
import { JDExtraction } from "@/types/apex";

export interface RecentAnalysisItem {
  id: string;
  fileName: string;
  fileType: "pdf" | "docx" | "txt";
  jobTitle: string;
  company: string;
  date: string;
  data: JDExtraction;
}

interface JDRecentAnalysesProps {
  analyses: RecentAnalysisItem[];
  onSelectAnalysis: (data: JDExtraction) => void;
  onDeleteAnalysis?: (id: string) => void;
  onViewAll?: () => void;
}

export function JDRecentAnalyses({
  analyses,
  onSelectAnalysis,
  onDeleteAnalysis,
  onViewAll,
}: JDRecentAnalysesProps) {
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);

  const handleDownloadJSON = (item: RecentAnalysisItem) => {
    const dataStr =
      "data:text/json;charset=utf-8," +
      encodeURIComponent(JSON.stringify(item.data, null, 2));
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute(
      "download",
      `${item.fileName.replace(/\.[^/.]+$/, "")}_apex_analysis.json`
    );
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    setActiveMenuId(null);
  };

  return (
    <div
      id="recent-analyses"
      className="rounded-2xl border border-[#E4E4E7] bg-white p-5 sm:p-6 mt-6 shadow-xs"
    >
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-[#E4E4E7]">
        <div>
          <h3 className="text-sm sm:text-base font-bold text-[#141414] tracking-tight">
            Recent Analyses
          </h3>
          <p className="text-xs text-neutral-500 mt-0.5 font-normal">
            Your previously analyzed job descriptions.
          </p>
        </div>

        {analyses.length > 0 && (
          <button
            type="button"
            onClick={onViewAll}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-neutral-200 bg-neutral-50 hover:bg-neutral-100 text-xs font-semibold text-neutral-700 shadow-2xs transition-colors cursor-pointer"
          >
            <Clock className="h-3.5 w-3.5 text-neutral-500" />
            <span>View All ({analyses.length})</span>
          </button>
        )}
      </div>

      {/* Table Container */}
      <div className="overflow-x-auto mt-2">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#E4E4E7] text-[11px] font-bold uppercase tracking-wider text-neutral-500">
              <th className="py-3 px-3">File Name</th>
              <th className="py-3 px-3">Job Title</th>
              <th className="py-3 px-3">Company</th>
              <th className="py-3 px-3">Date</th>
              <th className="py-3 px-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E4E4E7]">
            {analyses.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="py-10 text-center text-xs text-neutral-400 font-normal"
                >
                  No previous analyses found. Upload a job description above to inspect and track results.
                </td>
              </tr>
            ) : (
              analyses.map((item) => (
                <tr
                  key={item.id}
                  className="hover:bg-neutral-50/70 transition-colors group"
                >
                  {/* File Name */}
                  <td className="py-3 px-3 whitespace-nowrap">
                    <div className="flex items-center gap-2.5">
                      <div className="w-6 h-6 rounded-md bg-neutral-100 border border-neutral-200/90 text-neutral-800 flex items-center justify-center shrink-0 shadow-2xs">
                        <FileText className="h-3.5 w-3.5" />
                      </div>
                      <span className="text-xs sm:text-sm font-semibold text-[#141414] group-hover:text-black transition-colors">
                        {item.fileName}
                      </span>
                    </div>
                  </td>

                  {/* Job Title */}
                  <td className="py-3 px-3 text-xs sm:text-sm text-neutral-700 whitespace-nowrap font-medium">
                    {item.jobTitle}
                  </td>

                  {/* Company */}
                  <td className="py-3 px-3 text-xs sm:text-sm text-neutral-600 whitespace-nowrap font-normal">
                    {item.company || "—"}
                  </td>

                  {/* Date */}
                  <td className="py-3 px-3 text-xs text-neutral-500 whitespace-nowrap font-normal">
                    {item.date}
                  </td>

                  {/* Actions */}
                  <td className="py-3 px-3 text-right whitespace-nowrap">
                    <div className="inline-flex items-center justify-end gap-1.5 relative">
                      <button
                        type="button"
                        onClick={() => onSelectAnalysis(item.data)}
                        className="px-3.5 py-1 rounded-full border border-neutral-200 bg-neutral-50 hover:bg-neutral-100 text-xs font-semibold text-neutral-900 shadow-2xs hover:border-neutral-300 transition-colors cursor-pointer"
                      >
                        View Results
                      </button>

                      <div className="relative">
                        <button
                          type="button"
                          aria-label="More options"
                          onClick={() =>
                            setActiveMenuId(activeMenuId === item.id ? null : item.id)
                          }
                          className="p-1 rounded-md text-neutral-400 hover:text-neutral-800 hover:bg-neutral-100 transition-colors cursor-pointer"
                        >
                          <MoreVertical className="h-4 w-4" />
                        </button>

                        {/* Dropdown Menu */}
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
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
