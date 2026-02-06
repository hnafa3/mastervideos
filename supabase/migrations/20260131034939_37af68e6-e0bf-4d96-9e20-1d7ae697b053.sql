-- Create table for storing generated videos
CREATE TABLE public.generated_videos (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  niche TEXT NOT NULL,
  references_used INTEGER DEFAULT 0,
  viral_score INTEGER DEFAULT 0,
  video_url TEXT,
  thumbnail_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.generated_videos ENABLE ROW LEVEL SECURITY;

-- Create policy for public access (since no auth yet)
CREATE POLICY "Allow public read access" 
ON public.generated_videos 
FOR SELECT 
USING (true);

CREATE POLICY "Allow public insert access" 
ON public.generated_videos 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Allow public delete access" 
ON public.generated_videos 
FOR DELETE 
USING (true);