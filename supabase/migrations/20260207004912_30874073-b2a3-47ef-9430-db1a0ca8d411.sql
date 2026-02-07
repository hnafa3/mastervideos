-- Create subscription plans enum
CREATE TYPE public.subscription_plan AS ENUM ('free', 'pro');

-- Add plan column to profiles with default FREE
ALTER TABLE public.profiles 
ADD COLUMN plan subscription_plan NOT NULL DEFAULT 'free';

-- Add must_change_password column for admin security
ALTER TABLE public.profiles 
ADD COLUMN must_change_password boolean NOT NULL DEFAULT false;

-- Update trigger to set new users as 'approved' by default (removing manual approval)
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (user_id, status, plan, must_change_password)
  VALUES (NEW.id, 'approved', 'free', false);
  
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'user');
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Create admin_credentials table for secure admin login
CREATE TABLE public.admin_credentials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  username text UNIQUE NOT NULL,
  password_hash text NOT NULL,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  must_change_password boolean NOT NULL DEFAULT true,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS on admin_credentials
ALTER TABLE public.admin_credentials ENABLE ROW LEVEL SECURITY;

-- Only admins can view admin credentials
CREATE POLICY "Only admins can view admin credentials"
ON public.admin_credentials
FOR SELECT
USING (has_role(auth.uid(), 'admin'::app_role));

-- Only admins can update admin credentials
CREATE POLICY "Only admins can update admin credentials"
ON public.admin_credentials
FOR UPDATE
USING (has_role(auth.uid(), 'admin'::app_role));

-- Create usage_stats table to track resource consumption
CREATE TABLE public.usage_stats (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  month_year text NOT NULL,
  videos_generated integer NOT NULL DEFAULT 0,
  videos_selected integer NOT NULL DEFAULT 0,
  transcriptions_used integer NOT NULL DEFAULT 0,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE(user_id, month_year)
);

-- Enable RLS on usage_stats
ALTER TABLE public.usage_stats ENABLE ROW LEVEL SECURITY;

-- Users can view their own usage
CREATE POLICY "Users can view their own usage"
ON public.usage_stats
FOR SELECT
USING (auth.uid() = user_id);

-- Users can insert their own usage
CREATE POLICY "Users can insert their own usage"
ON public.usage_stats
FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Users can update their own usage
CREATE POLICY "Users can update their own usage"
ON public.usage_stats
FOR UPDATE
USING (auth.uid() = user_id);

-- Admins can view all usage
CREATE POLICY "Admins can view all usage"
ON public.usage_stats
FOR SELECT
USING (has_role(auth.uid(), 'admin'::app_role));

-- Create plan_limits table for configurable limits
CREATE TABLE public.plan_limits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  plan subscription_plan UNIQUE NOT NULL,
  max_videos_per_project integer NOT NULL,
  max_videos_per_month integer,
  has_seo_complete boolean NOT NULL DEFAULT false,
  has_scheduling boolean NOT NULL DEFAULT false,
  has_advanced_transcription boolean NOT NULL DEFAULT false,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS on plan_limits
ALTER TABLE public.plan_limits ENABLE ROW LEVEL SECURITY;

-- Everyone can view plan limits
CREATE POLICY "Everyone can view plan limits"
ON public.plan_limits
FOR SELECT
USING (true);

-- Only admins can manage plan limits
CREATE POLICY "Admins can manage plan limits"
ON public.plan_limits
FOR ALL
USING (has_role(auth.uid(), 'admin'::app_role));

-- Insert default plan limits
INSERT INTO public.plan_limits (plan, max_videos_per_project, max_videos_per_month, has_seo_complete, has_scheduling, has_advanced_transcription)
VALUES 
  ('free', 3, 5, false, false, false),
  ('pro', 5, null, true, true, true);

-- Update existing profiles to be approved (remove pending status)
UPDATE public.profiles SET status = 'approved' WHERE status = 'pending';