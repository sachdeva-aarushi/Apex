/**
 * Generated Supabase Database Types Stub.
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      candidates: {
        Row: {
          id: string;
          email: string;
          full_name: string | null;
          created_at: string;
        };
        Insert: {
          id: string;
          email: string;
          full_name?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          full_name?: string | null;
          created_at?: string;
        };
      };
      profiles: {
        Row: {
          id: string;
          candidate_id: string;
          version: number;
          headline: string | null;
          summary: string | null;
          skill_levels: Json;
          culture_preferences: Json;
          achievements: string[];
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          candidate_id: string;
          version?: number;
          headline?: string | null;
          summary?: string | null;
          skill_levels?: Json;
          culture_preferences?: Json;
          achievements?: string[];
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          candidate_id?: string;
          version?: number;
          headline?: string | null;
          summary?: string | null;
          skill_levels?: Json;
          culture_preferences?: Json;
          achievements?: string[];
          created_at?: string;
          updated_at?: string;
        };
      };
      job_descriptions: {
        Row: {
          id: string;
          title: string;
          company_name: string | null;
          raw_text: string;
          parsed_skills: Json;
          culture_hints: string[];
          created_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          company_name?: string | null;
          raw_text: string;
          parsed_skills?: Json;
          culture_hints?: string[];
          created_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          company_name?: string | null;
          raw_text?: string;
          parsed_skills?: Json;
          culture_hints?: string[];
          created_at?: string;
        };
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      match_documents: {
        Args: {
          query_embedding: number[];
          match_count: number;
        };
        Returns: {
          id: string;
          content: string;
          similarity: number;
        }[];
      };
    };
  };
}
