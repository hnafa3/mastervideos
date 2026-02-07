-- Add humor_preset column to generated_videos_new
ALTER TABLE public.generated_videos_new
ADD COLUMN IF NOT EXISTS humor_preset TEXT DEFAULT 'neutral' CHECK (humor_preset IN ('neutral', 'educational', 'meme'));