import { supabase } from '../lib/supabase/client';
import type { PostWithAuthor, UserLocation } from '../lib/types';

interface FetchNearbyPostsParams {
  location: UserLocation;
  radiusKm: number;
  category?: string;
  boardId?: string;
  page?: number;
  limit?: number;
}

export async function fetchNearbyPosts({
  location,
  radiusKm,
  category,
  boardId,
  page = 0,
  limit = 20,
}: FetchNearbyPostsParams): Promise<PostWithAuthor[]> {
  const { data, error } = await supabase.rpc('find_nearby_posts' as any, {
    lat: location.latitude,
    lng: location.longitude,
    radius_km: radiusKm,
    category_filter: category || null,
    board_filter: boardId || null,
    page_offset: page * limit,
    page_limit: limit,
  } as any);

  if (error) throw error;
  return (data as PostWithAuthor[]) || [];
}

export async function fetchPostById(postId: string): Promise<PostWithAuthor | null> {
  const { data, error } = await supabase
    .from('posts')
    .select(`
      *,
      profiles:user_id (username, display_name, avatar_url),
      likes (count),
      comments (count)
    `)
    .eq('id', postId)
    .single();

  if (error) throw error;
  if (!data) return null;

  const { profiles, likes, comments, ...post } = data as any;

  return {
    ...post,
    username: profiles?.username || '',
    display_name: profiles?.display_name,
    avatar_url: profiles?.avatar_url,
    like_count: likes?.[0]?.count || 0,
    comment_count: comments?.[0]?.count || 0,
    liked_by_user: false,
    distance_meters: 0,
  };
}

export async function createPost(post: {
  user_id: string;
  content: string;
  image_url?: string | null;
  category: string;
  board_id?: string | null;
  location_name?: string | null;
  visibility_radius_km: number;
  expires_at?: string | null;
  latitude: number;
  longitude: number;
}): Promise<any> {
  const { data, error } = await supabase.rpc('create_post_with_location' as any, {
    p_user_id: post.user_id,
    p_content: post.content,
    p_image_url: post.image_url || null,
    p_category: post.category,
    p_board_id: post.board_id || null,
    p_location_name: post.location_name || null,
    p_visibility_radius_km: post.visibility_radius_km,
    p_expires_at: post.expires_at || null,
    p_lat: post.latitude,
    p_lng: post.longitude,
  } as any);

  if (error) throw error;
  return data;
}

export async function deletePost(postId: string): Promise<void> {
  const { error } = await supabase.from('posts').delete().eq('id', postId);
  if (error) throw error;
}

export async function toggleLike(
  postId: string,
  userId: string,
  liked: boolean
): Promise<void> {
  if (liked) {
    const { error } = await supabase
      .from('likes')
      .delete()
      .eq('post_id', postId)
      .eq('user_id', userId);
    if (error) throw error;
  } else {
    const { error } = await supabase
      .from('likes')
      .insert({ post_id: postId, user_id: userId } as any);
    if (error) throw error;
  }
}

export async function fetchComments(postId: string): Promise<any[]> {
  const { data, error } = await supabase
    .from('comments')
    .select(`
      *,
      profiles:user_id (username, display_name, avatar_url)
    `)
    .eq('post_id', postId)
    .order('created_at', { ascending: true });

  if (error) throw error;

  return (data || []).map((c: any) => ({
    ...c,
    username: c.profiles?.username,
    display_name: c.profiles?.display_name,
    avatar_url: c.profiles?.avatar_url,
  }));
}

export async function createComment(
  postId: string,
  userId: string,
  content: string
): Promise<any> {
  const { data, error } = await supabase
    .from('comments')
    .insert({ post_id: postId, user_id: userId, content } as any)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteComment(commentId: string): Promise<void> {
  const { error } = await supabase.from('comments').delete().eq('id', commentId);
  if (error) throw error;
}
