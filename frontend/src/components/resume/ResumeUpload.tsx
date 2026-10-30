"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  FileText,
  FileUp,
  ClipboardPaste,
  Loader2,
  AlertCircle,
  X,
  Sparkles,
  ArrowRight,
} from "lucide-react";
import { IllosUploadDropzone } from "@/components/ui/illos-upload-dropzone";
import {
  DropzoneUploadFileList,
  fileKey,
  type QueuedFile,
} from "@/components/ui/halo-dropzone";
import { cn } from "@/lib/utils";

interface ResumeUploadProps {
  onFileSelect: (file: File) => void;
  isLoading?: boolean;
  errorMessage?: string | null;
  onClearError?: () => void;
}

export function ResumeUpload({
  onFileSelect,
  isLoading = false,
  errorMessage = null,
  onClearError,
}: ResumeUploadProps) {
  const [activeTab, setActiveTab] = useState<"upload" | "paste">("upload");
  const [localError, setLocalError] = useState<string | null>(null);
  const [pastedText, setPastedText] = useState("");
  const [queue, setQueue] = useState<QueuedFile[]>([]);

  const activeError = errorMessage || localError;

  const handleFiles = useCallback(
    (files: File[]) => {
      setLocalError(null);
      if (onClearError) onClearError();

      if (files.length === 0) return;
      const file = files[0];

      // Validate size (10MB)
      if (file.size > 10 * 1024 * 1024) {
        setLocalError("File size exceeds 10MB limit. Please upload a smaller resume document.");
        return;
      }

      const stamp = Date.now();
      const newEntry: QueuedFile = {
        id: `${fileKey(file)}-${stamp}`,
        file,
        progress: 25,
        done: false,
      };

      setQueue([newEntry]);
      onFileSelect(file);
    },
    [onFileSelect, onClearError]
  );

  // Animate progress while isLoading is true
  useEffect(() => {
    if (!isLoading) {
      if (queue.length > 0 && !queue[0].done) {
        setQueue((prev) =>
          prev.map((item) => ({ ...item, progress: 100, done: true }))
        );
      }
      return;
    }

    const interval = window.setInterval(() => {
      setQueue((prev) =>
        prev.map((item) => {
          if (item.done) return item;
          const next = Math.min(92, item.progress + 6 + Math.random() * 8);
          return { ...item, progress: next };
        })
      );
    }, 120);

    return () => window.clearInterval(interval);
  }, [isLoading, queue]);

  const handleRemoveQueueItem = useCallback((id: string) => {
    setQueue((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const handlePasteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    if (!pastedText.trim() || pastedText.trim().length < 50) {
      setLocalError("Please paste a comprehensive resume containing at least 50 characters.");
      return;
    }
    if (onClearError) onClearError();

    const file = new File([pastedText], "pasted_resume.txt", { type: "text/plain" });
    const stamp = Date.now();
    setQueue([
      {
        id: `pasted-${stamp}`,
        file,
        progress: 30,
        done: false,
      },
    ]);
    onFileSelect(file);
  };

  const wordCount = pastedText.trim() ? pastedText.trim().split(/\s+/).length : 0;

  return (
    <div className="w-full space-y-3.5">
      {/* Mode Segmented Controls */}
      <div className="flex items-center justify-between gap-3">
        <div className="inline-flex items-center p-1 rounded-xl bg-neutral-100 border border-neutral-200/90 text-xs font-semibold shadow-2xs">
          <button
            type="button"
            onClick={() => setActiveTab("upload")}
            className={cn(
              "flex items-center gap-2 px-3.5 py-1.5 rounded-lg transition-all cursor-pointer",
              activeTab === "upload"
                ? "bg-white text-[#141414] shadow-xs font-bold"
                : "text-neutral-600 hover:text-black"
            )}
          >
            <FileUp className="h-3.5 w-3.5" />
            <span>Upload Document</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("paste")}
            className={cn(
              "flex items-center gap-2 px-3.5 py-1.5 rounded-lg transition-all cursor-pointer",
              activeTab === "paste"
                ? "bg-white text-[#141414] shadow-xs font-bold"
                : "text-neutral-600 hover:text-black"
            )}
          >
            <ClipboardPaste className="h-3.5 w-3.5" />
            <span>Paste Resume Text</span>
          </button>
        </div>

        <div className="hidden sm:flex items-center gap-2 text-xs text-neutral-500 font-medium">
          <Sparkles className="h-3.5 w-3.5 text-[#141414]" />
          <span>Local vector extraction with zero PII retention</span>
        </div>
      </div>

      {/* Validation Error Message */}
      {activeError && (
        <div className="flex items-center justify-between px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm animate-fadeIn">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0 text-red-500" />
            <span>{activeError}</span>
          </div>
          <button
            type="button"
            onClick={() => {
              setLocalError(null);
              if (onClearError) onClearError();
            }}
            className="text-red-500 hover:text-red-700 p-1 rounded-md transition-colors cursor-pointer"
            aria-label="Dismiss error"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Tab 1: Animated Isometric Illos Dropzone */}
      {activeTab === "upload" ? (
        <div className="space-y-3">
          <IllosUploadDropzone
            title="Drop Candidate Resume Document Here"
            description="PDF, DOCX, TXT up to 10MB"
            buttonLabel="Browse resume file"
            accept=".pdf,.docx,.txt,application/pdf,text/plain,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            multiple={false}
            disabled={isLoading}
            isLoading={isLoading}
            onFiles={handleFiles}
          />

          {/* Queued / Active File Progress Row */}
          {queue.length > 0 && (
            <div className="pt-1">
              <DropzoneUploadFileList
                items={queue}
                onRemove={handleRemoveQueueItem}
              />
            </div>
          )}
        </div>
      ) : (
        /* Tab 2: Direct Paste */
        <div className="w-full rounded-2xl border border-neutral-200/90 bg-white p-4 sm:p-5 shadow-2xs space-y-3">
          <div className="flex items-center justify-between text-xs text-neutral-500">
            <span className="font-semibold text-neutral-700">Paste Plain Text Resume</span>
            <div className="flex items-center gap-3">
              <span>{wordCount} words</span>
              <span>{pastedText.length} characters</span>
              {pastedText && (
                <button
                  type="button"
                  onClick={() => setPastedText("")}
                  className="text-neutral-400 hover:text-black font-semibold cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          <textarea
            value={pastedText}
            onChange={(e) => setPastedText(e.target.value)}
            disabled={isLoading}
            placeholder="Paste your plain text resume content here...&#10;&#10;e.g.&#10;Full Name: John Doe&#10;Email: john@example.com&#10;Experience: Senior Full-Stack Engineer with 6+ years React, Go, Kubernetes..."
            rows={8}
            className="w-full rounded-xl border border-neutral-200 bg-neutral-50/50 p-3.5 text-xs text-neutral-900 placeholder:text-neutral-400 focus:bg-white focus:border-neutral-900 focus:outline-none transition-colors resize-y font-mono leading-relaxed"
          />

          <div className="flex items-center justify-between pt-1">
            <span className="text-[11px] text-neutral-400">
              Formatted into structured candidate profile
            </span>
            <button
              type="button"
              disabled={isLoading || !pastedText.trim()}
              onClick={handlePasteSubmit}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#141414] hover:bg-black text-white text-xs font-bold transition-all disabled:opacity-50 cursor-pointer shadow-xs active:scale-95"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-white" />
                  <span>Extracting Profile...</span>
                </>
              ) : (
                <>
                  <span>Extract Profile</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
