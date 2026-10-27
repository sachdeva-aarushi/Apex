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
          ? "border-blue-500 bg-blue-50/50 scale-[1.005]"
          : "border-slate-200/90 hover:border-blue-400 hover:bg-slate-50/50",
        isLoading && "opacity-75 pointer-events-none"
      )}
    >
      <input {...getInputProps()} />

      <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-blue-50 to-indigo-50 border border-blue-100 flex items-center justify-center text-blue-600 shadow-xs group-hover:scale-105 transition-transform duration-300">
        {isLoading ? (
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
        ) : (
          <FileUp className="h-8 w-8" />
        )}
      </div>

      <div className="space-y-1">
        <h4 className="text-base font-bold text-slate-900 group-hover:text-blue-700 transition-colors">
          {isLoading ? "Parsing Resume Sections & Skills..." : "Upload Your Professional Resume"}
        </h4>
        <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
          Upload PDF or DOCX format. PyMuPDF and LLMs extract structured experience, technical competencies, and calculate statistical confidence scores.
        </p>
      </div>

      <div className="flex items-center gap-2 pt-1 text-[11px] text-slate-400">
        <span className="px-2.5 py-1 rounded-md bg-slate-100 text-slate-600 font-medium">.PDF</span>
        <span className="px-2.5 py-1 rounded-md bg-slate-100 text-slate-600 font-medium">.DOCX</span>
      </div>

      {acceptedFiles.length > 0 && !isLoading && (
        <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-blue-50 border border-blue-200 text-xs font-semibold text-blue-700 shadow-xs animate-fadeIn">
          <FileCheck2 className="h-4 w-4 text-blue-600" />
          <span>{acceptedFiles[0].name}</span>
          <Check className="h-3.5 w-3.5 ml-1 text-emerald-600" />
        </div>
      )}
    </div>
  );
}
