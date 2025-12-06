import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Database = {
  public: {
    Tables: {
      niches: {
        Row: {
          id: string;
          name: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          created_at?: string;
        };
      };
      sheets: {
        Row: {
          id: string;
          niche_id: string;
          sheet_name: string;
          description: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          niche_id: string;
          sheet_name: string;
          description?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          niche_id?: string;
          sheet_name?: string;
          description?: string;
          created_at?: string;
        };
      };
      sheet_fields: {
        Row: {
          id: string;
          sheet_id: string;
          field_name: string;
          field_type: string;
          field_options: Record<string, unknown>;
          required: boolean;
          display_order: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          sheet_id: string;
          field_name: string;
          field_type: string;
          field_options?: Record<string, unknown>;
          required?: boolean;
          display_order?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          sheet_id?: string;
          field_name?: string;
          field_type?: string;
          field_options?: Record<string, unknown>;
          required?: boolean;
          display_order?: number;
          created_at?: string;
        };
      };
      sheet_rows: {
        Row: {
          id: string;
          sheet_id: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          sheet_id: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          sheet_id?: string;
          created_at?: string;
          updated_at?: string;
        };
      };
      sheet_row_values: {
        Row: {
          id: string;
          row_id: string;
          field_id: string;
          value: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          row_id: string;
          field_id: string;
          value?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          row_id?: string;
          field_id?: string;
          value?: string;
          created_at?: string;
        };
      };
    };
  };
};
