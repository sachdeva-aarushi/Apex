"use client";

import React, { useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { FileUp, FileCheck2, Loader2, Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface ResumeUploadProps {
  onFileSelect: (file: File) => void;
  isLoading?: boolean;
}

export function ResumeUpload({ onFileSelect, isLoading }: ResumeUploadProps) {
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
        "border-2 border-dashed rounded-3xl p-10 text-center cursor-pointer transition-all duration-300 flex flex-col items-center justify-center gap-4 bg-white shadow-xs relative overflow-hidden group",
        isDragActive
          ? "border-neutral-900 bg-neutral-100/60 scale-[1.005]"
          : "border-[#E4E4E7] hover:border-neutral-400 hover:bg-neutral-50/50",
        isLoading && "opacity-75 pointer-events-none"
      )}
    >
      <input {...getInputProps()} />

      <div className="w-14 h-14 rounded-2xl bg-neutral-100 border border-neutral-200/80 flex items-center justify-center text-[#141414] shadow-2xs group-hover:scale-105 transition-transform duration-300">
        {isLoading ? (
          <Loader2 className="h-6 w-6 animate-spin text-[#141414]" />
        ) : (
          <FileUp className="h-6 w-6" />
        )}
      </div>

      <div className="space-y-1">
        <h4 className="text-sm font-bold text-[#141414] group-hover:text-black transition-colors">
          {isLoading ? "Parsing Resume Sections & Skills..." : "Upload Your Professional Resume"}
        </h4>
        <p className="text-xs text-neutral-500 max-w-md mx-auto leading-relaxed font-normal">
          Upload PDF or DOCX format. PyMuPDF and LLMs extract structured experience, technical competencies, and calculate statistical confidence scores.
        </p>
      </div>

      <div className="flex items-center gap-2 pt-1 text-[11px] text-neutral-400">
        <span className="px-2.5 py-0.5 rounded-full bg-neutral-100 text-neutral-700 font-medium">.PDF</span>
        <span className="px-2.5 py-0.5 rounded-full bg-neutral-100 text-neutral-700 font-medium">.DOCX</span>
      </div>

      {acceptedFiles.length > 0 && !isLoading && (
        <div className="flex items-center gap-2 px-3.5 py-2 rounded-full bg-neutral-100 border border-neutral-300 text-xs font-semibold text-neutral-900 shadow-2xs animate-fadeIn">
          <FileCheck2 className="h-4 w-4 text-neutral-800" />
          <span>{acceptedFiles[0].name}</span>
          <Check className="h-3.5 w-3.5 ml-1 text-neutral-900" />
        </div>
      )}
    </div>
  );
}
