import { supabase } from '../lib/supabase';

export interface Niche {
  id: string;
  name: string;
  created_at: string;
}

export const nicheService = {
  async getAll(): Promise<Niche[]> {
    const { data, error } = await supabase
      .from('niches')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  },

  async create(name: string): Promise<string> {
    const { data, error } = await supabase
      .from('niches')
      .insert({ name })
      .select('id')
      .single();

    if (error) throw error;
    return data.id;
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('niches')
      .delete()
      .eq('id', id);

    if (error) throw error;
  },

  async createDefaultSheets(nicheId: string): Promise<void> {
    const defaultSheets = [
      { name: 'Leads', description: 'Manage your leads and prospects' },
      { name: 'Outreach', description: 'Track daily outreach activities' },
      { name: 'Call Notes', description: 'Store call notes and follow-ups' },
      { name: 'Scripts', description: 'Message templates and scripts' },
      { name: 'Clients', description: 'Manage active clients and trials' }
    ];

    for (const sheet of defaultSheets) {
      const { data: sheetData, error: sheetError } = await supabase
        .from('sheets')
        .insert({
          niche_id: nicheId,
          sheet_name: sheet.name,
          description: sheet.description
        })
        .select('id')
        .single();

      if (sheetError) throw sheetError;

      await this.createDefaultFields(sheet.name, sheetData.id);
    }
  },

  async createDefaultFields(sheetName: string, sheetId: string): Promise<void> {
    let fields: Array<{
      field_name: string;
      field_type: string;
      required: boolean;
      display_order: number;
      field_options?: Record<string, unknown>;
    }> = [];

    switch (sheetName) {
      case 'Leads':
        fields = [
          { field_name: 'leadName', field_type: 'text', required: true, display_order: 1 },
          {
            field_name: 'businessName',
            field_type: 'enum',
            required: false,
            display_order: 2,
            field_options: { values: ['instagram', 'twitter', 'website', 'email', 'whatsapp', 'linkedin'] }
          },
          { field_name: 'websiteLink', field_type: 'url', required: false, display_order: 3 },
          { field_name: 'country', field_type: 'text', required: false, display_order: 4 },
          {
            field_name: 'leadQuality',
            field_type: 'enum',
            required: false,
            display_order: 5,
            field_options: { values: ['hot', 'warm', 'cold'] }
          },
          { field_name: 'firstDM', field_type: 'date', required: false, display_order: 6 },
          { field_name: 'lastMessageDate', field_type: 'date', required: false, display_order: 7 },
          { field_name: 'nextFollowUpDate', field_type: 'date', required: false, display_order: 8 },
          { field_name: 'followUpCount', field_type: 'number', required: false, display_order: 9 },
          {
            field_name: 'outreachType',
            field_type: 'enum',
            required: false,
            display_order: 10,
            field_options: { values: ['cold_dm', 'cold_email', 'follow_up', 'voice_note', 'comment_to_dm', 'story_reply'] }
          },
          {
            field_name: 'status',
            field_type: 'enum',
            required: false,
            display_order: 11,
            field_options: { values: ['lead', 'contacted', 'replied', 'call_scheduled', 'proposal_sent', 'closed_won', 'closed_lost'] }
          },
          {
            field_name: 'offerType',
            field_type: 'enum',
            required: false,
            display_order: 12,
            field_options: { values: ['white', 'grey'] }
          },
          { field_name: 'painPoint', field_type: 'longtext', required: false, display_order: 13 },
          {
            field_name: 'revenuePotential',
            field_type: 'enum',
            required: false,
            display_order: 14,
            field_options: { values: ['₹20k-40k', '₹40k-80k', '₹1L-2L+'] }
          },
          { field_name: 'notes', field_type: 'longtext', required: false, display_order: 15 },
          { field_name: 'replied', field_type: 'boolean', required: false, display_order: 16 }
        ];
        break;

      case 'Outreach':
        fields = [
          { field_name: 'date', field_type: 'date', required: true, display_order: 1 },
          { field_name: 'platform', field_type: 'text', required: false, display_order: 2 },
          { field_name: 'messages_sent', field_type: 'number', required: false, display_order: 3 },
          { field_name: 'replies', field_type: 'number', required: false, display_order: 4 },
          { field_name: 'calls_booked', field_type: 'number', required: false, display_order: 5 },
          { field_name: 'notes', field_type: 'longtext', required: false, display_order: 6 }
        ];
        break;

      case 'Call Notes':
        fields = [
          { field_name: 'leadId', field_type: 'text', required: false, display_order: 1 },
          { field_name: 'callDate', field_type: 'date', required: true, display_order: 2 },
          { field_name: 'callSummary', field_type: 'longtext', required: false, display_order: 3 },
          { field_name: 'objections', field_type: 'longtext', required: false, display_order: 4 },
          { field_name: 'budget', field_type: 'text', required: false, display_order: 5 },
          { field_name: 'nextSteps', field_type: 'longtext', required: false, display_order: 6 },
          { field_name: 'recordingLink', field_type: 'url', required: false, display_order: 7 }
        ];
        break;

      case 'Scripts':
        fields = [
          { field_name: 'scriptName', field_type: 'text', required: true, display_order: 1 },
          {
            field_name: 'scriptType',
            field_type: 'enum',
            required: true,
            display_order: 2,
            field_options: { values: ['cold_dm', 'followUp_1', 'followUp_2', 'final_nudge', 'revival_message', 'value_drop'] }
          },
          {
            field_name: 'platform',
            field_type: 'enum',
            required: true,
            display_order: 3,
            field_options: { values: ['instagram', 'email', 'twitter', 'linkedin', 'whatsapp'] }
          },
          {
            field_name: 'purpose',
            field_type: 'enum',
            required: false,
            display_order: 4,
            field_options: { values: ['open_reply', 'book_call', 'close', 'add_value'] }
          },
          { field_name: 'scriptText', field_type: 'longtext', required: true, display_order: 5 }
        ];
        break;

      case 'Clients':
        fields = [
          { field_name: 'clientName', field_type: 'text', required: true, display_order: 1 },
          { field_name: 'niche', field_type: 'text', required: false, display_order: 2 },
          {
            field_name: 'type',
            field_type: 'enum',
            required: false,
            display_order: 3,
            field_options: { values: ['white', 'grey'] }
          },
          { field_name: 'monthlyRetainer', field_type: 'number', required: false, display_order: 4 },
          { field_name: 'startDate', field_type: 'date', required: false, display_order: 5 },
          { field_name: 'currentPerformance', field_type: 'longtext', required: false, display_order: 6 },
          { field_name: 'deliverables', field_type: 'longtext', required: false, display_order: 7 },
          { field_name: 'renewalDate', field_type: 'date', required: false, display_order: 8 },
          { field_name: 'notes', field_type: 'longtext', required: false, display_order: 9 }
        ];
        break;
    }

    if (fields.length > 0) {
      const { error } = await supabase
        .from('sheet_fields')
        .insert(fields.map(f => ({ ...f, sheet_id: sheetId })));

      if (error) throw error;
    }
  }
};
