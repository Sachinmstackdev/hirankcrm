import { useState, useEffect, useMemo } from 'react';
import { Calendar, AlertCircle, MessageSquare, Flame, Phone, FileText, CheckCircle, XCircle, Columns } from 'lucide-react';
import { Sheet, SheetRow } from '../services/sheetService';
import { LeadsTable } from './LeadsTable';
import { LeadForm } from './LeadForm';
import { Button } from './Button';
import { Modal } from './Modal';
import { DynamicForm } from './DynamicForm';
import { SocialProfilesField } from './SocialProfilesField';
import { sheetService, SheetField } from '../services/sheetService';

interface LeadsViewProps {
  sheet: Sheet;
  nicheId: string;
}

type ViewType = 
  | 'all'
  | 'today-followups'
  | 'needs-followup'
  | 'replied'
  | 'hot-leads'
  | 'pipeline'
  | 'call-scheduled'
  | 'proposals-sent'
  | 'closed-won'
  | 'closed-lost';

export function LeadsView({ sheet, nicheId }: LeadsViewProps) {
  const [fields, setFields] = useState<SheetField[]>([]);
  const [rows, setRows] = useState<SheetRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeView, setActiveView] = useState<ViewType>('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingRow, setEditingRow] = useState<SheetRow | null>(null);
  const [formValues, setFormValues] = useState<Record<string, string>>({});

  useEffect(() => {
    loadData();
  }, [sheet.id]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [fieldsData, rowsData] = await Promise.all([
        sheetService.getFields(sheet.id),
        sheetService.getRows(sheet.id)
      ]);
      
      // Fix businessName field if it's still an enum
      const businessNameField = fieldsData.find(f => 
        (f.field_name === 'businessName' || f.field_name === 'platform') && 
        f.field_type === 'enum'
      );
      
      if (businessNameField) {
        try {
          await sheetService.updateField(businessNameField.id, {
            field_type: 'text',
            field_options: {}
          });
          // Reload fields after update
          const updatedFields = await sheetService.getFields(sheet.id);
          setFields(updatedFields);
        } catch (error) {
          console.error('Error updating businessName field:', error);
          setFields(fieldsData);
        }
      } else {
        setFields(fieldsData);
      }
      
      // Add socialLink field if it doesn't exist (for existing Leads sheets)
      const socialLinkField = fieldsData.find(f => f.field_name === 'socialLink');
      if (!socialLinkField && sheet.sheet_name === 'Leads') {
        try {
          // Find the display_order for websiteLink to place socialLink before it
          const websiteLinkField = fieldsData.find(f => 
            f.field_name === 'websiteLink' || f.field_name === 'profileLink'
          );
          const displayOrder = websiteLinkField ? websiteLinkField.display_order : 3;
          
          await sheetService.createField({
            sheet_id: sheet.id,
            field_name: 'socialLink',
            field_type: 'url',
            required: false,
            display_order: displayOrder,
            field_options: {}
          });
          // Reload fields after adding
          const updatedFields = await sheetService.getFields(sheet.id);
          setFields(updatedFields);
        } catch (error) {
          console.error('Error adding socialLink field:', error);
        }
      }
      
      setRows(rowsData);
    } catch (error) {
      console.error('Error loading leads:', error);
    } finally {
      setLoading(false);
    }
  };

  const today = new Date().toISOString().split('T')[0];

  const filteredRows = useMemo(() => {
    switch (activeView) {
      case 'today-followups':
        return rows.filter(row => {
          const nextFollowUp = row.values.nextFollowUpDate;
          const status = row.values.status;
          return nextFollowUp === today && 
                 status !== 'closed_won' && 
                 status !== 'closed_lost';
        });

      case 'needs-followup':
        return rows.filter(row => {
          const nextFollowUp = row.values.nextFollowUpDate;
          return !nextFollowUp || nextFollowUp < today;
        });

      case 'replied':
        return rows.filter(row => row.values.status === 'replied');

      case 'hot-leads':
        return rows.filter(row => row.values.leadQuality === 'hot');

      case 'call-scheduled':
        return rows.filter(row => row.values.status === 'call_scheduled');

      case 'proposals-sent':
        return rows.filter(row => row.values.status === 'proposal_sent');

      case 'closed-won':
        return rows.filter(row => row.values.status === 'closed_won');

      case 'closed-lost':
        return rows.filter(row => row.values.status === 'closed_lost');

      case 'pipeline':
        return rows.filter(row => {
          const status = row.values.status;
          return status !== 'closed_won' && status !== 'closed_lost';
        });

      default:
        return rows;
    }
  }, [rows, activeView, today]);

  const overdueCount = rows.filter(row => {
    const nextFollowUp = row.values.nextFollowUpDate;
    return nextFollowUp && nextFollowUp < today;
  }).length;

  const todayFollowUpCount = rows.filter(row => {
    const nextFollowUp = row.values.nextFollowUpDate;
    return nextFollowUp === today;
  }).length;

  const handleAddRow = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const newRow = await sheetService.createRow(sheet.id, formValues);
      await loadData();
      setFormValues({});
      setShowAddModal(false);
      // Automatically open edit modal to add social profiles
      if (newRow && newRow.id) {
        // Find the newly created row from the reloaded data
        const updatedRows = await sheetService.getRows(sheet.id);
        const createdRow = updatedRows.find(r => r.id === newRow.id);
        if (createdRow) {
          setEditingRow(createdRow);
          // Populate form values for editing
          const allFormValues: Record<string, string> = {};
          fields.forEach(field => {
            allFormValues[field.field_name] = createdRow.values[field.field_name] || '';
          });
          setFormValues(allFormValues);
          setShowEditModal(true);
        }
      }
    } catch (error) {
      console.error('Error creating lead:', error);
      alert('Failed to create lead');
    }
  };

  const handleEditRow = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRow) return;

    try {
      // Auto-increment followUpCount if status changed
      const oldStatus = editingRow.values.status;
      const newStatus = formValues.status;
      if (oldStatus && newStatus && oldStatus !== newStatus) {
        const currentCount = parseInt(formValues.followUpCount || '0') || 0;
        formValues.followUpCount = (currentCount + 1).toString();
      }

      // Update lastMessageDate if status is replied
      if (newStatus === 'replied' && !formValues.lastMessageDate) {
        formValues.lastMessageDate = new Date().toISOString().split('T')[0];
        formValues.replied = 'true';
      }

      await sheetService.updateRow(editingRow.id, formValues);
      await loadData();
      setFormValues({});
      setEditingRow(null);
      setShowEditModal(false);
    } catch (error) {
      console.error('Error updating lead:', error);
      alert('Failed to update lead');
    }
  };

  const handleDeleteRow = async (rowId: string) => {
    if (!confirm('Are you sure you want to delete this lead?')) return;
    try {
      await sheetService.deleteRow(rowId);
      await loadData();
    } catch (error) {
      console.error('Error deleting lead:', error);
      alert('Failed to delete lead');
    }
  };

  const openEditModal = (row: SheetRow) => {
    setEditingRow(row);
    // Ensure all field values are loaded, including empty values for fields that don't have data yet
    const allFormValues: Record<string, string> = {};
    fields.forEach(field => {
      allFormValues[field.field_name] = row.values[field.field_name] || '';
    });
    setFormValues(allFormValues);
    setShowEditModal(true);
  };


  const views = [
    { id: 'all' as ViewType, label: 'All Leads', icon: Columns },
    { id: 'today-followups' as ViewType, label: "Today's Follow-Ups", icon: Calendar, badge: todayFollowUpCount },
    { id: 'needs-followup' as ViewType, label: 'Needs Follow-Up', icon: AlertCircle, badge: overdueCount },
    { id: 'replied' as ViewType, label: 'Replied', icon: MessageSquare },
    { id: 'hot-leads' as ViewType, label: 'Hot Leads', icon: Flame },
    { id: 'pipeline' as ViewType, label: 'Pipeline', icon: Columns },
    { id: 'call-scheduled' as ViewType, label: 'Call Scheduled', icon: Phone },
    { id: 'proposals-sent' as ViewType, label: 'Proposals Sent', icon: FileText },
    { id: 'closed-won' as ViewType, label: 'Closed Won', icon: CheckCircle },
    { id: 'closed-lost' as ViewType, label: 'Closed Lost', icon: XCircle },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-gray-500">Loading leads...</p>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      <div className="mb-4">
        <div className="flex items-center gap-2 overflow-x-auto px-2">
          {views.map((view) => {
            const Icon = view.icon;
            return (
              <button
                key={view.id}
                onClick={() => setActiveView(view.id)}
                className={`px-4 py-2 text-sm font-medium whitespace-nowrap flex items-center gap-2 border-b-2 transition-colors ${
                  activeView === view.id
                    ? 'text-blue-600 border-blue-600'
                    : 'text-gray-600 border-transparent hover:text-gray-900'
                }`}
              >
                <Icon className="w-4 h-4" />
                {view.label}
                {view.badge !== undefined && view.badge > 0 && (
                  <span className="bg-red-500 text-white text-xs rounded-full px-2 py-0.5">
                    {view.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex-1 overflow-auto">
        {activeView === 'pipeline' ? (
          <PipelineKanbanView
            rows={filteredRows}
            fields={fields}
            onEdit={openEditModal}
            onDelete={handleDeleteRow}
          />
        ) : (
          <LeadsTable
            fields={fields}
            rows={filteredRows}
            onEdit={openEditModal}
            onDelete={handleDeleteRow}
          />
        )}
      </div>

      <div className="mt-4 flex justify-end">
        <Button onClick={() => setShowAddModal(true)}>
          Add Lead
        </Button>
      </div>

      <Modal
        isOpen={showAddModal}
        onClose={() => {
          setShowAddModal(false);
          setFormValues({});
        }}
        title="Add New Lead"
        maxWidth="max-w-[850px]"
      >
        <form onSubmit={handleAddRow}>
          <LeadForm
            fields={fields}
            values={formValues}
            onChange={(fieldName, value) =>
              setFormValues((prev) => ({ ...prev, [fieldName]: value }))
            }
          />
          <div className="flex gap-3 justify-end mt-8 pt-6 border-t border-gray-200">
            <Button
              variant="secondary"
              onClick={() => {
                setShowAddModal(false);
                setFormValues({});
              }}
            >
              Cancel
            </Button>
            <Button type="submit">Add Lead</Button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={showEditModal}
        onClose={() => {
          setShowEditModal(false);
          setFormValues({});
          setEditingRow(null);
        }}
        title="Edit Lead"
        maxWidth="max-w-[850px]"
      >
        <form onSubmit={handleEditRow}>
          <LeadForm
            fields={fields}
            values={formValues}
            onChange={(fieldName, value) =>
              setFormValues((prev) => ({ ...prev, [fieldName]: value }))
            }
            rowId={editingRow?.id}
          />
          <div className="flex gap-3 justify-end mt-8 pt-6 border-t border-gray-200">
            <Button
              variant="secondary"
              onClick={() => {
                setShowEditModal(false);
                setFormValues({});
                setEditingRow(null);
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

function PipelineKanbanView({
  rows,
  fields,
  onEdit,
  onDelete,
}: {
  rows: SheetRow[];
  fields: SheetField[];
  onEdit: (row: SheetRow) => void;
  onDelete: (rowId: string) => void;
}) {
  const statuses = ['lead', 'contacted', 'replied', 'call_scheduled', 'proposal_sent'];
  
  const groupedRows = statuses.reduce((acc, status) => {
    acc[status] = rows.filter(row => row.values.status === status);
    return acc;
  }, {} as Record<string, SheetRow[]>);

  return (
    <div className="flex gap-4 overflow-x-auto pb-4">
      {statuses.map((status) => (
        <div key={status} className="flex-shrink-0 w-80 bg-gray-50 rounded-lg p-4">
          <h3 className="font-semibold text-gray-900 mb-3 capitalize">
            {status.replace('_', ' ')} ({groupedRows[status]?.length || 0})
          </h3>
          <div className="space-y-2">
            {groupedRows[status]?.map((row) => (
              <div
                key={row.id}
                onClick={() => onEdit(row)}
                className="bg-white p-3 rounded border border-gray-200 cursor-pointer hover:shadow-md transition-shadow"
              >
                <div className="font-medium text-sm text-gray-900">
                  {row.values.leadName || 'Unnamed Lead'}
                </div>
                {row.values.leadQuality && (
                  <div className="text-xs text-gray-500 mt-1">
                    Quality: {row.values.leadQuality}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

