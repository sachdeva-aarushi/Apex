import { useMutation } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { SkillMatchResult } from "@/types/apex";

export function useSkillMatch() {
  const matchMutation = useMutation<
    SkillMatchResult,
    Error,
    { profileId?: string; jdId?: string }
  >({
    mutationFn: ({ profileId, jdId }) => api.runSkillMatch(profileId, jdId),
  });

  return {
    runMatch: matchMutation.mutateAsync,
    result: matchMutation.data,
    isMatching: matchMutation.isPending,
    error: matchMutation.error,
  };
}
