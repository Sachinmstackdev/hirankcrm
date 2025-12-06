import { useState, useEffect } from 'react';
import { Plus, Settings, Download } from 'lucide-react';
import { sheetService, Sheet, SheetField, SheetRow } from '../services/sheetService';
import { DynamicTable } from './DynamicTable';
import { Modal } from './Modal';
import { Button } from './Button';
import { DynamicForm } from './DynamicForm';
import { SocialProfilesField } from './SocialProfilesField';
import { LeadsView } from './LeadsView';
import { ScriptsView } from './ScriptsView';

interface SheetViewProps {
  sheet: Sheet;
  nicheId?: string;
  onRefresh?: () => void;
}

export function SheetView({ sheet, nicheId = '' }: SheetViewProps) {
  const [fields, setFields] = useState<SheetField[]>([]);
  const [rows, setRows] = useState<SheetRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showFieldsModal, setShowFieldsModal] = useState(false);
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
      setFields(fieldsData);
      setRows(rowsData);
    } catch (error) {
      console.error('Error loading sheet data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddRow = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await sheetService.createRow(sheet.id, formValues);
      await loadData();
      setFormValues({});
      setShowAddModal(false);
    } catch (error) {
      console.error('Error creating row:', error);
      alert('Failed to create row');
    }
  };

  const handleEditRow = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRow) return;

    try {
      await sheetService.updateRow(editingRow.id, formValues);
      await loadData();
      setFormValues({});
      setEditingRow(null);
      setShowEditModal(false);
    } catch (error) {
      console.error('Error updating row:', error);
      alert('Failed to update row');
    }
  };

  const handleDeleteRow = async (rowId: string) => {
    if (!confirm('Are you sure you want to delete this row?')) return;

    try {
      await sheetService.deleteRow(rowId);
      await loadData();
    } catch (error) {
      console.error('Error deleting row:', error);
      alert('Failed to delete row');
    }
  };

  const openEditModal = (row: SheetRow) => {
    setEditingRow(row);
    setFormValues(row.values);
    setShowEditModal(true);
  };

  const exportToCSV = () => {
    if (rows.length === 0) {
      alert('No data to export');
      return;
    }

    const headers = fields.map(f => f.field_name).join(',');
    const data = rows.map(row =>
      fields.map(f => {
        const value = row.values[f.field_name] || '';
        return `"${value.replace(/"/g, '""')}"`;
      }).join(',')
    ).join('\n');

    const csv = `${headers}\n${data}`;
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${sheet.sheet_name}_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-gray-500">Loading...</p>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">{sheet.sheet_name}</h2>
          {sheet.description && (
            <p className="text-sm text-gray-500 mt-1">{sheet.description}</p>
          )}
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={exportToCSV}>
            <Download className="w-4 h-4 mr-2" />
            Export CSV
          </Button>
          <Button variant="secondary" onClick={() => setShowFieldsModal(true)}>
            <Settings className="w-4 h-4 mr-2" />
            Manage Fields
          </Button>
          <Button onClick={() => setShowAddModal(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Add Row
          </Button>
        </div>
      </div>

      {sheet.sheet_name === 'Leads' && fields.length > 0 ? (
        <LeadsView sheet={sheet} nicheId={nicheId} />
      ) : sheet.sheet_name === 'Scripts' && fields.length > 0 ? (
        <ScriptsView sheet={sheet} nicheId={nicheId} />
      ) : fields.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
          <p className="text-gray-500 mb-4">No fields defined yet.</p>
          <Button onClick={() => setShowFieldsModal(true)}>
            <Settings className="w-4 h-4 mr-2" />
            Add Fields
          </Button>
        </div>
      ) : (
        <DynamicTable
          fields={fields}
          rows={rows}
          onEdit={openEditModal}
          onDelete={handleDeleteRow}
        />
      )}

      <Modal
        isOpen={showAddModal}
        onClose={() => {
          setShowAddModal(false);
          setFormValues({});
        }}
        title={`Add Row to ${sheet.sheet_name}`}
      >
        <form onSubmit={handleAddRow}>
          <DynamicForm
            fields={fields}
            values={formValues}
            onChange={(fieldName, value) =>
              setFormValues((prev) => ({ ...prev, [fieldName]: value }))
            }
          />
          <div className="flex gap-2 justify-end mt-6">
            <Button
              variant="secondary"
              onClick={() => {
                setShowAddModal(false);
                setFormValues({});
              }}
            >
              Cancel
            </Button>
            <Button type="submit">Add Row</Button>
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
        title={`Edit Row`}
      >
        <form onSubmit={handleEditRow}>
          <DynamicForm
            fields={fields}
            values={formValues}
            onChange={(fieldName, value) =>
              setFormValues((prev) => ({ ...prev, [fieldName]: value }))
            }
          />
          {editingRow && (
            <div className="mt-6 pt-6 border-t border-gray-200">
              <SocialProfilesField rowId={editingRow.id} />
            </div>
          )}
          <div className="flex gap-2 justify-end mt-6">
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

      <FieldsManager
        isOpen={showFieldsModal}
        onClose={() => setShowFieldsModal(false)}
        sheetId={sheet.id}
        onUpdate={loadData}
      />
    </div>
  );
}

