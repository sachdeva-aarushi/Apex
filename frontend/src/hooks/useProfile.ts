import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { CandidateProfile } from "@/types/apex";

export function useProfile(candidateId: string) {
  const queryClient = useQueryClient();

  const profileQuery = useQuery<CandidateProfile, Error>({
    queryKey: ["profile", candidateId],
    queryFn: () => api.getProfile(candidateId),
    enabled: Boolean(candidateId),
  });

  const saveProfileMutation = useMutation<CandidateProfile, Error, CandidateProfile>({
    mutationFn: (profile: CandidateProfile) => api.saveProfile(profile),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["profile", candidateId] });
      queryClient.invalidateQueries({ queryKey: ["bestFit", candidateId] });
    },
  });

  const updateProfileMutation = useMutation<
    CandidateProfile,
    Error,
    { profileId: string; profile: CandidateProfile }
  >({
    mutationFn: ({ profileId, profile }) => api.updateProfile(profileId, profile),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["profile", candidateId] });
      queryClient.invalidateQueries({ queryKey: ["bestFit", candidateId] });
    },
  });

  return {
    profile: profileQuery.data,
    isLoading: profileQuery.isLoading,
    isError: profileQuery.isError,
    error: profileQuery.error,
    saveProfile: saveProfileMutation.mutateAsync,
    isSaving: saveProfileMutation.isPending,
    updateProfile: updateProfileMutation.mutateAsync,
    isUpdating: updateProfileMutation.isPending,
  };
}
