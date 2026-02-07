// Tipos para o sistema de criação de vídeos virais

export type UserStatus = 'pending' | 'approved' | 'rejected' | 'blocked';
export type AppRole = 'admin' | 'user';
export type ProjectStatus = 'draft' | 'in_progress' | 'completed' | 'published';
export type VideoStatus = 'pending' | 'processing' | 'completed' | 'failed';
export type SocialPlatform = 'youtube' | 'tiktok' | 'instagram' | 'facebook';
export type SubscriptionPlan = 'free' | 'pro';

export interface Profile {
  id: string;
  user_id: string;
  full_name: string | null;
  avatar_url: string | null;
  status: UserStatus;
  plan: SubscriptionPlan;
  must_change_password: boolean;
  created_at: string;
  updated_at: string;
}

export interface PlanLimits {
  id: string;
  plan: SubscriptionPlan;
  max_videos_per_project: number;
  max_videos_per_month: number | null;
  has_seo_complete: boolean;
  has_scheduling: boolean;
  has_advanced_transcription: boolean;
  created_at: string;
}

export interface UsageStats {
  id: string;
  user_id: string;
  month_year: string;
  videos_generated: number;
  videos_selected: number;
  transcriptions_used: number;
  created_at: string;
  updated_at: string;
}

export interface UserRole {
  id: string;
  user_id: string;
  role: AppRole;
  created_at: string;
}

export interface Project {
  id: string;
  user_id: string;
  name: string;
  niche: string;
  status: ProjectStatus;
  created_at: string;
  updated_at: string;
}

export interface SourceVideo {
  id: string;
  project_id: string;
  url: string;
  title: string | null;
  platform: string | null;
  views: number | null;
  engagement_score: number | null;
  rank: number | null;
  is_selected: boolean;
  is_top_three: boolean;
  transcript: string | null;
  created_at: string;
}

export interface GeneratedVideo {
  id: string;
  project_id: string;
  title: string;
  description: string | null;
  script: string | null;
  copywriting: string | null;
  seo_keywords: string[];
  hashtags: string[];
  thumbnail_url: string | null;
  video_url: string | null;
  status: VideoStatus;
  unified_summary: string | null;
  created_at: string;
  updated_at: string;
}

export interface Schedule {
  id: string;
  video_id: string;
  platform: SocialPlatform;
  scheduled_at: string;
  timezone: string;
  status: string;
  published_at: string | null;
  error_message: string | null;
  created_at: string;
}

export interface SocialCredential {
  id: string;
  user_id: string;
  platform: SocialPlatform;
  access_token: string | null;
  refresh_token: string | null;
  expires_at: string | null;
  account_name: string | null;
  created_at: string;
  updated_at: string;
}

export interface SystemLog {
  id: string;
  user_id: string | null;
  action: string;
  details: Record<string, unknown> | null;
  ip_address: string | null;
  created_at: string;
}

export interface ApiSetting {
  id: string;
  key_name: string;
  description: string | null;
  is_active: boolean;
  usage_limit: number | null;
  current_usage: number;
  created_at: string;
  updated_at: string;
}

export interface Niche {
  id: string;
  name: string;
  description: string | null;
  keywords: string[];
  is_active: boolean;
  created_at: string;
}

// Tipos para wizard de criação
export interface VideoCreationState {
  step: number;
  projectId: string | null;
  selectedNiche: string | null;
  sourceVideos: SourceVideo[];
  selectedVideos: SourceVideo[];
  topThreeVideos: SourceVideo[];
  unifiedSummary: string | null;
  generatedVideo: GeneratedVideo | null;
}

export type WizardStep = 
  | 'niche-selection'
  | 'video-search'
  | 'video-selection'
  | 'transcription'
  | 'generation';
