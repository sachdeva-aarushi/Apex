import { useMutation } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { ResumeExtraction } from "@/types/apex";

export function useResumeParser() {
  return useMutation<ResumeExtraction, Error, File>({
    mutationFn: (file: File) => api.uploadResume(file),
  });
}
