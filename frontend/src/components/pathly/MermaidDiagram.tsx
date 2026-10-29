"use client";

import React, { useEffect, useId, useState } from "react";
import { Copy, Check, AlertCircle } from "lucide-react";

interface MermaidDiagramProps {
  code: string;
  theme?: "dark" | "default" | "neutral";
  className?: string;
}

export function MermaidDiagram({
  code,
  theme = "neutral",
  className = "",
}: MermaidDiagramProps) {
  const [svgContent, setSvgContent] = useState<string>("");
  const [hasError, setHasError] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const rawId = useId();
  const diagramId = `mermaid-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;

  useEffect(() => {
    let isMounted = true;

    async function renderDiagram() {
      if (!code || !code.trim()) {
        setSvgContent("");
        return;
      }

      try {
        const mermaidModule = await import("mermaid");
        const mermaid = mermaidModule.default;

        mermaid.initialize({
          startOnLoad: false,
          theme: theme === "dark" ? "dark" : "neutral",
          securityLevel: "loose",
          fontFamily: "Inter, system-ui, -apple-system, sans-serif",
          themeVariables:
            theme === "dark"
              ? {
                  darkMode: true,
                  background: "#09090b",
                  primaryColor: "#27272a",
                  primaryTextColor: "#f4f4f5",
                  primaryBorderColor: "#3f3f46",
                  lineColor: "#71717a",
                  secondaryColor: "#18181b",
                  tertiaryColor: "#18181b",
                }
              : {
                  darkMode: false,
                  background: "#ffffff",
                  primaryColor: "#f4f4f5",
                  primaryTextColor: "#141414",
                  primaryBorderColor: "#d4d4d8",
                  lineColor: "#52525b",
                  secondaryColor: "#ffffff",
                  tertiaryColor: "#fafafa",
                  fontFamily: "Inter, system-ui, sans-serif",
                },
        });

        // Unique ID for mermaid render
        const renderId = `${diagramId}-${Math.floor(Math.random() * 100000)}`;
        const { svg } = await mermaid.render(renderId, code.trim());

        if (isMounted) {
          setSvgContent(svg);
          setHasError(false);
        }
      } catch (err) {
        console.warn("Mermaid diagram rendering error:", err);
        if (isMounted) {
          setHasError(true);
        }
      }
    }

    renderDiagram();

    return () => {
      isMounted = false;
    };
  }, [code, diagramId, theme]);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (hasError) {
    return (
      <div className={`my-4 rounded-xl border border-neutral-200 bg-neutral-50 p-4 font-mono text-xs text-neutral-700 ${className}`}>
        <div className="flex items-center justify-between pb-2 mb-2 border-b border-neutral-200 text-neutral-500">
          <span className="flex items-center gap-1.5 font-semibold text-neutral-800">
            <AlertCircle className="w-3.5 h-3.5 text-neutral-600" />
            Diagram Definition
          </span>
          <button
            onClick={handleCopy}
            className="flex items-center gap-1 text-[11px] text-neutral-500 hover:text-black transition-colors"
          >
            {copied ? <Check className="w-3 h-3 text-black" /> : <Copy className="w-3 h-3" />}
            {copied ? "Copied" : "Copy"}
          </button>
        </div>
        <pre className="overflow-x-auto text-[11px] leading-relaxed text-neutral-800 whitespace-pre">
          {code}
        </pre>
      </div>
    );
  }

  return (
    <div className={`relative group my-4 rounded-xl border border-[#E4E4E7] bg-white p-4 shadow-xs overflow-x-auto ${className}`}>
      <div className="absolute top-2.5 right-2.5 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={handleCopy}
          title="Copy Mermaid code"
          className="flex items-center gap-1 px-2 py-1 rounded-md text-[11px] bg-neutral-100 border border-neutral-200 text-neutral-600 hover:text-black hover:bg-neutral-200 transition-colors shadow-xs"
        >
          {copied ? <Check className="w-3 h-3 text-black" /> : <Copy className="w-3 h-3" />}
          {copied ? "Copied" : "Copy code"}
        </button>
      </div>
      <div
        className="flex justify-center [&>svg]:max-w-full [&>svg]:h-auto text-[#141414]"
        dangerouslySetInnerHTML={{ __html: svgContent }}
      />
    </div>
  );
}
