import { useQuery, useInfiniteQuery } from '@tanstack/react-query';
import { fetchNearbyPosts, fetchPostById } from '../services/posts';
import type { UserLocation } from '../lib/types';
import type { FeedRadius } from '../constants/radii';

interface UseNearbyPostsParams {
  location: UserLocation | null;
  radius: FeedRadius;
  category?: string;
  boardId?: string;
  enabled?: boolean;
}

export function useNearbyPosts({
  location,
  radius,
  category,
  boardId,
  enabled = true,
}: UseNearbyPostsParams) {
  return useInfiniteQuery({
    queryKey: ['nearbyPosts', location, radius, category, boardId],
    queryFn: ({ pageParam = 0 }) =>
      fetchNearbyPosts({
        location: location!,
        radiusKm: radius,
        category,
        boardId,
        page: pageParam,
      }),
    initialPageParam: 0,
    getNextPageParam: (lastPage: any[], allPages: any[][]) => {
      if (lastPage.length < 20) return undefined;
      return allPages.length;
    },
    enabled: enabled && !!location,
    staleTime: 30000,
  });
}

export function usePost(postId: string) {
  return useQuery({
    queryKey: ['post', postId],
    queryFn: () => fetchPostById(postId),
    enabled: !!postId,
  });
}
