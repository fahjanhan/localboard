import { supabase } from '../lib/supabase/client';
import type { Profile } from '../lib/types';

export async function getProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single();

  if (error) throw error;
  return data as Profile;
}

export async function updateProfile(
  userId: string,
  updates: {
    display_name?: string;
    bio?: string;
    avatar_url?: string;
  }
): Promise<Profile> {
  const { data, error } = await (supabase
    .from('profiles') as any)
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', userId)
    .select()
    .single();

  if (error) throw error;
  return data as Profile;
}

export async function searchUsers(query: string): Promise<Profile[]> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .or(`username.ilike.%${query}%,display_name.ilike.%${query}%`)
    .limit(20);

  if (error) throw error;
  return (data as Profile[]) || [];
}

export async function getUserPosts(userId: string): Promise<any[]> {
  const { data, error } = await supabase
    .from('posts')
    .select(`
      *,
      profiles:user_id (username, display_name, avatar_url),
      likes (count),
      comments (count)
    `)
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) throw error;

  return (data || []).map((p: any) => ({
    ...p,
    username: p.profiles?.username,
    display_name: p.profiles?.display_name,
    avatar_url: p.profiles?.avatar_url,
    like_count: p.likes?.[0]?.count || 0,
    comment_count: p.comments?.[0]?.count || 0,
    liked_by_user: false,
    distance_meters: 0,
  }));
}
