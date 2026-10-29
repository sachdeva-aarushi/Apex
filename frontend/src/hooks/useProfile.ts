import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { CandidateProfile } from "@/types/apex";

export function getStoredProfile(): CandidateProfile | null {
  try {
    if (typeof window === "undefined") return null;
    const raw = localStorage.getItem("apex_profile");
    if (!raw) return null;
    return JSON.parse(raw) as CandidateProfile;
  } catch (err) {
    console.warn("Failed to read apex_profile from localStorage:", err);
    return null;
  }
}

export function getStoredCandidateId(): string | null {
  try {
    if (typeof window === "undefined") return null;
    return localStorage.getItem("apex_candidate_id");
  } catch (err) {
    console.warn("Failed to read apex_candidate_id from localStorage:", err);
    return null;
  }
}

export function useProfile(candidateId: string) {
  const queryClient = useQueryClient();

  const profileQuery = useQuery<CandidateProfile, Error>({
    queryKey: ["profile", candidateId],
    queryFn: () => api.getProfile(candidateId),
    enabled: Boolean(candidateId && candidateId.trim().length > 0),
  });

  const saveProfileMutation = useMutation<CandidateProfile, Error, CandidateProfile>({
    mutationFn: (profile: CandidateProfile) => api.saveProfile(profile),
    onSuccess: (saved) => {
      try {
        localStorage.setItem("apex_profile", JSON.stringify(saved));
        if (saved.candidate_id) {
          localStorage.setItem("apex_candidate_id", saved.candidate_id);
        }
      } catch (err) {
        console.warn("Failed to write profile to localStorage:", err);
      }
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
    onSuccess: (saved) => {
      try {
        localStorage.setItem("apex_profile", JSON.stringify(saved));
        if (saved.candidate_id) {
          localStorage.setItem("apex_candidate_id", saved.candidate_id);
        }
      } catch (err) {
        console.warn("Failed to write profile to localStorage:", err);
      }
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
