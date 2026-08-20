import { supabase } from '../lib/supabase/client';
import type { Board } from '../lib/types';

export async function fetchBoards(): Promise<Board[]> {
  const { data, error } = await supabase
    .from('boards')
    .select('*')
    .order('name');

  if (error) throw error;
  return (data as Board[]) || [];
}

export async function joinBoard(
  boardId: string,
  userId: string
): Promise<void> {
  const { error } = await supabase
    .from('board_members')
    .insert({ board_id: boardId, user_id: userId } as any);

  if (error) throw error;
}

export async function leaveBoard(
  boardId: string,
  userId: string
): Promise<void> {
  const { error } = await supabase
    .from('board_members')
    .delete()
    .eq('board_id', boardId)
    .eq('user_id', userId);

  if (error) throw error;
}

export async function getUserBoardMemberships(
  userId: string
): Promise<string[]> {
  const { data, error } = await supabase
    .from('board_members')
    .select('board_id')
    .eq('user_id', userId);

  if (error) throw error;
  return ((data as any[]) || []).map((m: any) => m.board_id as string);
}

export async function getBoardMemberCount(
  boardId: string
): Promise<number> {
  const { count, error } = await supabase
    .from('board_members')
    .select('*', { count: 'exact', head: true })
    .eq('board_id', boardId);

  if (error) throw error;
  return count || 0;
}
