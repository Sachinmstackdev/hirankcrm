import { supabase } from '../lib/supabase';

export interface SocialProfile {
  id: string;
  row_id: string;
  platform: string;
  profile_link: string;
  created_at: string;
  updated_at: string;
}

export const SOCIAL_PLATFORMS = [
  { value: 'website', label: 'Website' },
  { value: 'google-my-business', label: 'Google My Business' },
  { value: 'instagram', label: 'Instagram' },
  { value: 'facebook', label: 'Facebook' },
  { value: 'twitter', label: 'Twitter / X' },
  { value: 'linkedin', label: 'LinkedIn' },
  { value: 'tiktok', label: 'TikTok' },
  { value: 'youtube', label: 'YouTube' },
  { value: 'whatsapp', label: 'WhatsApp' },
  { value: 'email', label: 'Email' },
];

export const socialProfilesService = {
  async getByRow(rowId: string): Promise<SocialProfile[]> {
    const { data, error } = await supabase
      .from('social_profiles')
      .select('*')
      .eq('row_id', rowId)
      .order('created_at', { ascending: true });

    if (error) throw error;
    return data || [];
  },

  async create(profile: Omit<SocialProfile, 'id' | 'created_at' | 'updated_at'>): Promise<SocialProfile> {
    const { data, error } = await supabase
      .from('social_profiles')
      .insert([profile])
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async update(id: string, updates: Partial<SocialProfile>): Promise<SocialProfile> {
    const { data, error } = await supabase
      .from('social_profiles')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('social_profiles')
      .delete()
      .eq('id', id);

    if (error) throw error;
  },

  async deleteByRow(rowId: string): Promise<void> {
    const { error } = await supabase
      .from('social_profiles')
      .delete()
      .eq('row_id', rowId);

    if (error) throw error;
  },
};
