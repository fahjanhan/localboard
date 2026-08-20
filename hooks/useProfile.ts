import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getProfile, updateProfile, getUserPosts } from '../services/profiles';

export function useProfile(userId: string | undefined) {
  return useQuery({
    queryKey: ['profile', userId],
    queryFn: () => getProfile(userId!),
    enabled: !!userId,
  });
}

export function useUpdateProfile(userId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (updates: {
      display_name?: string;
      bio?: string;
      avatar_url?: string;
    }) => updateProfile(userId, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile', userId] });
    },
  });
}

export function useUserPosts(userId: string | undefined) {
  return useQuery({
    queryKey: ['userPosts', userId],
    queryFn: () => getUserPosts(userId!),
    enabled: !!userId,
  });
}
