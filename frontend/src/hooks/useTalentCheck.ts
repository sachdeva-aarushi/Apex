import { useMutation, useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import {
  CompanyOption,
  CulturePreferences,
  Skill,
  TalentCheckResult,
} from "@/types/apex";

interface RunTalentCheckArgs {
  profileId: string;
  companyId: string;
  candidateSkills: Skill[];
  culturePreferences: CulturePreferences;
}

export function useTalentCheck() {
  const companiesQuery = useQuery<CompanyOption[], Error>({
    queryKey: ["companies"],
    queryFn: () => api.getCompanies(),
  });

  const checkMutation = useMutation<TalentCheckResult, Error, RunTalentCheckArgs>({
    mutationFn: ({ profileId, companyId, candidateSkills, culturePreferences }) =>
      api.runTalentCheck(
        profileId,
        companyId,
        candidateSkills,
        culturePreferences
      ),
  });

  return {
    companies: companiesQuery.data || [],
    isLoadingCompanies: companiesQuery.isLoading,
    runTalentCheck: checkMutation.mutateAsync,
    result: checkMutation.data,
    isEvaluating: checkMutation.isPending,
    error: checkMutation.error,
  };
}
