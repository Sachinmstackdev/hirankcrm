import { supabase } from '../lib/supabase';

export interface Sheet {
  id: string;
  niche_id: string;
  sheet_name: string;
  description: string;
  created_at: string;
}

export interface SheetField {
  id: string;
  sheet_id: string;
  field_name: string;
  field_type: string;
  field_options: Record<string, unknown>;
  required: boolean;
  display_order: number;
  created_at: string;
}

export interface SheetRow {
  id: string;
  sheet_id: string;
  created_at: string;
  updated_at: string;
  values: Record<string, string>;
}

export const sheetService = {
  async getByNiche(nicheId: string): Promise<Sheet[]> {
    const { data, error } = await supabase
      .from('sheets')
      .select('*')
      .eq('niche_id', nicheId)
      .order('created_at', { ascending: true });

    if (error) throw error;
    return data || [];
  },

  async create(nicheId: string, sheetName: string, description: string): Promise<string> {
    const { data, error } = await supabase
      .from('sheets')
      .insert({ niche_id: nicheId, sheet_name: sheetName, description })
      .select('id')
      .single();

    if (error) throw error;
    return data.id;
  },

  async update(id: string, sheetName: string, description: string): Promise<void> {
    const { error } = await supabase
      .from('sheets')
      .update({ sheet_name: sheetName, description })
      .eq('id', id);

    if (error) throw error;
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('sheets')
      .delete()
      .eq('id', id);

    if (error) throw error;
  },

  async getFields(sheetId: string): Promise<SheetField[]> {
    const { data, error } = await supabase
      .from('sheet_fields')
      .select('*')
      .eq('sheet_id', sheetId)
      .order('display_order', { ascending: true });

    if (error) throw error;
    return data || [];
  },

  async createField(field: Omit<SheetField, 'id' | 'created_at'>): Promise<void> {
    const { error } = await supabase
      .from('sheet_fields')
      .insert(field);

    if (error) throw error;
  },

  async updateField(id: string, updates: Partial<SheetField>): Promise<void> {
    const { error } = await supabase
      .from('sheet_fields')
      .update(updates)
      .eq('id', id);

    if (error) throw error;
  },

  async deleteField(id: string): Promise<void> {
    const { error } = await supabase
      .from('sheet_fields')
      .delete()
      .eq('id', id);

    if (error) throw error;
  },

  async getRows(sheetId: string): Promise<SheetRow[]> {
    const { data: rows, error: rowsError } = await supabase
      .from('sheet_rows')
      .select('id, sheet_id, created_at, updated_at')
      .eq('sheet_id', sheetId)
      .order('created_at', { ascending: false });

    if (rowsError) throw rowsError;
    if (!rows) return [];

    const { data: values, error: valuesError } = await supabase
      .from('sheet_row_values')
      .select('row_id, field_id, value, sheet_fields(field_name)')
      .in('row_id', rows.map(r => r.id));

    if (valuesError) throw valuesError;

    return rows.map(row => ({
      ...row,
      values: (values || [])
        .filter(v => v.row_id === row.id)
        .reduce((acc, v) => {
          const fieldName = (v.sheet_fields as unknown as { field_name: string })?.field_name;
          if (fieldName) {
            acc[fieldName] = v.value;
          }
          return acc;
        }, {} as Record<string, string>)
    }));
  },

  async createRow(sheetId: string, values: Record<string, string>): Promise<SheetRow> {
    const { data: row, error: rowError } = await supabase
      .from('sheet_rows')
      .insert({ sheet_id: sheetId, updated_at: new Date().toISOString() })
      .select('id, sheet_id, created_at, updated_at')
      .single();

    if (rowError) throw rowError;

    const fields = await this.getFields(sheetId);
    const rowValues = fields.map(field => ({
      row_id: row.id,
      field_id: field.id,
      value: values[field.field_name] || ''
    }));

    if (rowValues.length > 0) {
      const { error: valuesError } = await supabase
        .from('sheet_row_values')
        .insert(rowValues);

      if (valuesError) throw valuesError;
    }

    // Return the created row with values
    return {
      ...row,
      values: values
    };
  },

  async updateRow(rowId: string, values: Record<string, string>): Promise<void> {
    const { error: updateError } = await supabase
      .from('sheet_rows')
      .update({ updated_at: new Date().toISOString() })
      .eq('id', rowId);

    if (updateError) throw updateError;

    const { data: existingValues, error: fetchError } = await supabase
      .from('sheet_row_values')
      .select('id, field_id, sheet_fields(field_name)')
      .eq('row_id', rowId);

    if (fetchError) throw fetchError;

    for (const existing of existingValues || []) {
      const fieldName = (existing.sheet_fields as unknown as { field_name: string })?.field_name;
      if (fieldName && values[fieldName] !== undefined) {
        const { error } = await supabase
          .from('sheet_row_values')
          .update({ value: values[fieldName] })
          .eq('id', existing.id);

        if (error) throw error;
      }
    }
  },

  async deleteRow(rowId: string): Promise<void> {
    const { error } = await supabase
      .from('sheet_rows')
      .delete()
      .eq('id', rowId);

    if (error) throw error;
  }
};
