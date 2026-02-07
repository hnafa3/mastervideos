-- Add new columns to generated_videos_new table for PRD requirements
ALTER TABLE public.generated_videos_new 
ADD COLUMN IF NOT EXISTS niche_manual text,
ADD COLUMN IF NOT EXISTS video_model text,
ADD COLUMN IF NOT EXISTS approval_status text DEFAULT 'draft' CHECK (approval_status IN ('draft', 'in_review', 'approved', 'rejected')),
ADD COLUMN IF NOT EXISTS download_enabled boolean DEFAULT true,
ADD COLUMN IF NOT EXISTS generated_at timestamp with time zone,
ADD COLUMN IF NOT EXISTS target_platform text CHECK (target_platform IN ('youtube_shorts', 'youtube_long', 'tiktok_viral', 'tiktok_story', 'instagram_reels', 'instagram_feed', 'instagram_stories', 'facebook_feed', 'facebook_shorts'));

-- Create index for approval_status for faster queries
CREATE INDEX IF NOT EXISTS idx_generated_videos_approval_status ON public.generated_videos_new(approval_status);

-- Create index for target_platform
CREATE INDEX IF NOT EXISTS idx_generated_videos_target_platform ON public.generated_videos_new(target_platform);