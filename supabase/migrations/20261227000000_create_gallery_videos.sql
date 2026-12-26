-- YouTube video gallery entries (managed from the admin dashboard, embedded on the public Gallery page)
CREATE TABLE IF NOT EXISTS public.gallery_videos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL CHECK (char_length(btrim(title)) BETWEEN 1 AND 160),
  description text CHECK (description IS NULL OR char_length(description) <= 1000),
  youtube_url text NOT NULL,
  youtube_id text NOT NULL CHECK (youtube_id ~ '^[A-Za-z0-9_-]{11}$'),
  category text NOT NULL DEFAULT 'other' CHECK (category IN ('vlog', 'travel', 'tutorial', 'event', 'other')),
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_gallery_videos_youtube_id ON public.gallery_videos(youtube_id);
CREATE INDEX IF NOT EXISTS idx_gallery_videos_status_sort ON public.gallery_videos(status, sort_order);
CREATE INDEX IF NOT EXISTS idx_gallery_videos_user_id ON public.gallery_videos(user_id);

ALTER TABLE public.gallery_videos ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "gallery_videos_select_published" ON public.gallery_videos;
CREATE POLICY "gallery_videos_select_published" ON public.gallery_videos
  FOR SELECT USING (status = 'published');

DROP POLICY IF EXISTS "gallery_videos_manage_authenticated" ON public.gallery_videos;
CREATE POLICY "gallery_videos_manage_authenticated" ON public.gallery_videos
  FOR ALL TO authenticated
  USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');

DROP TRIGGER IF EXISTS gallery_videos_updated_at ON public.gallery_videos;
CREATE TRIGGER gallery_videos_updated_at
  BEFORE UPDATE ON public.gallery_videos
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

GRANT SELECT ON public.gallery_videos TO anon;
GRANT ALL ON public.gallery_videos TO authenticated;
GRANT ALL ON public.gallery_videos TO service_role;

DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.gallery_videos;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;
