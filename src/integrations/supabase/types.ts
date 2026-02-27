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
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      auto_reply_settings: {
        Row: {
          auto_reply_negative: boolean | null
          auto_reply_positive: boolean | null
          created_at: string | null
          enabled: boolean | null
          id: string
          reply_tone: string | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          auto_reply_negative?: boolean | null
          auto_reply_positive?: boolean | null
          created_at?: string | null
          enabled?: boolean | null
          id?: string
          reply_tone?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          auto_reply_negative?: boolean | null
          auto_reply_positive?: boolean | null
          created_at?: string | null
          enabled?: boolean | null
          id?: string
          reply_tone?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "auto_reply_settings_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      business_locations: {
        Row: {
          created_at: string | null
          google_account_id: string
          id: string
          location_id: string
          location_name: string
          metadata: Json | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          google_account_id: string
          id?: string
          location_id: string
          location_name: string
          metadata?: Json | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          google_account_id?: string
          id?: string
          location_id?: string
          location_name?: string
          metadata?: Json | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "business_locations_google_account_id_fkey"
            columns: ["google_account_id"]
            isOneToOne: false
            referencedRelation: "google_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "business_locations_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      game_rewards: {
        Row: {
          color: string | null
          created_at: string | null
          description: string
          id: string
          probability: number
          title: string
          user_id: string
        }
        Insert: {
          color?: string | null
          created_at?: string | null
          description: string
          id?: string
          probability: number
          title: string
          user_id: string
        }
        Update: {
          color?: string | null
          created_at?: string | null
          description?: string
          id?: string
          probability?: number
          title?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "game_rewards_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      google_accounts: {
        Row: {
          access_token: string
          created_at: string | null
          expires_at: string
          id: string
          refresh_token: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          access_token: string
          created_at?: string | null
          expires_at: string
          id?: string
          refresh_token: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          access_token?: string
          created_at?: string | null
          expires_at?: string
          id?: string
          refresh_token?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "google_accounts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      google_reviews: {
        Row: {
          comment: string | null
          created_at: string | null
          id: string
          location_id: string
          rating: number
          response_text: string | null
          response_time: string | null
          review_id_google: string
          review_time: string
          reviewer_name: string
          user_id: string
        }
        Insert: {
          comment?: string | null
          created_at?: string | null
          id?: string
          location_id: string
          rating: number
          response_text?: string | null
          response_time?: string | null
          review_id_google: string
          review_time: string
          reviewer_name: string
          user_id: string
        }
        Update: {
          comment?: string | null
          created_at?: string | null
          id?: string
          location_id?: string
          rating?: number
          response_text?: string | null
          response_time?: string | null
          review_id_google?: string
          review_time?: string
          reviewer_name?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "google_reviews_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "business_locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "google_reviews_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar: string | null
          background_color: string | null
          button_color: string | null
          button_text_color: string | null
          card_border_radius: string | null
          card_shadow: string | null
          created_at: string | null
          custom_domain: string | null
          description: string | null
          email: string
          font_family: string | null
          game_enabled: boolean | null
          game_type: string | null
          id: string
          input_background_color: string | null
          input_border_color: string | null
          name: string
          onboarding_complete: boolean | null
          rating_style: string | null
          rating_text: string | null
          star_color: string | null
          star_thickness: string | null
          subscription_active: boolean | null
          text_color: string | null
          thankyou_additional_text: string | null
          thankyou_background_color: string | null
          thankyou_border_color: string | null
          thankyou_card_background: string | null
          thankyou_font_family: string | null
          thankyou_heading: string | null
          thankyou_heading_color: string | null
          thankyou_icon_color: string | null
          thankyou_message: string | null
          thankyou_message_color: string | null
          thankyou_style_mode: string | null
          thankyou_text_color: string | null
          updated_at: string | null
          wheel_button_color: string | null
          wheel_text_orientation: string | null
        }
        Insert: {
          avatar?: string | null
          background_color?: string | null
          button_color?: string | null
          button_text_color?: string | null
          card_border_radius?: string | null
          card_shadow?: string | null
          created_at?: string | null
          custom_domain?: string | null
          description?: string | null
          email: string
          font_family?: string | null
          game_enabled?: boolean | null
          game_type?: string | null
          id: string
          input_background_color?: string | null
          input_border_color?: string | null
          name: string
          onboarding_complete?: boolean | null
          rating_style?: string | null
          rating_text?: string | null
          star_color?: string | null
          star_thickness?: string | null
          subscription_active?: boolean | null
          text_color?: string | null
          thankyou_additional_text?: string | null
          thankyou_background_color?: string | null
          thankyou_border_color?: string | null
          thankyou_card_background?: string | null
          thankyou_font_family?: string | null
          thankyou_heading?: string | null
          thankyou_heading_color?: string | null
          thankyou_icon_color?: string | null
          thankyou_message?: string | null
          thankyou_message_color?: string | null
          thankyou_style_mode?: string | null
          thankyou_text_color?: string | null
          updated_at?: string | null
          wheel_button_color?: string | null
          wheel_text_orientation?: string | null
        }
        Update: {
          avatar?: string | null
          background_color?: string | null
          button_color?: string | null
          button_text_color?: string | null
          card_border_radius?: string | null
          card_shadow?: string | null
          created_at?: string | null
          custom_domain?: string | null
          description?: string | null
          email?: string
          font_family?: string | null
          game_enabled?: boolean | null
          game_type?: string | null
          id?: string
          input_background_color?: string | null
          input_border_color?: string | null
          name?: string
          onboarding_complete?: boolean | null
          rating_style?: string | null
          rating_text?: string | null
          star_color?: string | null
          star_thickness?: string | null
          subscription_active?: boolean | null
          text_color?: string | null
          thankyou_additional_text?: string | null
          thankyou_background_color?: string | null
          thankyou_border_color?: string | null
          thankyou_card_background?: string | null
          thankyou_font_family?: string | null
          thankyou_heading?: string | null
          thankyou_heading_color?: string | null
          thankyou_icon_color?: string | null
          thankyou_message?: string | null
          thankyou_message_color?: string | null
          thankyou_style_mode?: string | null
          thankyou_text_color?: string | null
          updated_at?: string | null
          wheel_button_color?: string | null
          wheel_text_orientation?: string | null
        }
        Relationships: []
      }
      reviews: {
        Row: {
          created_at: string | null
          form_data: Json | null
          id: string
          message: string | null
          rating: number
          reward_won: string | null
          user_id: string
          visitor_name: string
        }
        Insert: {
          created_at?: string | null
          form_data?: Json | null
          id?: string
          message?: string | null
          rating: number
          reward_won?: string | null
          user_id: string
          visitor_name: string
        }
        Update: {
          created_at?: string | null
          form_data?: Json | null
          id?: string
          message?: string | null
          rating?: number
          reward_won?: string | null
          user_id?: string
          visitor_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "reviews_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      star_configs: {
        Row: {
          action: string
          button_text: string | null
          created_at: string | null
          form_fields: Json | null
          id: string
          message: string | null
          redirect_link: string | null
          star_number: number
          user_id: string
        }
        Insert: {
          action: string
          button_text?: string | null
          created_at?: string | null
          form_fields?: Json | null
          id?: string
          message?: string | null
          redirect_link?: string | null
          star_number: number
          user_id: string
        }
        Update: {
          action?: string
          button_text?: string | null
          created_at?: string | null
          form_fields?: Json | null
          id?: string
          message?: string | null
          redirect_link?: string | null
          star_number?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "star_configs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string | null
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_public_game_rewards: {
        Args: { target_user_id: string }
        Returns: {
          color: string
          description: string
          id: string
          probability: number
          title: string
        }[]
      }
      get_public_profile: {
        Args: { target_user_id: string }
        Returns: {
          avatar: string
          background_color: string
          button_color: string
          button_text_color: string
          card_border_radius: string
          card_shadow: string
          description: string
          font_family: string
          game_enabled: boolean
          game_type: string
          id: string
          input_background_color: string
          input_border_color: string
          name: string
          rating_style: string
          rating_text: string
          star_color: string
          star_thickness: string
          subscription_active: boolean
          text_color: string
          thankyou_additional_text: string
          thankyou_background_color: string
          thankyou_border_color: string
          thankyou_card_background: string
          thankyou_font_family: string
          thankyou_heading: string
          thankyou_heading_color: string
          thankyou_icon_color: string
          thankyou_message: string
          thankyou_message_color: string
          thankyou_style_mode: string
          thankyou_text_color: string
          wheel_button_color: string
          wheel_text_orientation: string
        }[]
      }
      get_public_review_config: {
        Args: { target_user_id: string }
        Returns: {
          action: string
          button_text: string
          form_fields: Json
          message: string
          star_number: number
        }[]
      }
      has_active_subscription: {
        Args: { target_user_id: string }
        Returns: boolean
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "moderator" | "user"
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
      app_role: ["admin", "moderator", "user"],
    },
  },
} as const
