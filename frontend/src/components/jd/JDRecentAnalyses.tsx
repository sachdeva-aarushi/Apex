"use client";

import React, { useState } from "react";
import { Clock, FileText, Download, Trash2, ArrowRight, Building2, Search } from "lucide-react";
import { JDExtraction } from "@/types/apex";
import { CompanyLogo } from "@/components/talent-check/CompanyLogo";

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
  const [searchTerm, setSearchTerm] = useState("");

  const handleDownloadJSON = (item: RecentAnalysisItem, e: React.MouseEvent) => {
    e.stopPropagation();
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
  };

  const filtered = analyses.filter((item) => {
    const q = searchTerm.toLowerCase().trim();
    if (!q) return true;
    return (
      item.jobTitle.toLowerCase().includes(q) ||
      item.company.toLowerCase().includes(q) ||
      item.fileName.toLowerCase().includes(q)
    );
  });

  return (
    <div
      id="recent-analyses"
      className="rounded-2xl border border-neutral-200/90 bg-white p-5 sm:p-6 shadow-2xs hover:border-neutral-300 transition-colors"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-neutral-100">
        <div>
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-[#141414]" />
            <h3 className="text-sm sm:text-base font-bold text-[#141414] tracking-tight">
              Previously Parsed Job Descriptions
            </h3>
          </div>
          <p className="text-xs text-neutral-500 mt-0.5 font-normal">
            Locally cached extraction history with zero cloud PII storage.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {analyses.length > 3 && (
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-neutral-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search history..."
                className="pl-8 pr-3 py-1 rounded-full border border-neutral-200 bg-neutral-50 text-xs text-neutral-800 focus:outline-none focus:bg-white focus:border-neutral-900 transition-colors"
              />
            </div>
          )}

          {analyses.length > 0 && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-neutral-200 bg-neutral-100 text-xs font-bold text-neutral-700 shadow-2xs">
              <span>{analyses.length} Available</span>
            </span>
          )}
        </div>
      </div>

      {/* Table Container */}
      <div className="overflow-x-auto mt-2">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-neutral-100 text-[11px] font-bold uppercase tracking-wider text-neutral-400">
              <th className="py-3 px-3">Role & Organization</th>
              <th className="py-3 px-3">Source Document</th>
              <th className="py-3 px-3">Extracted Skills</th>
              <th className="py-3 px-3">Scan Date</th>
              <th className="py-3 px-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {filtered.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="py-12 text-center text-xs text-neutral-400 font-normal"
                >
                  {searchTerm
                    ? `No cached scans matching "${searchTerm}".`
                    : "No previously analyzed job descriptions found. Upload or paste a job posting above to view results here."}
                </td>
              </tr>
            ) : (
              filtered.map((item) => (
                <tr
                  key={item.id}
                  onClick={() => onSelectAnalysis(item.data)}
                  className="hover:bg-neutral-50/80 transition-colors cursor-pointer group"
                >
                  {/* Role & Organization with Real Company Logo */}
                  <td className="py-3.5 px-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-neutral-100 border border-neutral-200/80 flex items-center justify-center p-1.5 shrink-0 shadow-2xs">
                        <CompanyLogo companyId={item.company || "enterprise"} className="w-5 h-5 object-contain" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs sm:text-sm font-bold text-[#141414] group-hover:text-black transition-colors truncate">
                          {item.jobTitle}
                        </p>
                        <p className="text-[11px] text-neutral-500 font-medium truncate">
                          {item.company}
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* Source Document File */}
                  <td className="py-3.5 px-3">
                    <div className="flex items-center gap-1.5">
                      <FileText className="h-3.5 w-3.5 text-neutral-400 shrink-0" />
                      <span className="text-xs text-neutral-700 font-mono truncate max-w-[150px]">
                        {item.fileName}
                      </span>
                    </div>
                  </td>

                  {/* Extracted Skills Count */}
                  <td className="py-3.5 px-3">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-neutral-100 text-neutral-800 border border-neutral-200">
                      {item.data.skills?.length || 0} Skills
                    </span>
                  </td>

                  {/* Scan Date */}
                  <td className="py-3.5 px-3 text-xs text-neutral-500 font-medium">
                    {item.date}
                  </td>

                  {/* Actions */}
                  <td className="py-3.5 px-3 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectAnalysis(item.data);
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#141414] hover:bg-black text-white text-[11px] font-bold transition-all shadow-2xs cursor-pointer"
                      >
                        <span>View</span>
                        <ArrowRight className="h-3 w-3" />
                      </button>

                      <button
                        type="button"
                        onClick={(e) => handleDownloadJSON(item, e)}
                        title="Download JSON"
                        className="p-1.5 rounded-lg border border-neutral-200 bg-white hover:bg-neutral-100 text-neutral-600 transition-colors cursor-pointer"
                      >
                        <Download className="h-3.5 w-3.5" />
                      </button>

                      {onDeleteAnalysis && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteAnalysis(item.id);
                          }}
                          title="Remove from history"
                          className="p-1.5 rounded-lg border border-neutral-200 bg-white hover:bg-red-50 text-neutral-400 hover:text-red-600 hover:border-red-200 transition-colors cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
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
