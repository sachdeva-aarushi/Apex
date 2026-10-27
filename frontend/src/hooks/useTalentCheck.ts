import { useMutation, useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { CompanyOption, TalentCheckResult } from "@/types/apex";

export function useTalentCheck() {
  const companiesQuery = useQuery<CompanyOption[], Error>({
    queryKey: ["companies"],
    queryFn: () => api.getCompanies(),
  });

  const checkMutation = useMutation<
    TalentCheckResult,
    Error,
    { profileId: string; companyId: string }
  >({
    mutationFn: ({ profileId, companyId }) => api.runTalentCheck(profileId, companyId),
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
