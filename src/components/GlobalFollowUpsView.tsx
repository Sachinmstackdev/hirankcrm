import { useState, useEffect } from 'react';
import { Calendar, AlertCircle, Flame, Clock } from 'lucide-react';
import { nicheService, Niche } from '../services/nicheService';
import { sheetService, Sheet, SheetRow } from '../services/sheetService';
import { Button } from './Button';
import { Modal } from './Modal';
import { DynamicForm } from './DynamicForm';
import { SocialProfilesField } from './SocialProfilesField';

export function GlobalFollowUpsView() {
  const [niches, setNiches] = useState<Niche[]>([]);
  const [allLeads, setAllLeads] = useState<Array<{ row: SheetRow; sheet: Sheet; niche: Niche }>>([]);
  const [loading, setLoading] = useState(true);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingRow, setEditingRow] = useState<{ row: SheetRow; sheet: Sheet; niche: Niche } | null>(null);
  const [formValues, setFormValues] = useState<Record<string, string>>({});
  const [fields, setFields] = useState<any[]>([]);

  useEffect(() => {
    loadAllFollowUps();
  }, []);

  const loadAllFollowUps = async () => {
    try {
      setLoading(true);
      const nichesData = await nicheService.getAll();
      setNiches(nichesData);

      const leadsData: Array<{ row: SheetRow; sheet: Sheet; niche: Niche }> = [];

      for (const niche of nichesData) {
        const sheets = await sheetService.getByNiche(niche.id);
        const leadsSheet = sheets.find(s => s.sheet_name === 'Leads');
        
        if (leadsSheet) {
          const rows = await sheetService.getRows(leadsSheet.id);
          const sheetFields = await sheetService.getFields(leadsSheet.id);
          
          rows.forEach(row => {
            leadsData.push({ row, sheet: leadsSheet, niche });
          });
        }
      }

      setAllLeads(leadsData);
    } catch (error) {
      console.error('Error loading follow-ups:', error);
    } finally {
      setLoading(false);
    }
  };

  const today = new Date().toISOString().split('T')[0];

  const todaysFollowUps = allLeads.filter(({ row }) => {
    const nextFollowUp = row.values.nextFollowUpDate;
    const status = row.values.status;
    return nextFollowUp === today && 
           status !== 'closed_won' && 
           status !== 'closed_lost';
  });

  const overdueFollowUps = allLeads.filter(({ row }) => {
    const nextFollowUp = row.values.nextFollowUpDate;
    return nextFollowUp && nextFollowUp < today;
  });

  const hotLeadsNeedingFollowUp = allLeads.filter(({ row }) => {
    const quality = row.values.leadQuality;
    const nextFollowUp = row.values.nextFollowUpDate;
    return quality === 'hot' && (!nextFollowUp || nextFollowUp <= today);
  });

  const noFollowUpDate = allLeads.filter(({ row }) => {
    return !row.values.nextFollowUpDate;
  });

  const handleEdit = async ({ row, sheet }: { row: SheetRow; sheet: Sheet }) => {
    const sheetFields = await sheetService.getFields(sheet.id);
    setFields(sheetFields);
    setEditingRow({ row, sheet, niche: { id: '', name: '', created_at: '' } });
    setFormValues(row.values);
    setShowEditModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRow) return;

    try {
      await sheetService.updateRow(editingRow.row.id, formValues);
      await loadAllFollowUps();
      setShowEditModal(false);
      setEditingRow(null);
      setFormValues({});
    } catch (error) {
      console.error('Error updating follow-up:', error);
      alert('Failed to update');
    }
  };

  const getUrgencyColor = (date: string | undefined) => {
    if (!date) return 'text-gray-500';
    if (date < today) return 'text-red-600';
    if (date === today) return 'text-yellow-600';
    return 'text-green-600';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-gray-500">Loading follow-ups...</p>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Follow-Ups</h1>
          <p className="text-gray-600">Manage all follow-ups across all niches</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Today's Follow-Ups */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center gap-2 mb-4">
              <Calendar className="w-5 h-5 text-blue-600" />
              <h2 className="text-xl font-semibold text-gray-900">
                Today's Follow-Ups
              </h2>
              <span className="bg-blue-100 text-blue-800 text-sm font-medium px-2.5 py-0.5 rounded-full">
                {todaysFollowUps.length}
              </span>
            </div>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {todaysFollowUps.length === 0 ? (
                <p className="text-gray-500 text-sm">No follow-ups scheduled for today</p>
              ) : (
                todaysFollowUps.map(({ row, sheet, niche }) => (
                  <div
                    key={row.id}
                    className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg hover:shadow-md transition-shadow cursor-pointer"
                    onClick={() => handleEdit({ row, sheet })}
                  >
                    <div className="font-medium text-gray-900">
                      {row.values.leadName || 'Unnamed Lead'}
                    </div>
                    <div className="text-sm text-gray-600 mt-1">
                      {niche.name} • {sheet.sheet_name}
                    </div>
                    {row.values.nextFollowUpDate && (
                      <div className={`text-xs mt-1 ${getUrgencyColor(row.values.nextFollowUpDate)}`}>
                        Due: {new Date(row.values.nextFollowUpDate).toLocaleDateString()}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Overdue Follow-Ups */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center gap-2 mb-4">
              <AlertCircle className="w-5 h-5 text-red-600" />
              <h2 className="text-xl font-semibold text-gray-900">
                Overdue Follow-Ups
              </h2>
              <span className="bg-red-100 text-red-800 text-sm font-medium px-2.5 py-0.5 rounded-full">
                {overdueFollowUps.length}
              </span>
            </div>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {overdueFollowUps.length === 0 ? (
                <p className="text-gray-500 text-sm">No overdue follow-ups</p>
              ) : (
                overdueFollowUps.map(({ row, sheet, niche }) => (
                  <div
                    key={row.id}
                    className="p-3 bg-red-50 border border-red-200 rounded-lg hover:shadow-md transition-shadow cursor-pointer"
                    onClick={() => handleEdit({ row, sheet })}
                  >
                    <div className="font-medium text-gray-900">
                      {row.values.leadName || 'Unnamed Lead'}
                    </div>
                    <div className="text-sm text-gray-600 mt-1">
                      {niche.name} • {sheet.sheet_name}
                    </div>
                    {row.values.nextFollowUpDate && (
                      <div className="text-xs mt-1 text-red-600">
                        Overdue: {new Date(row.values.nextFollowUpDate).toLocaleDateString()}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Hot Leads Needing Follow-Up */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center gap-2 mb-4">
              <Flame className="w-5 h-5 text-orange-600" />
              <h2 className="text-xl font-semibold text-gray-900">
                Hot Leads Needing Follow-Up
              </h2>
              <span className="bg-orange-100 text-orange-800 text-sm font-medium px-2.5 py-0.5 rounded-full">
                {hotLeadsNeedingFollowUp.length}
              </span>
            </div>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {hotLeadsNeedingFollowUp.length === 0 ? (
                <p className="text-gray-500 text-sm">All hot leads are up to date</p>
              ) : (
                hotLeadsNeedingFollowUp.map(({ row, sheet, niche }) => (
                  <div
                    key={row.id}
                    className="p-3 bg-orange-50 border border-orange-200 rounded-lg hover:shadow-md transition-shadow cursor-pointer"
                    onClick={() => handleEdit({ row, sheet })}
                  >
                    <div className="font-medium text-gray-900">
                      {row.values.leadName || 'Unnamed Lead'}
                    </div>
                    <div className="text-sm text-gray-600 mt-1">
                      {niche.name} • {sheet.sheet_name}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* No Follow-Up Date */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center gap-2 mb-4">
              <Clock className="w-5 h-5 text-gray-600" />
              <h2 className="text-xl font-semibold text-gray-900">
                No Follow-Up Date Set
              </h2>
              <span className="bg-gray-100 text-gray-800 text-sm font-medium px-2.5 py-0.5 rounded-full">
                {noFollowUpDate.length}
              </span>
            </div>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {noFollowUpDate.length === 0 ? (
                <p className="text-gray-500 text-sm">All leads have follow-up dates</p>
              ) : (
                noFollowUpDate.map(({ row, sheet, niche }) => (
                  <div
                    key={row.id}
                    className="p-3 bg-gray-50 border border-gray-200 rounded-lg hover:shadow-md transition-shadow cursor-pointer"
                    onClick={() => handleEdit({ row, sheet })}
                  >
                    <div className="font-medium text-gray-900">
                      {row.values.leadName || 'Unnamed Lead'}
                    </div>
                    <div className="text-sm text-gray-600 mt-1">
                      {niche.name} • {sheet.sheet_name}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      <Modal
        isOpen={showEditModal}
        onClose={() => {
          setShowEditModal(false);
          setEditingRow(null);
          setFormValues({});
        }}
        title="Update Follow-Up"
      >
        <form onSubmit={handleSave}>
          <DynamicForm
            fields={fields}
            values={formValues}
            onChange={(fieldName, value) =>
              setFormValues((prev) => ({ ...prev, [fieldName]: value }))
            }
          />
          {editingRow && (
            <div className="mt-6 pt-6 border-t border-gray-200">
              <SocialProfilesField rowId={editingRow.row.id} />
            </div>
          )}
          <div className="flex gap-2 justify-end mt-6">
            <Button
              variant="secondary"
              onClick={() => {
                setShowEditModal(false);
                setEditingRow(null);
                setFormValues({});
              }}
            >
              Cancel
            </Button>
            <Button type="submit">Save Changes</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

