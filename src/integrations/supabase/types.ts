export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.17";
  };
  public: {
    Tables: {
      assistant_profiles: {
        Row: {
          greeting: string;
          help_text: string;
          id: string;
          suggestions: Json;
          title: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          greeting: string;
          help_text: string;
          id: string;
          suggestions?: Json;
          title: string;
          updated_at?: string;
        };
        Update: {
          greeting?: string;
          help_text?: string;
          id?: string;
          suggestions?: Json;
          title?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      admin_push_subscriptions: {
        Row: {
          auth: string;
          created_at: string;
          endpoint: string;
          p256dh: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          auth: string;
          created_at?: string;
          endpoint: string;
          p256dh: string;
          user_id: string;
        };
        Update: {
          auth?: string;
          created_at?: string;
          endpoint?: string;
          p256dh?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      booking_unavailable_dates: {
        Row: {
          created_at: string;
          event_date: string;
          note: string | null;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          event_date: string;
          note?: string | null;
        };
        Update: {
          created_at?: string;
          event_date?: string;
          note?: string | null;
        };
        Relationships: [];
      };
      bookings: {
        Row: {
          admin_notes: string | null;
          created_at: string;
          event_date: string | null;
          event_time: string | null;
          id: string;
          location: string | null;
          message: string | null;
          name: string;
          offer: string | null;
          phone: string;
          source: string;
          status: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          admin_notes?: string | null;
          created_at?: string;
          event_date?: string | null;
          event_time?: string | null;
          id?: string;
          location?: string | null;
          message?: string | null;
          name: string;
          offer?: string | null;
          phone: string;
          source?: string;
          status?: string;
          updated_at?: string;
        };
        Update: {
          admin_notes?: string | null;
          created_at?: string;
          event_date?: string | null;
          event_time?: string | null;
          id?: string;
          location?: string | null;
          message?: string | null;
          name?: string;
          offer?: string | null;
          phone?: string;
          source?: string;
          status?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      folders: {
        Row: {
          cover_photo_id: string | null;
          created_at: string;
          description: string | null;
          id: string;
          name: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          cover_photo_id?: string | null;
          created_at?: string;
          description?: string | null;
          id?: string;
          name: string;
          updated_at?: string;
        };
        Update: {
          cover_photo_id?: string | null;
          created_at?: string;
          description?: string | null;
          id?: string;
          name?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "folders_cover_photo_id_fkey";
            columns: ["cover_photo_id"];
            isOneToOne: false;
            referencedRelation: "photos";
            referencedColumns: ["id"];
          },
        ];
      };
      photos: {
        Row: {
          created_at: string;
          display_path: string | null;
          file_name: string | null;
          folder_id: string;
          height: number | null;
          id: string;
          position: number;
          storage_path: string;
          thumb_path: string | null;
          width: number | null;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          display_path?: string | null;
          file_name?: string | null;
          folder_id: string;
          height?: number | null;
          id?: string;
          position?: number;
          storage_path: string;
          thumb_path?: string | null;
          width?: number | null;
        };
        Update: {
          created_at?: string;
          display_path?: string | null;
          file_name?: string | null;
          folder_id?: string;
          height?: number | null;
          id?: string;
          position?: number;
          storage_path?: string;
          thumb_path?: string | null;
          width?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: "photos_folder_id_fkey";
            columns: ["folder_id"];
            isOneToOne: false;
            referencedRelation: "folders";
            referencedColumns: ["id"];
          },
        ];
      };
      post_photos: {
        Row: {
          photo_id: string;
          position: number;
          post_id: string;
        };
        ComputedFields: never;
        Insert: {
          photo_id: string;
          position?: number;
          post_id: string;
        };
        Update: {
          photo_id?: string;
          position?: number;
          post_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "post_photos_photo_id_fkey";
            columns: ["photo_id"];
            isOneToOne: false;
            referencedRelation: "photos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "post_photos_post_id_fkey";
            columns: ["post_id"];
            isOneToOne: false;
            referencedRelation: "posts";
            referencedColumns: ["id"];
          },
        ];
      };
      posts: {
        Row: {
          body: string | null;
          category: string | null;
          cover_photo_id: string | null;
          created_at: string;
          folder_id: string | null;
          id: string;
          published_at: string | null;
          shot_on: string | null;
          slug: string;
          status: string;
          title: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          body?: string | null;
          category?: string | null;
          cover_photo_id?: string | null;
          created_at?: string;
          folder_id?: string | null;
          id?: string;
          published_at?: string | null;
          shot_on?: string | null;
          slug: string;
          status?: string;
          title: string;
          updated_at?: string;
        };
        Update: {
          body?: string | null;
          category?: string | null;
          cover_photo_id?: string | null;
          created_at?: string;
          folder_id?: string | null;
          id?: string;
          published_at?: string | null;
          shot_on?: string | null;
          slug?: string;
          status?: string;
          title?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "posts_cover_photo_id_fkey";
            columns: ["cover_photo_id"];
            isOneToOne: false;
            referencedRelation: "photos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "posts_folder_id_fkey";
            columns: ["folder_id"];
            isOneToOne: false;
            referencedRelation: "folders";
            referencedColumns: ["id"];
          },
        ];
      };
      rate_limits: {
        Row: {
          created_at: string;
          id: number;
          key: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: number;
          key: string;
        };
        Update: {
          created_at?: string;
          id?: number;
          key?: string;
        };
        Relationships: [];
      };
      share_links: {
        Row: {
          created_at: string;
          expires_at: string | null;
          folder_id: string;
          id: string;
          is_active: boolean;
          label: string | null;
          token: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          expires_at?: string | null;
          folder_id: string;
          id?: string;
          is_active?: boolean;
          label?: string | null;
          token: string;
        };
        Update: {
          created_at?: string;
          expires_at?: string | null;
          folder_id?: string;
          id?: string;
          is_active?: boolean;
          label?: string | null;
          token?: string;
        };
        Relationships: [
          {
            foreignKeyName: "share_links_folder_id_fkey";
            columns: ["folder_id"];
            isOneToOne: false;
            referencedRelation: "folders";
            referencedColumns: ["id"];
          },
        ];
      };
      shooting_seo: {
        Row: {
          active: boolean;
          description: string;
          image_path: string | null;
          post_id: string;
          slug: string;
          title: string;
        };
        ComputedFields: never;
        Insert: {
          active?: boolean;
          description: string;
          image_path?: string | null;
          post_id: string;
          slug: string;
          title: string;
        };
        Update: {
          active?: boolean;
          description?: string;
          image_path?: string | null;
          post_id?: string;
          slug?: string;
          title?: string;
        };
        Relationships: [
          {
            foreignKeyName: "shooting_seo_post_id_fkey";
            columns: ["post_id"];
            isOneToOne: true;
            referencedRelation: "posts";
            referencedColumns: ["id"];
          },
        ];
      };
      site_appearance: {
        Row: {
          hero_path: string | null;
          id: string;
          share_path: string | null;
        };
        ComputedFields: never;
        Insert: {
          hero_path?: string | null;
          id?: string;
          share_path?: string | null;
        };
        Update: {
          hero_path?: string | null;
          id?: string;
          share_path?: string | null;
        };
        Relationships: [];
      };
      user_roles: {
        Row: {
          created_at: string;
          id: string;
          role: Database["public"]["Enums"]["app_role"];
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          role: Database["public"]["Enums"]["app_role"];
          user_id: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          role?: Database["public"]["Enums"]["app_role"];
          user_id?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      check_chat_rate_limit: { Args: { p_client_ip: string }; Returns: boolean };
      get_public_booking_dates: {
        Args: { p_end_date: string; p_start_date: string };
        Returns: {
          booked_times: string[];
          event_date: string;
          fully_booked: boolean;
        }[];
      };
      is_booking_slot_available: {
        Args: { p_event_date: string; p_event_time: string };
        Returns: boolean;
      };
    };
    Enums: {
      app_role: "admin";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema["Enums"] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    keyof DefaultSchema["CompositeTypes"] | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin"],
    },
  },
} as const;
