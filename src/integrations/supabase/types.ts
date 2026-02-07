export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      admin_credentials: {
        Row: {
          created_at: string
          id: string
          must_change_password: boolean
          password_hash: string
          updated_at: string
          user_id: string | null
          username: string
        }
        Insert: {
          created_at?: string
          id?: string
          must_change_password?: boolean
          password_hash: string
          updated_at?: string
          user_id?: string | null
          username: string
        }
        Update: {
          created_at?: string
          id?: string
          must_change_password?: boolean
          password_hash?: string
          updated_at?: string
          user_id?: string | null
          username?: string
        }
        Relationships: []
      }
      api_settings: {
        Row: {
          created_at: string
          current_usage: number | null
          description: string | null
          id: string
          is_active: boolean | null
          key_name: string
          updated_at: string
          usage_limit: number | null
        }
        Insert: {
          created_at?: string
          current_usage?: number | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          key_name: string
          updated_at?: string
          usage_limit?: number | null
        }
        Update: {
          created_at?: string
          current_usage?: number | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          key_name?: string
          updated_at?: string
          usage_limit?: number | null
        }
        Relationships: []
      }
      generated_content: {
        Row: {
          created_at: string
          ctas: string[]
          description: string | null
          hooks: string[]
          id: string
          keywords: string[]
          thumbnail_prompt: string | null
          titles: string[]
          topic: string
          user_id: string
        }
        Insert: {
          created_at?: string
          ctas?: string[]
          description?: string | null
          hooks?: string[]
          id?: string
          keywords?: string[]
          thumbnail_prompt?: string | null
          titles?: string[]
          topic: string
          user_id: string
        }
        Update: {
          created_at?: string
          ctas?: string[]
          description?: string | null
          hooks?: string[]
          id?: string
          keywords?: string[]
          thumbnail_prompt?: string | null
          titles?: string[]
          topic?: string
          user_id?: string
        }
        Relationships: []
      }
      generated_videos: {
        Row: {
          created_at: string
          id: string
          niche: string
          references_used: number | null
          thumbnail_url: string | null
          title: string
          user_id: string | null
          video_url: string | null
          viral_score: number | null
        }
        Insert: {
          created_at?: string
          id?: string
          niche: string
          references_used?: number | null
          thumbnail_url?: string | null
          title: string
          user_id?: string | null
          video_url?: string | null
          viral_score?: number | null
        }
        Update: {
          created_at?: string
          id?: string
          niche?: string
          references_used?: number | null
          thumbnail_url?: string | null
          title?: string
          user_id?: string | null
          video_url?: string | null
          viral_score?: number | null
        }
        Relationships: []
      }
      generated_videos_new: {
        Row: {
          approval_status: string | null
          copywriting: string | null
          created_at: string
          description: string | null
          download_enabled: boolean | null
          generated_at: string | null
          hashtags: string[] | null
          humor_preset: string | null
          id: string
          niche_manual: string | null
          project_id: string
          script: string | null
          seo_keywords: string[] | null
          status: Database["public"]["Enums"]["video_status"]
          target_platform: string | null
          thumbnail_url: string | null
          title: string
          unified_summary: string | null
          updated_at: string
          video_model: string | null
          video_url: string | null
          was_watched: boolean | null
        }
        Insert: {
          approval_status?: string | null
          copywriting?: string | null
          created_at?: string
          description?: string | null
          download_enabled?: boolean | null
          generated_at?: string | null
          hashtags?: string[] | null
          humor_preset?: string | null
          id?: string
          niche_manual?: string | null
          project_id: string
          script?: string | null
          seo_keywords?: string[] | null
          status?: Database["public"]["Enums"]["video_status"]
          target_platform?: string | null
          thumbnail_url?: string | null
          title: string
          unified_summary?: string | null
          updated_at?: string
          video_model?: string | null
          video_url?: string | null
          was_watched?: boolean | null
        }
        Update: {
          approval_status?: string | null
          copywriting?: string | null
          created_at?: string
          description?: string | null
          download_enabled?: boolean | null
          generated_at?: string | null
          hashtags?: string[] | null
          humor_preset?: string | null
          id?: string
          niche_manual?: string | null
          project_id?: string
          script?: string | null
          seo_keywords?: string[] | null
          status?: Database["public"]["Enums"]["video_status"]
          target_platform?: string | null
          thumbnail_url?: string | null
          title?: string
          unified_summary?: string | null
          updated_at?: string
          video_model?: string | null
          video_url?: string | null
          was_watched?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "generated_videos_new_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      niches: {
        Row: {
          created_at: string
          description: string | null
          id: string
          is_active: boolean | null
          keywords: string[] | null
          name: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean | null
          keywords?: string[] | null
          name: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean | null
          keywords?: string[] | null
          name?: string
        }
        Relationships: []
      }
      plan_limits: {
        Row: {
          created_at: string
          has_advanced_transcription: boolean
          has_scheduling: boolean
          has_seo_complete: boolean
          id: string
          max_videos_per_month: number | null
          max_videos_per_project: number
          plan: Database["public"]["Enums"]["subscription_plan"]
        }
        Insert: {
          created_at?: string
          has_advanced_transcription?: boolean
          has_scheduling?: boolean
          has_seo_complete?: boolean
          id?: string
          max_videos_per_month?: number | null
          max_videos_per_project: number
          plan: Database["public"]["Enums"]["subscription_plan"]
        }
        Update: {
          created_at?: string
          has_advanced_transcription?: boolean
          has_scheduling?: boolean
          has_seo_complete?: boolean
          id?: string
          max_videos_per_month?: number | null
          max_videos_per_project?: number
          plan?: Database["public"]["Enums"]["subscription_plan"]
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          full_name: string | null
          id: string
          must_change_password: boolean
          plan: Database["public"]["Enums"]["subscription_plan"]
          status: Database["public"]["Enums"]["user_status"]
          updated_at: string
          user_id: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          full_name?: string | null
          id?: string
          must_change_password?: boolean
          plan?: Database["public"]["Enums"]["subscription_plan"]
          status?: Database["public"]["Enums"]["user_status"]
          updated_at?: string
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          full_name?: string | null
          id?: string
          must_change_password?: boolean
          plan?: Database["public"]["Enums"]["subscription_plan"]
          status?: Database["public"]["Enums"]["user_status"]
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      projects: {
        Row: {
          created_at: string
          id: string
          name: string
          niche: string
          status: Database["public"]["Enums"]["project_status"]
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          name: string
          niche: string
          status?: Database["public"]["Enums"]["project_status"]
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          niche?: string
          status?: Database["public"]["Enums"]["project_status"]
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      schedules: {
        Row: {
          created_at: string
          error_message: string | null
          id: string
          platform: Database["public"]["Enums"]["social_platform"]
          published_at: string | null
          scheduled_at: string
          status: string
          timezone: string
          video_id: string
        }
        Insert: {
          created_at?: string
          error_message?: string | null
          id?: string
          platform: Database["public"]["Enums"]["social_platform"]
          published_at?: string | null
          scheduled_at: string
          status?: string
          timezone?: string
          video_id: string
        }
        Update: {
          created_at?: string
          error_message?: string | null
          id?: string
          platform?: Database["public"]["Enums"]["social_platform"]
          published_at?: string | null
          scheduled_at?: string
          status?: string
          timezone?: string
          video_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "schedules_video_id_fkey"
            columns: ["video_id"]
            isOneToOne: false
            referencedRelation: "generated_videos_new"
            referencedColumns: ["id"]
          },
        ]
      }
      social_credentials: {
        Row: {
          access_token: string | null
          account_name: string | null
          created_at: string
          expires_at: string | null
          id: string
          platform: Database["public"]["Enums"]["social_platform"]
          refresh_token: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          access_token?: string | null
          account_name?: string | null
          created_at?: string
          expires_at?: string | null
          id?: string
          platform: Database["public"]["Enums"]["social_platform"]
          refresh_token?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          access_token?: string | null
          account_name?: string | null
          created_at?: string
          expires_at?: string | null
          id?: string
          platform?: Database["public"]["Enums"]["social_platform"]
          refresh_token?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      source_videos: {
        Row: {
          created_at: string
          engagement_score: number | null
          id: string
          is_selected: boolean | null
          is_top_three: boolean | null
          platform: string | null
          project_id: string
          rank: number | null
          title: string | null
          transcript: string | null
          url: string
          views: number | null
        }
        Insert: {
          created_at?: string
          engagement_score?: number | null
          id?: string
          is_selected?: boolean | null
          is_top_three?: boolean | null
          platform?: string | null
          project_id: string
          rank?: number | null
          title?: string | null
          transcript?: string | null
          url: string
          views?: number | null
        }
        Update: {
          created_at?: string
          engagement_score?: number | null
          id?: string
          is_selected?: boolean | null
          is_top_three?: boolean | null
          platform?: string | null
          project_id?: string
          rank?: number | null
          title?: string | null
          transcript?: string | null
          url?: string
          views?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "source_videos_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      system_logs: {
        Row: {
          action: string
          created_at: string
          details: Json | null
          id: string
          ip_address: string | null
          user_id: string | null
        }
        Insert: {
          action: string
          created_at?: string
          details?: Json | null
          id?: string
          ip_address?: string | null
          user_id?: string | null
        }
        Update: {
          action?: string
          created_at?: string
          details?: Json | null
          id?: string
          ip_address?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      usage_stats: {
        Row: {
          created_at: string
          id: string
          month_year: string
          transcriptions_used: number
          updated_at: string
          user_id: string
          videos_generated: number
          videos_selected: number
        }
        Insert: {
          created_at?: string
          id?: string
          month_year: string
          transcriptions_used?: number
          updated_at?: string
          user_id: string
          videos_generated?: number
          videos_selected?: number
        }
        Update: {
          created_at?: string
          id?: string
          month_year?: string
          transcriptions_used?: number
          updated_at?: string
          user_id?: string
          videos_generated?: number
          videos_selected?: number
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      social_credentials_safe: {
        Row: {
          access_token_masked: string | null
          account_name: string | null
          created_at: string | null
          expires_at: string | null
          id: string | null
          is_connected: boolean | null
          platform: Database["public"]["Enums"]["social_platform"] | null
          refresh_token_masked: string | null
          updated_at: string | null
          user_id: string | null
        }
        Insert: {
          access_token_masked?: never
          account_name?: string | null
          created_at?: string | null
          expires_at?: string | null
          id?: string | null
          is_connected?: never
          platform?: Database["public"]["Enums"]["social_platform"] | null
          refresh_token_masked?: never
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          access_token_masked?: never
          account_name?: string | null
          created_at?: string | null
          expires_at?: string | null
          id?: string | null
          is_connected?: never
          platform?: Database["public"]["Enums"]["social_platform"] | null
          refresh_token_masked?: never
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      decrypt_token: { Args: { encrypted_token: string }; Returns: string }
      encrypt_token: { Args: { token: string }; Returns: string }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_approved: { Args: { _user_id: string }; Returns: boolean }
      log_action: {
        Args: { p_action: string; p_details?: Json }
        Returns: string
      }
      upsert_social_credential: {
        Args: {
          p_access_token: string
          p_account_name?: string
          p_expires_at?: string
          p_platform: Database["public"]["Enums"]["social_platform"]
          p_refresh_token?: string
        }
        Returns: string
      }
    }
    Enums: {
      app_role: "admin" | "user"
      project_status: "draft" | "in_progress" | "completed" | "published"
      social_platform: "youtube" | "tiktok" | "instagram" | "facebook"
      subscription_plan: "free" | "pro"
      user_status: "pending" | "approved" | "rejected" | "blocked"
      video_status: "pending" | "processing" | "completed" | "failed"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "user"],
      project_status: ["draft", "in_progress", "completed", "published"],
      social_platform: ["youtube", "tiktok", "instagram", "facebook"],
      subscription_plan: ["free", "pro"],
      user_status: ["pending", "approved", "rejected", "blocked"],
      video_status: ["pending", "processing", "completed", "failed"],
    },
  },
} as const
