export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          username: string;
          display_name: string | null;
          avatar_url: string | null;
          bio: string;
          location_enabled: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          username: string;
          display_name?: string | null;
          avatar_url?: string | null;
          bio?: string;
          location_enabled?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          username?: string;
          display_name?: string | null;
          avatar_url?: string | null;
          bio?: string;
          location_enabled?: boolean;
          updated_at?: string;
        };
      };
      boards: {
        Row: {
          id: string;
          name: string;
          description: string;
          icon: string;
          created_at: string;
        };
        Insert: {
          id: string;
          name: string;
          description?: string;
          icon?: string;
          created_at?: string;
        };
        Update: {
          name?: string;
          description?: string;
          icon?: string;
        };
      };
      board_members: {
        Row: {
          board_id: string;
          user_id: string;
          joined_at: string;
        };
        Insert: {
          board_id: string;
          user_id: string;
          joined_at?: string;
        };
        Update: {
          board_id?: string;
          user_id?: string;
        };
      };
      posts: {
        Row: {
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
        };
        Insert: {
          id?: string;
          user_id: string;
          board_id?: string | null;
          content?: string;
          image_url?: string | null;
          category?: string;
          location_name?: string | null;
          visibility_radius_km?: number;
          expires_at?: string | null;
          // Location is set via RPC, not directly
          [key: string]: Json | undefined;
        };
        Update: {
          content?: string;
          image_url?: string | null;
          category?: string;
          location_name?: string | null;
          visibility_radius_km?: number;
          expires_at?: string | null;
          updated_at?: string;
        };
      };
      comments: {
        Row: {
          id: string;
          post_id: string;
          user_id: string;
          content: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          post_id: string;
          user_id: string;
          content: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          content?: string;
          updated_at?: string;
        };
      };
      likes: {
        Row: {
          post_id: string;
          user_id: string;
          created_at: string;
        };
        Insert: {
          post_id: string;
          user_id: string;
          created_at?: string;
        };
        Update: {
          post_id?: string;
          user_id?: string;
        };
      };
      notifications: {
        Row: {
          id: string;
          user_id: string;
          actor_id: string | null;
          type: string;
          post_id: string | null;
          comment_id: string | null;
          read: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          actor_id?: string | null;
          type: string;
          post_id?: string | null;
          comment_id?: string | null;
          read?: boolean;
          created_at?: string;
        };
        Update: {
          read?: boolean;
        };
      };
      reports: {
        Row: {
          id: string;
          reporter_id: string;
          reported_user_id: string | null;
          post_id: string | null;
          comment_id: string | null;
          reason: string;
          details: string;
          status: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          reporter_id: string;
          reported_user_id?: string | null;
          post_id?: string | null;
          comment_id?: string | null;
          reason: string;
          details?: string;
          status?: string;
          created_at?: string;
        };
        Update: {
          status?: string;
        };
      };
    };
    Functions: {
      find_nearby_posts: {
        Args: {
          lat: number;
          lng: number;
          radius_km?: number;
          category_filter?: string;
          board_filter?: string;
          page_offset?: number;
          page_limit?: number;
        };
        Returns: {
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
        }[];
      };
    };
  };
}
