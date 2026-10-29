import { useMutation, useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { BestFitRanking, CulturePreferences, Skill } from "@/types/apex";

interface RunBestFitArgs {
  candidateSkills: Skill[];
  culturePreferences: CulturePreferences;
}

export function useBestFit(candidateId?: string) {
  const getQuery = useQuery<BestFitRanking[], Error>({
    queryKey: ["bestFit", candidateId],
    queryFn: () => api.getBestFitRankings(candidateId!),
    enabled: Boolean(candidateId && candidateId.trim().length > 0),
  });

  const postMutation = useMutation<BestFitRanking[], Error, RunBestFitArgs>({
    mutationFn: ({ candidateSkills, culturePreferences }) =>
      api.runBestFit(candidateSkills, culturePreferences),
  });

  const rankings = postMutation.data || getQuery.data || [];
  const isLoading = getQuery.isLoading;
  const isRunning = postMutation.isPending;
  const error = postMutation.error || getQuery.error;

  const runBestFit = (
    skills: Skill[],
    prefs: CulturePreferences
  ): Promise<BestFitRanking[]> =>
    postMutation.mutateAsync({
      candidateSkills: skills,
      culturePreferences: prefs,
    });

  return {
    rankings,
    isLoading,
    runBestFit,
    isRunning,
    error,
  };
}
