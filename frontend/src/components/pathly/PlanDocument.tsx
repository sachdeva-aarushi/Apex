"use client";

import React, { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { MermaidDiagram } from "./MermaidDiagram";
import { getStoredCandidateId } from "@/lib/pathly-api";
import { CheckSquare } from "lucide-react";

interface PlanDocumentProps {
  markdown: string;
  candidateId?: string;
  className?: string;
}

export function PlanDocument({
  markdown,
  candidateId,
  className = "",
}: PlanDocumentProps) {
  const effectiveCandidateId = candidateId || getStoredCandidateId();
  const storageKey = `apex_pathly_checklist_${effectiveCandidateId}`;

  const [checkedMap, setCheckedMap] = useState<Record<string, boolean>>({});

  useEffect(() => {
    try {
      const stored = localStorage.getItem(storageKey);
      if (stored) {
        setCheckedMap(JSON.parse(stored));
      }
    } catch {
      // ignore storage error
    }
  }, [storageKey]);

  const toggleCheck = (itemKey: string) => {
    setCheckedMap((prev) => {
      const updated = { ...prev, [itemKey]: !prev[itemKey] };
      try {
        localStorage.setItem(storageKey, JSON.stringify(updated));
      } catch {
        // ignore storage error
      }
      return updated;
    });
  };

  return (
    <div className={`text-[#141414] ${className}`}>
      <div className="flex items-center justify-between pb-3 mb-6 border-b border-[#E4E4E7] text-xs text-neutral-500">
        <span className="flex items-center gap-1.5 font-medium text-[#141414]">
          <CheckSquare className="w-4 h-4 text-neutral-800" />
          Interactive Plan Document
        </span>
        <span className="font-mono text-neutral-400">
          Syncs with local checklist ({Object.values(checkedMap).filter(Boolean).length} completed)
        </span>
      </div>

      <div className="prose prose-neutral max-w-none prose-headings:font-semibold prose-headings:text-[#141414] prose-h1:text-2xl prose-h2:text-xl prose-h2:border-b prose-h2:border-[#E4E4E7] prose-h2:pb-2 prose-h2:mt-8 prose-h3:text-base prose-p:text-sm prose-p:leading-relaxed prose-p:text-neutral-700 prose-li:text-sm prose-li:text-neutral-700 prose-strong:text-black">
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          components={{
            code({ node, inline, className: codeClass, children, ...props }: any) {
              const match = /language-(\w+)/.exec(codeClass || "");
              const lang = match ? match[1] : "";
              const content = String(children).replace(/\n$/, "");

              if (!inline && lang === "mermaid") {
                return <MermaidDiagram code={content} theme="neutral" />;
              }

              if (inline) {
                return (
                  <code
                    className="rounded bg-neutral-100 px-1.5 py-0.5 font-mono text-xs text-neutral-900 border border-neutral-200"
                    {...props}
                  >
                    {children}
                  </code>
                );
              }

              return (
                <pre className="overflow-x-auto rounded-xl border border-[#E4E4E7] bg-neutral-50 p-4 font-mono text-xs text-neutral-800">
                  <code className={codeClass} {...props}>
                    {children}
                  </code>
                </pre>
              );
            },
            table({ children }) {
              return (
                <div className="my-5 overflow-x-auto rounded-xl border border-[#E4E4E7] bg-white shadow-xs">
                  <table className="min-w-full divide-y divide-[#E4E4E7] text-xs">
                    {children}
                  </table>
                </div>
              );
            },
            thead({ children }) {
              return <thead className="bg-neutral-50 text-neutral-800 font-semibold">{children}</thead>;
            },
            th({ children }) {
              return (
                <th className="px-4 py-3 text-left font-semibold text-[#141414] tracking-tight">
                  {children}
                </th>
              );
            },
            td({ children }) {
              return (
                <td className="px-4 py-2.5 text-neutral-700 border-t border-[#E4E4E7] font-mono text-xs">
                  {children}
                </td>
              );
            },
            li({ children, node }: any) {
              // Interactive checkbox for GFM task lists
              const rawText = String(node?.children?.[0]?.value || "");
              return (
                <li className="my-1.5 flex items-start gap-2 list-none">
                  <input
                    type="checkbox"
                    className="mt-1 h-3.5 w-3.5 rounded border-neutral-300 text-black focus:ring-black cursor-pointer accent-black"
                    checked={Boolean(checkedMap[rawText])}
                    onChange={() => toggleCheck(rawText)}
                  />
                  <span className={checkedMap[rawText] ? "line-through text-neutral-400" : "text-neutral-800"}>
                    {children}
                  </span>
                </li>
              );
            },
          }}
        >
          {markdown}
        </ReactMarkdown>
      </div>
    </div>
  );
}
