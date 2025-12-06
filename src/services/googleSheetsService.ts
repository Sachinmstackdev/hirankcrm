import { supabase } from '../lib/supabase';

export interface GoogleSheetsConnection {
  id: string;
  niche_id: string;
  sheet_id: string;
  google_sheet_id: string;
  google_sheet_name: string;
  access_token: string;
  refresh_token: string;
  token_expiry: string;
  created_at: string;
  updated_at: string;
}

export const googleSheetsService = {
  async getConnection(sheetId: string): Promise<GoogleSheetsConnection | null> {
    const { data, error } = await supabase
      .from('google_sheets_connections')
      .select('*')
      .eq('sheet_id', sheetId)
      .maybeSingle();

    if (error) throw error;
    return data;
  },

  async createConnection(
    nicheId: string,
    sheetId: string,
    googleSheetId: string,
    googleSheetName: string,
    accessToken: string,
    refreshToken: string,
    expiryInSeconds: number
  ): Promise<GoogleSheetsConnection> {
    const tokenExpiry = new Date(Date.now() + expiryInSeconds * 1000).toISOString();

    const { data, error } = await supabase
      .from('google_sheets_connections')
      .insert({
        niche_id: nicheId,
        sheet_id: sheetId,
        google_sheet_id: googleSheetId,
        google_sheet_name: googleSheetName,
        access_token: accessToken,
        refresh_token: refreshToken,
        token_expiry: tokenExpiry
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async updateConnection(
    connectionId: string,
    accessToken: string,
    expiryInSeconds: number
  ): Promise<void> {
    const tokenExpiry = new Date(Date.now() + expiryInSeconds * 1000).toISOString();

    const { error } = await supabase
      .from('google_sheets_connections')
      .update({
        access_token: accessToken,
        token_expiry: tokenExpiry,
        updated_at: new Date().toISOString()
      })
      .eq('id', connectionId);

    if (error) throw error;
  },

  async deleteConnection(connectionId: string): Promise<void> {
    const { error } = await supabase
      .from('google_sheets_connections')
      .delete()
      .eq('id', connectionId);

    if (error) throw error;
  },

  async syncDataToSheet(
    connectionId: string,
    rows: Record<string, unknown>[]
  ): Promise<void> {
    const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/google-sheets-sync`;

    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        connectionId,
        rows
      })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to sync data to Google Sheets');
    }
  }
};
