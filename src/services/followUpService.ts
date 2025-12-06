import { supabase } from '../lib/supabase';

export interface FollowUp {
  id: string;
  niche_id: string;
  sheet_id: string;
  row_id: string;
  follow_up_date: string;
  title: string;
  notes: string | null;
  completed: boolean;
  completed_at: string | null;
  priority: 'low' | 'medium' | 'high';
  created_at: string;
  updated_at: string;
}

export interface FollowUpWithRowData extends FollowUp {
  row_data?: Record<string, string>;
}

export const followUpService = {
  async getByNiche(nicheId: string): Promise<FollowUp[]> {
    const { data, error } = await supabase
      .from('follow_ups')
      .select('*')
      .eq('niche_id', nicheId)
      .order('follow_up_date', { ascending: true });

    if (error) throw error;
    return data || [];
  },

  async getByDateRange(nicheId: string, startDate: string, endDate: string): Promise<FollowUp[]> {
    const { data, error } = await supabase
      .from('follow_ups')
      .select('*')
      .eq('niche_id', nicheId)
      .gte('follow_up_date', startDate)
      .lte('follow_up_date', endDate)
      .order('follow_up_date', { ascending: true });

    if (error) throw error;
    return data || [];
  },

  async getBySheet(sheetId: string): Promise<FollowUp[]> {
    const { data, error } = await supabase
      .from('follow_ups')
      .select('*')
      .eq('sheet_id', sheetId)
      .order('follow_up_date', { ascending: true });

    if (error) throw error;
    return data || [];
  },

  async getByRow(rowId: string): Promise<FollowUp[]> {
    const { data, error } = await supabase
      .from('follow_ups')
      .select('*')
      .eq('row_id', rowId)
      .order('follow_up_date', { ascending: true });

    if (error) throw error;
    return data || [];
  },

  async create(followUp: Omit<FollowUp, 'id' | 'created_at' | 'updated_at' | 'completed_at'>): Promise<FollowUp> {
    const { data, error } = await supabase
      .from('follow_ups')
      .insert([followUp])
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async update(id: string, updates: Partial<FollowUp>): Promise<FollowUp> {
    const { data, error } = await supabase
      .from('follow_ups')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async markComplete(id: string): Promise<FollowUp> {
    return this.update(id, {
      completed: true,
      completed_at: new Date().toISOString(),
    });
  },

  async markIncomplete(id: string): Promise<FollowUp> {
    return this.update(id, {
      completed: false,
      completed_at: null,
    });
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('follow_ups')
      .delete()
      .eq('id', id);

    if (error) throw error;
  },

  async getUpcoming(nicheId: string, daysAhead: number = 30): Promise<FollowUp[]> {
    const today = new Date();
    const futureDate = new Date(today.getTime() + daysAhead * 24 * 60 * 60 * 1000);
    const todayStr = today.toISOString().split('T')[0];
    const futureDateStr = futureDate.toISOString().split('T')[0];

    return this.getByDateRange(nicheId, todayStr, futureDateStr);
  },

  async getOverdue(nicheId: string): Promise<FollowUp[]> {
    const today = new Date().toISOString().split('T')[0];
    const { data, error } = await supabase
      .from('follow_ups')
      .select('*')
      .eq('niche_id', nicheId)
      .eq('completed', false)
      .lt('follow_up_date', today)
      .order('follow_up_date', { ascending: true });

    if (error) throw error;
    return data || [];
  },
};
