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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      achievement_attachments: {
        Row: {
          achievement_id: string
          created_at: string
          id: string
          is_current: boolean
          kind: string
          mime_type: string
          original_name: string
          size_bytes: number
          storage_path: string
          uploaded_by: string
        }
        Insert: {
          achievement_id: string
          created_at?: string
          id?: string
          is_current?: boolean
          kind: string
          mime_type: string
          original_name: string
          size_bytes: number
          storage_path: string
          uploaded_by?: string
        }
        Update: {
          achievement_id?: string
          created_at?: string
          id?: string
          is_current?: boolean
          kind?: string
          mime_type?: string
          original_name?: string
          size_bytes?: number
          storage_path?: string
          uploaded_by?: string
        }
        Relationships: [
          {
            foreignKeyName: "achievement_attachments_achievement_id_fkey"
            columns: ["achievement_id"]
            isOneToOne: false
            referencedRelation: "achievements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "achievement_attachments_uploaded_by_fkey"
            columns: ["uploaded_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      achievement_photo_consents: {
        Row: {
          achievement_id: string
          consent: boolean
          student_id: string
          updated_at: string
        }
        Insert: {
          achievement_id: string
          consent?: boolean
          student_id: string
          updated_at?: string
        }
        Update: {
          achievement_id?: string
          consent?: boolean
          student_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "achievement_photo_consents_achievement_id_fkey"
            columns: ["achievement_id"]
            isOneToOne: true
            referencedRelation: "achievements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "achievement_photo_consents_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "student_profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      achievement_reviews: {
        Row: {
          achievement_id: string
          created_at: string
          id: string
          new_status: string
          notes: string | null
          previous_status: string
          reviewer_id: string
        }
        Insert: {
          achievement_id: string
          created_at?: string
          id?: string
          new_status: string
          notes?: string | null
          previous_status: string
          reviewer_id: string
        }
        Update: {
          achievement_id?: string
          created_at?: string
          id?: string
          new_status?: string
          notes?: string | null
          previous_status?: string
          reviewer_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "achievement_reviews_achievement_id_fkey"
            columns: ["achievement_id"]
            isOneToOne: false
            referencedRelation: "achievements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "achievement_reviews_reviewer_id_fkey"
            columns: ["reviewer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      achievement_revisions: {
        Row: {
          achievement_id: string
          id: string
          revision_number: number
          snapshot: Json
          submitted_at: string
          submitted_by: string
        }
        Insert: {
          achievement_id: string
          id?: string
          revision_number: number
          snapshot: Json
          submitted_at?: string
          submitted_by: string
        }
        Update: {
          achievement_id?: string
          id?: string
          revision_number?: number
          snapshot?: Json
          submitted_at?: string
          submitted_by?: string
        }
        Relationships: [
          {
            foreignKeyName: "achievement_revisions_achievement_id_fkey"
            columns: ["achievement_id"]
            isOneToOne: false
            referencedRelation: "achievements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "achievement_revisions_submitted_by_fkey"
            columns: ["submitted_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      achievements: {
        Row: {
          achievement_date: string
          category: string
          created_at: string
          description: string
          event_name: string
          id: string
          level: string
          location: string
          organizer: string
          quote: string | null
          supervisor_name: string | null
          achievement_type: string | null
          academic_year: string | null
          assignment_letter_number: string | null
          assignment_letter_date: string | null
          participation_type: string | null
          group_members: string[]
          rank_description: string
          result_category: string
          skpi_points: number | null
          skpi_rule_version: string | null
          status: string
          student_id: string
          submitted_at: string | null
          title: string
          updated_at: string
        }
        Insert: {
          achievement_date: string
          category: string
          created_at?: string
          description: string
          event_name: string
          id?: string
          level: string
          location: string
          organizer: string
          quote?: string | null
          supervisor_name?: string | null
          achievement_type?: string | null
          academic_year?: string | null
          assignment_letter_number?: string | null
          assignment_letter_date?: string | null
          participation_type?: string | null
          group_members?: string[]
          rank_description: string
          result_category: string
          skpi_points?: number | null
          skpi_rule_version?: string | null
          status?: string
          student_id?: string
          submitted_at?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          achievement_date?: string
          category?: string
          created_at?: string
          description?: string
          event_name?: string
          id?: string
          level?: string
          location?: string
          organizer?: string
          quote?: string | null
          supervisor_name?: string | null
          achievement_type?: string | null
          academic_year?: string | null
          assignment_letter_number?: string | null
          assignment_letter_date?: string | null
          participation_type?: string | null
          group_members?: string[]
          rank_description?: string
          result_category?: string
          skpi_points?: number | null
          skpi_rule_version?: string | null
          status?: string
          student_id?: string
          submitted_at?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "achievements_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "student_profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      competition_publication_events: {
        Row: {
          action: string
          actor_id: string
          competition_id: string
          created_at: string
          id: string
          new_deadline_at: string | null
          old_deadline_at: string | null
        }
        Insert: {
          action: string
          actor_id: string
          competition_id: string
          created_at?: string
          id?: string
          new_deadline_at?: string | null
          old_deadline_at?: string | null
        }
        Update: {
          action?: string
          actor_id?: string
          competition_id?: string
          created_at?: string
          id?: string
          new_deadline_at?: string | null
          old_deadline_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "competition_publication_events_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "competition_publication_events_competition_id_fkey"
            columns: ["competition_id"]
            isOneToOne: false
            referencedRelation: "competitions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "competition_publication_events_competition_id_fkey"
            columns: ["competition_id"]
            isOneToOne: false
            referencedRelation: "published_competitions"
            referencedColumns: ["id"]
          },
        ]
      }
      competition_submission_reviews: {
        Row: {
          created_at: string
          decision: string
          id: string
          notes: string | null
          reviewer_id: string
          submission_id: string
        }
        Insert: {
          created_at?: string
          decision: string
          id?: string
          notes?: string | null
          reviewer_id: string
          submission_id: string
        }
        Update: {
          created_at?: string
          decision?: string
          id?: string
          notes?: string | null
          reviewer_id?: string
          submission_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "competition_submission_reviews_reviewer_id_fkey"
            columns: ["reviewer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "competition_submission_reviews_submission_id_fkey"
            columns: ["submission_id"]
            isOneToOne: false
            referencedRelation: "competition_submissions"
            referencedColumns: ["id"]
          },
        ]
      }
      competition_submissions: {
        Row: {
          category: string
          created_at: string
          deadline_at: string
          description: string
          email_verified_at: string | null
          id: string
          institution_name: string | null
          official_link: string
          poster_path: string | null
          requirements: string | null
          status: string
          submitter_email: string
          submitter_name: string
          submitter_origin: string
          title: string
        }
        Insert: {
          category: string
          created_at?: string
          deadline_at: string
          description: string
          email_verified_at?: string | null
          id?: string
          institution_name?: string | null
          official_link: string
          requirements?: string | null
          status?: string
          submitter_email: string
          submitter_name: string
          submitter_origin: string
          title: string
        }
        Update: {
          category?: string
          created_at?: string
          deadline_at?: string
          description?: string
          email_verified_at?: string | null
          id?: string
          institution_name?: string | null
          official_link?: string
          poster_path?: string | null
          requirements?: string | null
          status?: string
          submitter_email?: string
          submitter_name?: string
          submitter_origin?: string
          title?: string
        }
        Relationships: []
      }
      competitions: {
        Row: {
          category: string
          created_at: string
          created_by: string
          deadline_at: string
          description: string
          id: string
          official_link: string | null
          organizer: string
          published_at: string | null
          published_until: string | null
          status: string
          submission_id: string | null
          title: string
          updated_at: string
        }
        Insert: {
          category: string
          created_at?: string
          created_by?: string
          deadline_at: string
          description: string
          id?: string
          official_link?: string | null
          organizer: string
          published_at?: string | null
          published_until?: string | null
          status?: string
          submission_id?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          category?: string
          created_at?: string
          created_by?: string
          deadline_at?: string
          description?: string
          id?: string
          official_link?: string | null
          organizer?: string
          published_at?: string | null
          published_until?: string | null
          status?: string
          submission_id?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "competitions_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "competitions_submission_id_fkey"
            columns: ["submission_id"]
            isOneToOne: true
            referencedRelation: "competition_submissions"
            referencedColumns: ["id"]
          },
        ]
      }
      news_articles: {
        Row: {
          achievement_id: string
          award: string
          body: string
          category: string
          created_at: string
          created_by: string
          event_name: string
          id: string
          level: string
          photo_attachment_id: string | null
          photo_credit: string | null
          public_entry_year: number | null
          public_program_study: string
          public_student_name: string
          published_at: string | null
          published_by: string | null
          quote: string | null
          status: string
          title: string
          updated_at: string
        }
        Insert: {
          achievement_id: string
          award: string
          body: string
          category: string
          created_at?: string
          created_by?: string
          event_name: string
          id?: string
          level: string
          photo_attachment_id?: string | null
          photo_credit?: string | null
          public_entry_year?: number | null
          public_program_study: string
          public_student_name: string
          published_at?: string | null
          published_by?: string | null
          quote?: string | null
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          achievement_id?: string
          award?: string
          body?: string
          category?: string
          created_at?: string
          created_by?: string
          event_name?: string
          id?: string
          level?: string
          photo_attachment_id?: string | null
          photo_credit?: string | null
          public_entry_year?: number | null
          public_program_study?: string
          public_student_name?: string
          published_at?: string | null
          published_by?: string | null
          quote?: string | null
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "news_articles_achievement_id_fkey"
            columns: ["achievement_id"]
            isOneToOne: true
            referencedRelation: "achievements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "news_articles_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "news_articles_photo_attachment_id_achievement_id_fkey"
            columns: ["photo_attachment_id", "achievement_id"]
            isOneToOne: false
            referencedRelation: "achievement_attachments"
            referencedColumns: ["id", "achievement_id"]
          },
          {
            foreignKeyName: "news_articles_published_by_fkey"
            columns: ["published_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          full_name: string
          phone: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          full_name: string
          phone?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          full_name?: string
          phone?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      staff_roles: {
        Row: {
          active: boolean
          granted_at: string
          granted_by: string | null
          role: string
          user_id: string
        }
        Insert: {
          active?: boolean
          granted_at?: string
          granted_by?: string | null
          role: string
          user_id: string
        }
        Update: {
          active?: boolean
          granted_at?: string
          granted_by?: string | null
          role?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "staff_roles_granted_by_fkey"
            columns: ["granted_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "staff_roles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      student_profiles: {
        Row: {
          entry_year: number
          notify_reviews: boolean
          notify_competitions: boolean
          notify_deadlines: boolean
          nim: string
          program_study: string
          user_id: string
        }
        Insert: {
          entry_year: number
          nim: string
          program_study: string
          user_id: string
        }
        Update: {
          entry_year?: number
          notify_reviews?: boolean
          notify_competitions?: boolean
          notify_deadlines?: boolean
          nim?: string
          program_study?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "student_profiles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
    }
    Views: {
      published_competitions: {
        Row: {
          category: string | null
          deadline_at: string | null
          description: string | null
          id: string | null
          official_link: string | null
          organizer: string | null
          published_at: string | null
          poster_path: string | null
          title: string | null
        }
        Insert: {
          category?: string | null
          deadline_at?: string | null
          description?: string | null
          id?: string | null
          official_link?: string | null
          organizer?: string | null
          published_at?: string | null
          poster_path?: string | null
          title?: string | null
        }
        Update: {
          category?: string | null
          deadline_at?: string | null
          description?: string | null
          id?: string | null
          official_link?: string | null
          organizer?: string | null
          published_at?: string | null
          poster_path?: string | null
          title?: string | null
        }
        Relationships: []
      }
      published_news: {
        Row: {
          award: string | null
          body: string | null
          category: string | null
          event_name: string | null
          id: string | null
          level: string | null
          photo_available: boolean | null
          photo_credit: string | null
          public_entry_year: number | null
          public_program_study: string | null
          public_student_name: string | null
          published_at: string | null
          quote: string | null
          student_photo_available: boolean | null
          title: string | null
        }
        Insert: {
          award?: string | null
          body?: string | null
          category?: string | null
          event_name?: string | null
          id?: string | null
          level?: string | null
          photo_available?: never
          photo_credit?: string | null
          public_entry_year?: number | null
          public_program_study?: string | null
          public_student_name?: string | null
          published_at?: string | null
          quote?: string | null
          title?: string | null
        }
        Update: {
          award?: string | null
          body?: string | null
          category?: string | null
          event_name?: string | null
          id?: string | null
          level?: string | null
          photo_available?: never
          photo_credit?: string | null
          public_entry_year?: number | null
          public_program_study?: string | null
          public_student_name?: string | null
          published_at?: string | null
          quote?: string | null
          title?: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      submit_achievement_with_files: {
        Args: { p_id: string; p_files: Json; p_use_photo_as_news_cover?: boolean }
        Returns: undefined
      }
      update_my_student_profile: {
        Args: { p_user_id: string; p_full_name: string; p_program_study: string; p_entry_year: number; p_phone: string }
        Returns: { user_id: string; full_name: string; phone: string | null; nim: string; program_study: string; entry_year: number }[]
      }
      admin_statistics: { Args: never; Returns: Json }
      admin_approve_and_publish_competition: {
        Args: { p_id: string; p_poster_path: string }
        Returns: string
      }
      admin_set_competition_poster: {
        Args: { p_id: string; p_poster_path: string }
        Returns: undefined
      }
      admin_list_accounts: {
        Args: { p_query?: string }
        Returns: {
          user_id: string
          email: string
          full_name: string | null
          nim: string | null
          program_study: string | null
          email_confirmed: boolean
          blocked: boolean
          staff_role: string | null
          staff_active: boolean | null
          administrator_id: string | null
          created_at: string
          total_count: number
        }[]
      }
      admin_set_account_blocked: {
        Args: { p_user_id: string; p_blocked: boolean }
        Returns: undefined
      }
      admin_make_staff: {
        Args: { p_user_id: string; p_administrator_id: string }
        Returns: undefined
      }
      admin_demote_staff: {
        Args: { p_user_id: string; p_action: "to_staff" | "deactivate" }
        Returns: undefined
      }
      admin_create_published_competition: {
        Args: { p_title: string; p_category: string; p_organizer: string; p_description: string; p_deadline_at: string; p_official_link: string | null; p_poster_path: string }
        Returns: string
      }
      admin_publish_achievement_news: {
        Args: { p_achievement_id: string; p_title: string; p_category: string; p_body: string; p_entry_year: number; p_photo_attachment_id: string | null }
        Returns: string
      }
      admin_set_published_news_photo: {
        Args: { p_achievement_id: string; p_photo_attachment_id: string | null }
        Returns: string
      }
      create_staff_with_administrator_id: {
        Args: { p_id: string; p_role: string; p_user_id: string }
        Returns: undefined
      }
      publish_competition: { Args: { p_id: string }; Returns: undefined }
      publish_news: {
        Args: { p_id: string; p_photo_attachment_id?: string }
        Returns: undefined
      }
      review_achievement: {
        Args: {
          p_decision: string
          p_id: string
          p_notes?: string
          p_result?: string
        }
        Returns: undefined
      }
      review_competition_submission: {
        Args: { p_decision: string; p_id: string; p_notes?: string }
        Returns: undefined
      }
      server_find_staff_by_administrator_id: {
        Args: { p_id: string }
        Returns: string
      }
      server_issue_competition_challenge: {
        Args: {
          p_challenge_id: string
          p_code_hmac: string
          p_draft_id: string
          p_email: string
          p_payload: Json
        }
        Returns: undefined
      }
      server_verify_competition_challenge: {
        Args: { p_candidate_hmac: string; p_challenge_id: string }
        Returns: string
      }
      set_competition_deadline: {
        Args: { p_deadline_at: string; p_id: string }
        Returns: undefined
      }
      set_achievement_photo_consent: {
        Args: { p_achievement_id: string; p_consent: boolean }
        Returns: undefined
      }
      set_staff_administrator_id: {
        Args: { p_id: string; p_user_id: string }
        Returns: undefined
      }
      set_staff_role: {
        Args: { p_active: boolean; p_role: string; p_user_id: string }
        Returns: undefined
      }
      submit_achievement: { Args: { p_id: string }; Returns: undefined }
      wita_end_of_day: { Args: { p_date: string }; Returns: string }
      withdraw_competition: { Args: { p_id: string }; Returns: undefined }
      withdraw_news: { Args: { p_id: string }; Returns: undefined }
    }
    Enums: {
      [_ in never]: never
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
