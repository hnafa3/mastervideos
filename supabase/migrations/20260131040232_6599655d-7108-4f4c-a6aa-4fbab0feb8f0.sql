-- Add user_id column to generated_videos table
ALTER TABLE public.generated_videos 
ADD COLUMN user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;

-- Drop existing permissive policies
DROP POLICY IF EXISTS "Allow public delete access" ON public.generated_videos;
DROP POLICY IF EXISTS "Allow public insert access" ON public.generated_videos;
DROP POLICY IF EXISTS "Allow public read access" ON public.generated_videos;

-- Create secure RLS policies for authenticated users only
CREATE POLICY "Users can view their own videos" 
ON public.generated_videos 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own videos" 
ON public.generated_videos 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own videos" 
ON public.generated_videos 
FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own videos" 
ON public.generated_videos 
FOR DELETE 
USING (auth.uid() = user_id);