interface FieldsManagerProps {
  isOpen: boolean;
  onClose: () => void;
  sheetId: string;
  onUpdate: () => void;
}

function FieldsManager({ isOpen, onClose, sheetId, onUpdate }: FieldsManagerProps) {
  const [fields, setFields] = useState<SheetField[]>([]);
  const [showAddField, setShowAddField] = useState(false);
  const [newField, setNewField] = useState({
    field_name: '',
    field_type: 'text',
    required: false,
    field_options: {}
  });
  const [enumValues, setEnumValues] = useState('');

  useEffect(() => {
    if (isOpen) {
      loadFields();
    }
  }, [isOpen, sheetId]);

  const loadFields = async () => {
    try {
      const data = await sheetService.getFields(sheetId);
      setFields(data);
    } catch (error) {
      console.error('Error loading fields:', error);
    }
  };

  const handleAddField = async (e: React.FormEvent) => {
    e.preventDefault();

    const fieldData = {
      ...newField,
      sheet_id: sheetId,
      display_order: fields.length,
      field_options: newField.field_type === 'enum'
        ? { values: enumValues.split(',').map(v => v.trim()).filter(Boolean) }
        : {}
    };

    try {
      await sheetService.createField(fieldData);
      await loadFields();
      onUpdate();
      setNewField({ field_name: '', field_type: 'text', required: false, field_options: {} });
      setEnumValues('');
      setShowAddField(false);
    } catch (error) {
      console.error('Error creating field:', error);
      alert('Failed to create field');
    }
  };

  const handleDeleteField = async (fieldId: string) => {
    if (!confirm('Are you sure? This will delete all data in this field.')) return;

    try {
      await sheetService.deleteField(fieldId);
      await loadFields();
      onUpdate();
    } catch (error) {
      console.error('Error deleting field:', error);
      alert('Failed to delete field');
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Manage Fields">
      <div className="space-y-4">
        {fields.length > 0 && (
          <div className="space-y-2">
            <h3 className="font-semibold text-gray-900">Current Fields</h3>
            {fields.map((field) => (
              <div
                key={field.id}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
              >
                <div>
                  <p className="font-medium text-gray-900">{field.field_name}</p>
                  <p className="text-sm text-gray-500">
                    Type: {field.field_type}
                    {field.required && ' • Required'}
                  </p>
                </div>
                <Button variant="danger" onClick={() => handleDeleteField(field.id)}>
                  Delete
                </Button>
              </div>
            ))}
          </div>
        )}

        {!showAddField ? (
          <Button onClick={() => setShowAddField(true)} className="w-full">
            <Plus className="w-4 h-4 mr-2" />
            Add New Field
          </Button>
        ) : (
          <form onSubmit={handleAddField} className="p-4 bg-gray-50 rounded-lg">
            <h3 className="font-semibold text-gray-900 mb-4">New Field</h3>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Field Name *
              </label>
              <input
                type="text"
                value={newField.field_name}
                onChange={(e) => setNewField({ ...newField, field_name: e.target.value })}
                placeholder="e.g., customer_name"
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Field Type *
              </label>
              <select
                value={newField.field_type}
                onChange={(e) => setNewField({ ...newField, field_type: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="text">Text</option>
                <option value="longtext">Long Text</option>
                <option value="number">Number</option>
                <option value="boolean">Boolean</option>
                <option value="date">Date</option>
                <option value="enum">Dropdown</option>
                <option value="url">URL</option>
              </select>
            </div>

            {newField.field_type === 'enum' && (
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Options (comma-separated) *
                </label>
                <input
                  type="text"
                  value={enumValues}
                  onChange={(e) => setEnumValues(e.target.value)}
                  placeholder="e.g., hot, warm, cold"
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            )}

            <div className="mb-4 flex items-center">
              <input
                type="checkbox"
                id="required"
                checked={newField.required}
                onChange={(e) => setNewField({ ...newField, required: e.target.checked })}
                className="w-4 h-4 text-blue-600 border-gray-300 rounded"
              />
              <label htmlFor="required" className="ml-2 text-sm font-medium text-gray-700">
                Required field
              </label>
            </div>

            <div className="flex gap-2">
              <Button
                variant="secondary"
                onClick={() => {
                  setShowAddField(false);
                  setNewField({ field_name: '', field_type: 'text', required: false, field_options: {} });
                  setEnumValues('');
                }}
              >
                Cancel
              </Button>
              <Button type="submit">Add Field</Button>
            </div>
          </form>
        )}
      </div>
    </Modal>
  );
}
