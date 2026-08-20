import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  fetchBoards,
  joinBoard,
  leaveBoard,
  getUserBoardMemberships,
} from '../services/boards';

export function useBoards() {
  return useQuery({
    queryKey: ['boards'],
    queryFn: fetchBoards,
    staleTime: 60000,
  });
}

export function useBoardMemberships(userId: string | undefined) {
  return useQuery({
    queryKey: ['boardMemberships', userId],
    queryFn: () => getUserBoardMemberships(userId!),
    enabled: !!userId,
  });
}

export function useJoinBoard(userId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (boardId: string) => joinBoard(boardId, userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['boardMemberships'] });
    },
  });
}

export function useLeaveBoard(userId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (boardId: string) => leaveBoard(boardId, userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['boardMemberships'] });
    },
  });
}
