import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { BestFitRanking } from "@/types/apex";

export function useBestFit(candidateId: string) {
  return useQuery<BestFitRanking[], Error>({
    queryKey: ["bestFit", candidateId],
    queryFn: () => api.getBestFitRankings(candidateId),
    enabled: Boolean(candidateId),
  });
}
