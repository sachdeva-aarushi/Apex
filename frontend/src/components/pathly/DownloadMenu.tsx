"use client";

import React, { useState } from "react";
import { Download, FileText, FileDown, Loader2 } from "lucide-react";
import { PathlyMermaid } from "@/lib/pathly-api";
import { MermaidDiagram } from "./MermaidDiagram";

interface DownloadMenuProps {
  markdown?: string;
  mermaid?: PathlyMermaid;
  disabled?: boolean;
  className?: string;
}

export function DownloadMenu({
  markdown,
  mermaid,
  disabled = false,
  className = "",
}: DownloadMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isExportingPDF, setIsExportingPDF] = useState(false);

  const currentDate = new Date().toISOString().split("T")[0];

  // 1. Download Markdown Blob
  const handleDownloadMarkdown = () => {
    if (!markdown) return;
    try {
      const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `pathly-roadmap-${currentDate}.md`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      setIsOpen(false);
    } catch (err) {
      console.error("Failed to download markdown:", err);
    }
  };

  // 2. Download PDF via html2pdf.js with hidden print container & light theme
  const handleDownloadPDF = async () => {
    if (!markdown) return;
    setIsExportingPDF(true);

    try {
      const html2pdfModule = await import("html2pdf.js");
      const html2pdf = (html2pdfModule.default || html2pdfModule) as any;

      const printContainer = document.getElementById("pathly-print-container");
      if (!printContainer) {
        throw new Error("Print container not found in DOM.");
      }

      await new Promise((resolve) => setTimeout(resolve, 800));

      const opt = {
        margin: [10, 10, 10, 10] as [number, number, number, number],
        filename: `pathly-career-plan-${currentDate}.pdf`,
        image: { type: "jpeg" as const, quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true, logging: false },
        jsPDF: { unit: "mm" as const, format: "a4" as const, orientation: "portrait" as const },
        pagebreak: { mode: ["avoid-all", "css", "legacy"], avoid: [".mermaid", "table", "pre"] },
      };

      await html2pdf().set(opt).from(printContainer).save();
    } catch (err) {
      console.error("Failed to generate PDF roadmap:", err);
      alert("Failed to generate PDF. You can download the markdown version instead.");
    } finally {
      setIsExportingPDF(false);
      setIsOpen(false);
    }
  };

  return (
    <div className={`relative inline-block text-left ${className}`}>
      <button
        type="button"
        disabled={disabled || isExportingPDF}
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E4E4E7] bg-white text-xs font-medium text-[#141414] hover:bg-neutral-50 hover:border-black/30 transition-all shadow-xs disabled:cursor-not-allowed disabled:opacity-40"
      >
        {isExportingPDF ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
        ) : (
          <Download className="w-3.5 h-3.5" />
        )}
        <span>Export Plan</span>
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute right-0 mt-1.5 w-48 rounded-xl border border-[#E4E4E7] bg-white p-1 shadow-lg z-50 animate-in fade-in-0 zoom-in-95">
            <button
              onClick={handleDownloadMarkdown}
              className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium text-neutral-700 hover:bg-neutral-100 hover:text-black transition-colors"
            >
              <FileText className="w-4 h-4 text-neutral-500" />
              <div className="text-left">
                <div>Markdown (.md)</div>
                <div className="text-[10px] text-neutral-400">Raw formatted plan</div>
              </div>
            </button>

            <button
              onClick={handleDownloadPDF}
              disabled={isExportingPDF}
              className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium text-neutral-700 hover:bg-neutral-100 hover:text-black transition-colors disabled:opacity-50"
            >
              <FileDown className="w-4 h-4 text-neutral-500" />
              <div className="text-left">
                <div>PDF Document</div>
                <div className="text-[10px] text-neutral-400">A4 printable format</div>
              </div>
            </button>
          </div>
        </>
      )}

      {/* Hidden print container for high-fidelity A4 light-theme PDF generation */}
      {markdown && (
        <div
          id="pathly-print-container"
          style={{ display: "none" }}
          className="p-8 bg-white text-black font-sans text-sm space-y-6"
        >
          <div className="border-b-2 border-black pb-4 mb-6">
            <h1 className="text-2xl font-bold tracking-tight">Pathly Career & Preparation Plan</h1>
            <p className="text-xs text-neutral-500 mt-1">
              Generated by APEX Pathly Intelligence System &bull; {currentDate}
            </p>
          </div>

          <div className="whitespace-pre-wrap text-xs leading-relaxed">
            {markdown}
          </div>

          {mermaid?.roadmap_flowchart && (
            <div className="my-6">
              <h3 className="font-bold text-sm mb-2">Roadmap Flowchart</h3>
              <MermaidDiagram code={mermaid.roadmap_flowchart} theme="neutral" />
            </div>
          )}

          {mermaid?.gantt && (
            <div className="my-6">
              <h3 className="font-bold text-sm mb-2">Weekly Schedule Gantt</h3>
              <MermaidDiagram code={mermaid.gantt} theme="neutral" />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
