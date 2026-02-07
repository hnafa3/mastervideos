-- Add was_watched column to track if video was fully viewed
ALTER TABLE public.generated_videos_new 
ADD COLUMN IF NOT EXISTS was_watched boolean DEFAULT false;

-- Update approval_status check constraint to include 'viewed' status
ALTER TABLE public.generated_videos_new 
DROP CONSTRAINT IF EXISTS generated_videos_new_approval_status_check;

ALTER TABLE public.generated_videos_new 
ADD CONSTRAINT generated_videos_new_approval_status_check 
CHECK (approval_status IN ('draft', 'in_review', 'viewed', 'approved', 'rejected'));