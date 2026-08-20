-- ============================================================
-- LocalBoard - Initial Database Schema
-- Run this in Supabase SQL Editor
-- ============================================================

-- Enable PostGIS
CREATE EXTENSION IF NOT EXISTS postgis WITH SCHEMA extensions;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- PROFILES
-- ============================================================
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT UNIQUE NOT NULL,
  display_name TEXT,
  avatar_url TEXT,
  bio TEXT DEFAULT '',
  location_enabled BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public profiles are viewable by everyone"
  ON public.profiles FOR SELECT
  USING (true);

CREATE POLICY "Users can insert their own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

-- ============================================================
-- BOARDS
-- ============================================================
CREATE TABLE public.boards (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT DEFAULT '',
  icon TEXT DEFAULT '📌',
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

ALTER TABLE public.boards ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Boards are viewable by everyone"
  ON public.boards FOR SELECT
  USING (true);

-- ============================================================
-- BOARD MEMBERS
-- ============================================================
CREATE TABLE public.board_members (
  board_id TEXT REFERENCES public.boards(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  joined_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  PRIMARY KEY (board_id, user_id)
);

ALTER TABLE public.board_members ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Board members are viewable by everyone"
  ON public.board_members FOR SELECT
  USING (true);

CREATE POLICY "Users can join boards"
  ON public.board_members FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can leave boards"
  ON public.board_members FOR DELETE
  USING (auth.uid() = user_id);

-- ============================================================
-- POSTS (with PostGIS geographic location)
-- ============================================================
CREATE TABLE public.posts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  board_id TEXT REFERENCES public.boards(id) ON DELETE SET NULL,
  content TEXT NOT NULL DEFAULT '',
  image_url TEXT,
  category TEXT NOT NULL DEFAULT 'general',
  location_name TEXT,
  visibility_radius_km INTEGER NOT NULL DEFAULT 3,
  expires_at TIMESTAMPTZ,
  location GEOGRAPHY(POINT, 4326) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- Spatial index for fast geographic queries
CREATE INDEX idx_posts_location ON public.posts USING GIST (location);
CREATE INDEX idx_posts_user_id ON public.posts (user_id);
CREATE INDEX idx_posts_board_id ON public.posts (board_id);
CREATE INDEX idx_posts_category ON public.posts (category);
CREATE INDEX idx_posts_created_at ON public.posts (created_at DESC);
CREATE INDEX idx_posts_expires_at ON public.posts (expires_at) WHERE expires_at IS NOT NULL;

ALTER TABLE public.posts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Posts are viewable by everyone"
  ON public.posts FOR SELECT
  USING (true);

CREATE POLICY "Users can create their own posts"
  ON public.posts FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own posts"
  ON public.posts FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own posts"
  ON public.posts FOR DELETE
  USING (auth.uid() = user_id);

-- ============================================================
-- COMMENTS
-- ============================================================
CREATE TABLE public.comments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  post_id UUID REFERENCES public.posts(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

CREATE INDEX idx_comments_post_id ON public.comments (post_id);
CREATE INDEX idx_comments_created_at ON public.comments (created_at DESC);

ALTER TABLE public.comments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Comments are viewable by everyone"
  ON public.comments FOR SELECT
  USING (true);

CREATE POLICY "Users can create their own comments"
  ON public.comments FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own comments"
  ON public.comments FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own comments"
  ON public.comments FOR DELETE
  USING (auth.uid() = user_id);

-- ============================================================
-- LIKES
-- ============================================================
CREATE TABLE public.likes (
  post_id UUID REFERENCES public.posts(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  PRIMARY KEY (post_id, user_id)
);

CREATE INDEX idx_likes_post_id ON public.likes (post_id);
CREATE INDEX idx_likes_user_id ON public.likes (user_id);

ALTER TABLE public.likes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Likes are viewable by everyone"
  ON public.likes FOR SELECT
  USING (true);

CREATE POLICY "Users can like posts"
  ON public.likes FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can unlike posts"
  ON public.likes FOR DELETE
  USING (auth.uid() = user_id);

-- ============================================================
-- NOTIFICATIONS
-- ============================================================
CREATE TABLE public.notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  actor_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  type TEXT NOT NULL,
  post_id UUID REFERENCES public.posts(id) ON DELETE CASCADE,
  comment_id UUID REFERENCES public.comments(id) ON DELETE CASCADE,
  read BOOLEAN DEFAULT false NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

CREATE INDEX idx_notifications_user_id ON public.notifications (user_id);
CREATE INDEX idx_notifications_read ON public.notifications (read) WHERE read = false;
CREATE INDEX idx_notifications_created_at ON public.notifications (created_at DESC);

ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own notifications"
  ON public.notifications FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "System can insert notifications"
  ON public.notifications FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Users can update their own notifications"
  ON public.notifications FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own notifications"
  ON public.notifications FOR DELETE
  USING (auth.uid() = user_id);

-- ============================================================
-- REPORTS
-- ============================================================
CREATE TABLE public.reports (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  reporter_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  reported_user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  post_id UUID REFERENCES public.posts(id) ON DELETE CASCADE,
  comment_id UUID REFERENCES public.comments(id) ON DELETE CASCADE,
  reason TEXT NOT NULL,
  details TEXT DEFAULT '',
  status TEXT DEFAULT 'pending' NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

CREATE INDEX idx_reports_status ON public.reports (status);

ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can create reports"
  ON public.reports FOR INSERT
  WITH CHECK (auth.uid() = reporter_id);

CREATE POLICY "Users can view their own reports"
  ON public.reports FOR SELECT
  USING (auth.uid() = reporter_id);

-- ============================================================
-- FUNCTION: Find nearby posts
-- Uses PostGIS ST_DWithin for efficient geographic filtering
-- ============================================================
CREATE OR REPLACE FUNCTION public.find_nearby_posts(
  lat DOUBLE PRECISION,
  lng DOUBLE PRECISION,
  radius_km INTEGER DEFAULT 3,
  category_filter TEXT DEFAULT NULL,
  board_filter TEXT DEFAULT NULL,
  page_offset INTEGER DEFAULT 0,
  page_limit INTEGER DEFAULT 20
)
RETURNS TABLE (
  id UUID,
  user_id UUID,
  board_id TEXT,
  content TEXT,
  image_url TEXT,
  category TEXT,
  location_name TEXT,
  visibility_radius_km INTEGER,
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ,
  distance_meters DOUBLE PRECISION,
  username TEXT,
  display_name TEXT,
  avatar_url TEXT,
  like_count BIGINT,
  comment_count BIGINT,
  liked_by_user BOOLEAN
)
LANGUAGE plpgsql
STABLE
AS $$
DECLARE
  viewer_point GEOGRAPHY;
BEGIN
  viewer_point := ST_SetSRID(ST_MakePoint(lng, lat), 4326)::GEOGRAPHY;

  RETURN QUERY
  SELECT
    p.id,
    p.user_id,
    p.board_id,
    p.content,
    p.image_url,
    p.category,
    p.location_name,
    p.visibility_radius_km,
    p.expires_at,
    p.created_at,
    p.updated_at,
    ST_Distance(p.location, viewer_point) AS distance_meters,
    pr.username,
    pr.display_name,
    pr.avatar_url,
    COALESCE(lc.like_count, 0) AS like_count,
    COALESCE(cc.comment_count, 0) AS comment_count,
    CASE WHEN ul.user_id IS NOT NULL THEN true ELSE false END AS liked_by_user
  FROM public.posts p
  JOIN public.profiles pr ON pr.id = p.user_id
  LEFT JOIN (
    SELECT likes.post_id, COUNT(*) AS like_count
    FROM public.likes
    GROUP BY likes.post_id
  ) lc ON lc.post_id = p.id
  LEFT JOIN (
    SELECT comments.post_id, COUNT(*) AS comment_count
    FROM public.comments
    GROUP BY comments.post_id
  ) cc ON cc.post_id = p.id
  LEFT JOIN public.likes ul ON ul.post_id = p.id AND ul.user_id = auth.uid()
  WHERE
    ST_DWithin(p.location, viewer_point, radius_km * 1000)
    AND ST_Distance(p.location, viewer_point) <= p.visibility_radius_km * 1000
    AND (p.expires_at IS NULL OR p.expires_at > now())
    AND (category_filter IS NULL OR p.category = category_filter)
    AND (board_filter IS NULL OR p.board_id = board_filter)
    AND p.user_id NOT IN (
      SELECT reported_user_id FROM public.reports
      WHERE reporter_id = auth.uid() AND reported_user_id IS NOT NULL
    )
  ORDER BY p.created_at DESC
  LIMIT page_limit
  OFFSET page_offset;
END;
$$;

-- ============================================================
-- FUNCTION: Create profile on signup (trigger)
-- ============================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, username, display_name)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'username', split_part(NEW.email, '@', 1)),
    COALESCE(NEW.raw_user_meta_data->>'display_name', split_part(NEW.email, '@', 1))
  );
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================================
-- FUNCTION: Create post with PostGIS location
-- ============================================================
CREATE OR REPLACE FUNCTION public.create_post_with_location(
  p_user_id UUID,
  p_content TEXT DEFAULT '',
  p_image_url TEXT DEFAULT NULL,
  p_category TEXT DEFAULT 'general',
  p_board_id TEXT DEFAULT NULL,
  p_location_name TEXT DEFAULT NULL,
  p_visibility_radius_km INTEGER DEFAULT 3,
  p_expires_at TIMESTAMPTZ DEFAULT NULL,
  p_lat DOUBLE PRECISION,
  p_lng DOUBLE PRECISION
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  new_post_id UUID;
BEGIN
  INSERT INTO public.posts (
    user_id, content, image_url, category, board_id,
    location_name, visibility_radius_km, expires_at, location
  ) VALUES (
    p_user_id, p_content, p_image_url, p_category, p_board_id,
    p_location_name, p_visibility_radius_km, p_expires_at,
    ST_SetSRID(ST_MakePoint(p_lng, p_lat), 4326)::GEOGRAPHY
  )
  RETURNING id INTO new_post_id;

  RETURN new_post_id;
END;
$$;

-- ============================================================
-- FUNCTION: Create notification on like/comment
-- ============================================================
CREATE OR REPLACE FUNCTION public.notify_on_like()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  post_owner UUID;
BEGIN
  SELECT user_id INTO post_owner
  FROM public.posts WHERE id = NEW.post_id;

  IF post_owner IS NOT NULL AND post_owner != NEW.user_id THEN
    INSERT INTO public.notifications (user_id, actor_id, type, post_id)
    VALUES (post_owner, NEW.user_id, 'like', NEW.post_id);
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER on_like_created
  AFTER INSERT ON public.likes
  FOR EACH ROW EXECUTE FUNCTION public.notify_on_like();

CREATE OR REPLACE FUNCTION public.notify_on_comment()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  post_owner UUID;
BEGIN
  SELECT user_id INTO post_owner
  FROM public.posts WHERE id = NEW.post_id;

  IF post_owner IS NOT NULL AND post_owner != NEW.user_id THEN
    INSERT INTO public.notifications (user_id, actor_id, type, post_id, comment_id)
    VALUES (post_owner, NEW.user_id, 'comment', NEW.post_id, NEW.id);
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER on_comment_created
  AFTER INSERT ON public.comments
  FOR EACH ROW EXECUTE FUNCTION public.notify_on_comment();

-- ============================================================
-- SEED: Default boards
-- ============================================================
INSERT INTO public.boards (id, name, description, icon) VALUES
  ('community', 'Community', 'General community discussions', '🏘️'),
  ('buy_sell', 'Buy & Sell', 'Buy, sell, and trade items', '🛒'),
  ('events', 'Events', 'Local events and meetups', '🎉'),
  ('lost_found', 'Lost & Found', 'Report lost or found items', '🔍'),
  ('sports', 'Sports', 'Sports and activities', '⚽')
ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- STORAGE BUCKETS (Run in Supabase Dashboard > Storage)
-- ============================================================
-- Create these buckets in the Supabase Dashboard:
-- 1. Bucket: post-images (public)
-- 2. Bucket: avatars (public)
