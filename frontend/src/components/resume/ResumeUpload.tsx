"use client";

import React, { useCallback, useState } from "react";
import { useDropzone, FileRejection } from "react-dropzone";
import { FileUp, Loader2, CheckCircle2, AlertCircle, X, UploadCloud, FileText } from "lucide-react";
import { cn } from "@/lib/utils";

interface ResumeUploadProps {
  onFileSelect: (file: File) => void;
  isLoading?: boolean;
  errorMessage?: string | null;
  onClearError?: () => void;
}

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

export function ResumeUpload({
  onFileSelect,
  isLoading = false,
  errorMessage = null,
  onClearError,
}: ResumeUploadProps) {
  const [activeTab, setActiveTab] = useState<"upload" | "paste">("upload");
  const [localError, setLocalError] = useState<string | null>(null);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [pastedText, setPastedText] = useState("");

  const activeError = errorMessage || localError;

  const onDrop = useCallback(
    (acceptedFiles: File[], fileRejections: FileRejection[]) => {
      setLocalError(null);
      if (onClearError) onClearError();

      if (fileRejections.length > 0) {
        const rejection = fileRejections[0];
        const error = rejection.errors[0];
        if (error?.code === "file-too-large") {
          setLocalError("File size exceeds 10MB limit. Please upload a smaller file.");
        } else if (error?.code === "file-invalid-type") {
          setLocalError("Unsupported file type. Please upload a PDF, DOCX, or TXT file.");
        } else {
          setLocalError(error?.message || "Invalid file. Please try another file.");
        }
        return;
      }

      if (acceptedFiles.length > 0) {
        const file = acceptedFiles[0];
        setUploadedFileName(file.name);
        onFileSelect(file);
      }
    },
    [onFileSelect, onClearError]
  );

  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
    onDrop,
    accept: {
      "application/pdf": [".pdf"],
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
      "text/plain": [".txt"],
    },
    maxSize: MAX_FILE_SIZE,
    maxFiles: 1,
    disabled: isLoading,
    noClick: false,
    noKeyboard: false,
  });

  const handlePasteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    if (!pastedText.trim() || pastedText.trim().length < 50) {
      setLocalError("Please paste a comprehensive resume containing at least 50 characters.");
      return;
    }
    const file = new File([pastedText], "pasted_resume.txt", { type: "text/plain" });
    setUploadedFileName("pasted_resume.txt");
    onFileSelect(file);
  };

  return (
    <div className="rounded-2xl border border-[#E4E4E7] bg-white p-5 sm:p-6 shadow-xs space-y-4">
      {/* Header & Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E4E4E7] pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-neutral-100 border border-neutral-200/90 flex items-center justify-center text-[#141414] shadow-2xs">
            <FileText className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm sm:text-base font-bold text-[#141414] tracking-tight">
              Upload your resume
            </h3>
            <p className="text-xs text-neutral-500 font-normal">
              Upload a PDF, DOCX, or TXT file to extract structured experience, skills, and insights.
            </p>
          </div>
        </div>

        {/* Mode Selector Tabs */}
        <div className="inline-flex items-center rounded-xl bg-neutral-100 p-1 border border-neutral-200/80 shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab("upload")}
            className={cn(
              "px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer",
              activeTab === "upload"
                ? "bg-[#141414] text-white shadow-2xs"
                : "text-neutral-600 hover:text-black"
            )}
          >
            Upload File
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("paste")}
            className={cn(
              "px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer",
              activeTab === "paste"
                ? "bg-[#141414] text-white shadow-2xs"
                : "text-neutral-600 hover:text-black"
            )}
          >
            Paste Text
          </button>
        </div>
      </div>

      {/* Validation Error Banner */}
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
            className="text-red-500 hover:text-red-700 p-1 rounded-md transition-colors"
            aria-label="Dismiss error"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Tab 1: File Dropzone */}
      {activeTab === "upload" && (
        <div
          {...getRootProps()}
          className={cn(
            "w-full rounded-2xl border-2 border-dashed text-center transition-all duration-200 flex flex-col items-center justify-center p-8 sm:p-12 relative cursor-pointer select-none group",
            isDragActive
              ? "border-neutral-900 bg-neutral-100/70 scale-[1.005]"
              : "border-[#E4E4E7] bg-neutral-50/50 hover:border-neutral-400 hover:bg-neutral-50",
            isLoading && "pointer-events-none opacity-80"
          )}
        >
          <input {...getInputProps()} />

          <div className="w-14 h-14 rounded-2xl bg-neutral-100 border border-neutral-200/90 flex items-center justify-center text-[#141414] shadow-2xs mb-3 group-hover:scale-105 transition-transform duration-200">
            {isLoading ? (
              <Loader2 className="h-6 w-6 animate-spin text-[#141414]" />
            ) : (
              <UploadCloud className="h-6 w-6 text-[#141414]" />
            )}
          </div>

          <h4 className="text-sm sm:text-base font-bold text-[#141414] tracking-tight group-hover:text-black transition-colors">
            {isLoading
              ? "Parsing Resume Sections & Skills..."
              : isDragActive
              ? "Drop your resume here"
              : "Drag and drop your resume here"}
          </h4>

          <p className="text-xs text-neutral-500 mt-1 max-w-md font-normal leading-relaxed">
            {isLoading
              ? "PyMuPDF and LLMs are standardizing competencies and timeline data..."
              : "or click to browse files from your computer"}
          </p>

          <div className="mt-4">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                open();
              }}
              disabled={isLoading}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#141414] hover:bg-black active:bg-neutral-900 text-white text-xs sm:text-sm font-semibold shadow-2xs transition-colors cursor-pointer disabled:opacity-50"
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin text-white" />
              ) : (
                <FileUp className="h-4 w-4 text-white" />
              )}
              <span>{isLoading ? "Processing..." : "Choose File"}</span>
            </button>
          </div>

          <p className="text-[11px] text-neutral-400 mt-3 font-normal">
            Supports PDF and DOCX (Max 10MB)
          </p>

          <div className="flex items-center gap-1.5 mt-2 text-[11px] font-medium text-neutral-600">
            <span className="px-2.5 py-0.5 rounded-full bg-white text-neutral-700 border border-neutral-200/80 shadow-2xs">
              .PDF
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-white text-neutral-700 border border-neutral-200/80 shadow-2xs">
              .DOCX
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-white text-neutral-700 border border-neutral-200/80 shadow-2xs">
              .TXT
            </span>
          </div>

          {uploadedFileName && !isLoading && !activeError && (
            <div className="mt-4 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-neutral-100 border border-neutral-300 text-xs font-semibold text-neutral-900 shadow-2xs animate-fadeIn">
              <CheckCircle2 className="h-3.5 w-3.5 text-neutral-800" />
              <span className="max-w-[200px] truncate">{uploadedFileName}</span>
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Paste Raw Text */}
      {activeTab === "paste" && (
        <form onSubmit={handlePasteSubmit} className="space-y-3">
          <textarea
            rows={7}
            value={pastedText}
            onChange={(e) => setPastedText(e.target.value)}
            disabled={isLoading}
            placeholder="Paste your raw resume text here (Summary, Work Experience, Technical Skills, Education, Projects)..."
            className="w-full rounded-xl border border-[#E4E4E7] bg-neutral-50/50 p-4 text-xs sm:text-sm text-[#141414] placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-400 focus:bg-white transition-all font-mono"
          />

          <div className="flex items-center justify-between text-xs text-neutral-500">
            <span>{pastedText.length} characters</span>
            <button
              type="submit"
              disabled={isLoading || !pastedText.trim()}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#141414] hover:bg-black text-white text-xs sm:text-sm font-semibold shadow-2xs transition-colors cursor-pointer disabled:opacity-50"
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin text-white" />
              ) : (
                <FileUp className="h-4 w-4 text-white" />
              )}
              <span>{isLoading ? "Parsing..." : "Parse Resume Text"}</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
