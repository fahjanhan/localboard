import { supabase } from '../lib/supabase/client';

export async function createReport(report: {
  reporter_id: string;
  reported_user_id?: string;
  post_id?: string;
  comment_id?: string;
  reason: string;
  details?: string;
}): Promise<void> {
  const { error } = await supabase.from('reports').insert({
    reporter_id: report.reporter_id,
    reported_user_id: report.reported_user_id || null,
    post_id: report.post_id || null,
    comment_id: report.comment_id || null,
    reason: report.reason,
    details: report.details || '',
  } as any);

  if (error) throw error;
}

export async function blockUser(
  reporterId: string,
  blockedUserId: string
): Promise<void> {
  const { error } = await supabase.from('reports').insert({
    reporter_id: reporterId,
    reported_user_id: blockedUserId,
    reason: 'block',
    details: 'User blocked',
  } as any);

  if (error) throw error;
}
