"use client";

import React, { useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { UploadCloud, FileText, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface JDUploadProps {
  onFileSelect: (file: File) => void;
  isLoading?: boolean;
}

export function JDUpload({ onFileSelect, isLoading }: JDUploadProps) {
  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      if (acceptedFiles.length > 0) {
        onFileSelect(acceptedFiles[0]);
      }
    },
    [onFileSelect]
  );

  const { getRootProps, getInputProps, isDragActive, acceptedFiles } = useDropzone({
    onDrop,
    accept: {
      "application/pdf": [".pdf"],
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
      "text/plain": [".txt"],
    },
    maxFiles: 1,
    disabled: isLoading,
  });

  return (
    <div
      {...getRootProps()}
      className={cn(
        "border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all duration-200 flex flex-col items-center justify-center gap-4 bg-slate-900/50 hover:bg-slate-900/80",
        isDragActive
          ? "border-indigo-500 bg-indigo-500/10 scale-[1.01]"
          : "border-slate-800 hover:border-slate-700",
        isLoading && "opacity-60 pointer-events-none"
      )}
    >
      <input {...getInputProps()} />

      <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
        {isLoading ? (
          <Loader2 className="h-7 w-7 animate-spin text-indigo-400" />
        ) : (
          <UploadCloud className="h-7 w-7" />
        )}
      </div>

      <div>
        <h4 className="text-base font-semibold text-white">
          {isLoading
            ? "Analyzing Job Description..."
            : isDragActive
            ? "Drop the JD here"
            : "Upload Job Description"}
        </h4>
        <p className="text-xs text-slate-400 mt-1 max-w-sm">
          Supports PDF, DOCX, or plain text up to 10MB. LangChain extracts categorized skills and culture signals automatically.
        </p>
      </div>

      {acceptedFiles.length > 0 && !isLoading && (
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800 text-xs text-slate-300">
          <FileText className="h-4 w-4 text-indigo-400" />
          <span>{acceptedFiles[0].name}</span>
        </div>
      )}
    </div>
  );
}
