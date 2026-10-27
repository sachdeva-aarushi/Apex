import { useMutation } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { JDExtraction } from "@/types/apex";

export function useJDAnalysis() {
  return useMutation<JDExtraction, Error, File>({
    mutationFn: (file: File) => api.uploadJD(file),
  });
}
