import { supabase } from '../lib/supabase/client';
import type { Notification } from '../lib/types';

export async function fetchNotifications(
  userId: string,
  page = 0,
  limit = 30
): Promise<Notification[]> {
  const { data, error } = await supabase
    .from('notifications')
    .select(`
      *,
      actor:actor_id (id, username, display_name, avatar_url)
    `)
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .range(page * limit, (page + 1) * limit - 1);

  if (error) throw error;

  return (data || []).map((n: any) => ({
    ...n,
    actor: n.actor,
  })) as Notification[];
}

export async function markNotificationsRead(
  userId: string
): Promise<void> {
  const { error } = await (supabase
    .from('notifications') as any)
    .update({ read: true })
    .eq('user_id', userId)
    .eq('read', false);

  if (error) throw error;
}

export async function getUnreadCount(userId: string): Promise<number> {
  const { count, error } = await supabase
    .from('notifications')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', userId)
    .eq('read', false);

  if (error) throw error;
  return count || 0;
}
