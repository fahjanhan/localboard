import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toggleLike } from '../services/posts';

export function useToggleLike(postId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      userId,
      liked,
    }: {
      userId: string;
      liked: boolean;
    }) => toggleLike(postId, userId, liked),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['nearbyPosts'] });
      queryClient.invalidateQueries({ queryKey: ['post', postId] });
    },
  });
}
