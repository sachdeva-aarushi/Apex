"use client";

import React, { useCallback, useState } from "react";
import { useDropzone, FileRejection } from "react-dropzone";
import { FileUp, Loader2, CheckCircle2, AlertCircle, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface JDUploadProps {
  onFileSelect: (file: File) => void;
  isLoading?: boolean;
  errorMessage?: string | null;
  onClearError?: () => void;
}

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

export function JDUpload({
  onFileSelect,
  isLoading = false,
  errorMessage = null,
  onClearError,
}: JDUploadProps) {
  const [localError, setLocalError] = useState<string | null>(null);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);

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

  return (
    <div className="w-full space-y-3">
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
            className="text-red-500 hover:text-red-700 p-1 rounded-md transition-colors"
            aria-label="Dismiss error"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Main Upload Dropzone */}
      <div
        {...getRootProps()}
        className={cn(
          "w-full rounded-2xl border-2 border-dashed text-center transition-all duration-200 flex flex-col items-center justify-center p-8 sm:p-12 relative cursor-pointer select-none shadow-xs group",
          isDragActive
            ? "border-neutral-900 bg-neutral-100/70 scale-[1.005]"
            : "border-[#E4E4E7] bg-white hover:border-neutral-400 hover:bg-neutral-50/50",
          isLoading && "pointer-events-none opacity-80"
        )}
      >
        <input {...getInputProps()} />

        {/* Upload Icon: Neutral monochrome rounded container */}
        <div className="w-14 h-14 rounded-2xl bg-neutral-100 border border-neutral-200/90 flex items-center justify-center text-[#141414] shadow-2xs mb-3 group-hover:scale-105 transition-transform duration-200">
          {isLoading ? (
            <Loader2 className="h-6 w-6 animate-spin text-[#141414]" />
          ) : (
            <FileUp className="h-6 w-6 text-[#141414]" />
          )}
        </div>

        {/* Heading & Subtitles */}
        <h3 className="text-sm sm:text-base font-bold text-[#141414] tracking-tight group-hover:text-black transition-colors">
          {isLoading ? "Analyzing Job Description..." : "Upload Job Description"}
        </h3>

        <p className="text-xs text-neutral-500 mt-1 max-w-md font-normal leading-relaxed">
          {isLoading
            ? "Extracting skills, experience prerequisites, and culture signals..."
            : isDragActive
            ? "Drop your job description file here"
            : "Drag and drop a file here, or click to browse"}
        </p>

        <p className="text-[11px] text-neutral-400 mt-0.5 font-normal">
          Supports PDF, DOCX, or TXT files (up to 10MB)
        </p>

        {/* Black & White Choose File Button */}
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

        {/* Format Badges (Monochrome) */}
        <div className="flex items-center gap-1.5 mt-4 text-[11px] font-medium text-neutral-600">
          <span className="px-2.5 py-0.5 rounded-full bg-neutral-100 text-neutral-700 border border-neutral-200/80">
            .PDF
          </span>
          <span className="px-2.5 py-0.5 rounded-full bg-neutral-100 text-neutral-700 border border-neutral-200/80">
            .DOCX
          </span>
          <span className="px-2.5 py-0.5 rounded-full bg-neutral-100 text-neutral-700 border border-neutral-200/80">
            .TXT
          </span>
        </div>

        {/* Active file indicator if just selected */}
        {uploadedFileName && !isLoading && !activeError && (
          <div className="mt-4 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-neutral-100 border border-neutral-300 text-xs font-semibold text-neutral-900 shadow-2xs animate-fadeIn">
            <CheckCircle2 className="h-3.5 w-3.5 text-neutral-800" />
            <span className="max-w-[200px] truncate">{uploadedFileName}</span>
          </div>
        )}
      </div>
    </div>
  );
}
