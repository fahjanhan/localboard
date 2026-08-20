export interface PostWithAuthor {
  id: string;
  user_id: string;
  board_id: string | null;
  content: string;
  image_url: string | null;
  category: string;
  location_name: string | null;
  visibility_radius_km: number;
  expires_at: string | null;
  created_at: string;
  updated_at: string;
  distance_meters: number;
  username: string;
  display_name: string | null;
  avatar_url: string | null;
  like_count: number;
  comment_count: number;
  liked_by_user: boolean;
}

export interface Profile {
  id: string;
  username: string;
  display_name: string | null;
  avatar_url: string | null;
  bio: string;
  location_enabled: boolean;
  created_at: string;
  updated_at: string;
}

export interface Board {
  id: string;
  name: string;
  description: string;
  icon: string;
  created_at: string;
}

export interface BoardMember {
  board_id: string;
  user_id: string;
  joined_at: string;
}

export interface Comment {
  id: string;
  post_id: string;
  user_id: string;
  content: string;
  created_at: string;
  updated_at: string;
  username?: string;
  display_name?: string |  null;
  avatar_url?: string | null;
}

export interface Notification {
  id: string;
  user_id: string;
  actor_id: string | null;
  type: string;
  post_id: string | null;
  comment_id: string | null;
  read: boolean;
  created_at: string;
  actor?: Profile;
  post?: { id: string; content: string };
}

export interface Report {
  id: string;
  reporter_id: string;
  reported_user_id: string | null;
  post_id: string | null;
  comment_id: string | null;
  reason: string;
  details: string;
  status: string;
  created_at: string;
}

export interface UserLocation {
  latitude: number;
  longitude: number;
}

export type PostCategory =
  | 'general'
  | 'question'
  | 'recommendation'
  | 'buy_sell'
  | 'lost_found'
  | 'events'
  | 'community'
  | 'food'
  | 'jobs'
  | 'sports';
