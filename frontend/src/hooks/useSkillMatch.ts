import { useMutation } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Skill, SkillMatchResult } from "@/types/apex";

export function useSkillMatch() {
  const matchMutation = useMutation<
    SkillMatchResult,
    Error,
    { candidateSkills: Skill[]; jdSkills: Skill[]; candidateId: string }
  >({
    mutationFn: ({ candidateSkills, jdSkills, candidateId }) =>
      api.runSkillMatch(candidateSkills, jdSkills, candidateId),
  });

  return {
    runMatch: matchMutation.mutateAsync,
    result: matchMutation.data,
    isMatching: matchMutation.isPending,
    error: matchMutation.error,
  };
}
