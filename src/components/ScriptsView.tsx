import { useState, useEffect } from 'react';
import { Copy, Filter, Search } from 'lucide-react';
import { Sheet, SheetRow } from '../services/sheetService';
import { DynamicTable } from './DynamicTable';
import { Button } from './Button';
import { Modal } from './Modal';
import { DynamicForm } from './DynamicForm';
import { sheetService, SheetField } from '../services/sheetService';

interface ScriptsViewProps {
  sheet: Sheet;
  nicheId: string;
}

export function ScriptsView({ sheet, nicheId }: ScriptsViewProps) {
  const [fields, setFields] = useState<SheetField[]>([]);
  const [rows, setRows] = useState<SheetRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingRow, setEditingRow] = useState<SheetRow | null>(null);
  const [formValues, setFormValues] = useState<Record<string, string>>({});
  const [filterPlatform, setFilterPlatform] = useState<string>('all');
  const [filterPurpose, setFilterPurpose] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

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
      console.error('Error loading scripts:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredRows = rows.filter(row => {
    if (filterPlatform !== 'all' && row.values.platform !== filterPlatform) return false;
    if (filterPurpose !== 'all' && row.values.purpose !== filterPurpose) return false;
    if (searchQuery && !row.values.scriptName?.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !row.values.scriptText?.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  const platforms = Array.from(new Set(rows.map(r => r.values.platform).filter(Boolean)));
  const purposes = Array.from(new Set(rows.map(r => r.values.purpose).filter(Boolean)));

  const handleAddScript = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await sheetService.createRow(sheet.id, formValues);
      await loadData();
      setFormValues({});
      setShowAddModal(false);
    } catch (error) {
      console.error('Error creating script:', error);
      alert('Failed to create script');
    }
  };

  const handleEditScript = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRow) return;
    try {
      await sheetService.updateRow(editingRow.id, formValues);
      await loadData();
      setFormValues({});
      setEditingRow(null);
      setShowEditModal(false);
    } catch (error) {
      console.error('Error updating script:', error);
      alert('Failed to update script');
    }
  };

  const handleDeleteScript = async (rowId: string) => {
    if (!confirm('Are you sure you want to delete this script?')) return;
    try {
      await sheetService.deleteRow(rowId);
      await loadData();
    } catch (error) {
      console.error('Error deleting script:', error);
      alert('Failed to delete script');
    }
  };

  const handleCopyScript = (scriptText: string) => {
    navigator.clipboard.writeText(scriptText);
    alert('Script copied to clipboard!');
  };

  const openEditModal = (row: SheetRow) => {
    setEditingRow(row);
    setFormValues(row.values);
    setShowEditModal(true);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-gray-500">Loading scripts...</p>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      {/* Filters */}
      <div className="bg-white border-b border-gray-200 p-4 mb-4">
        <div className="flex flex-wrap gap-4 items-center">
          <div className="flex-1 min-w-[200px]">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search scripts..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-gray-500" />
            <select
              value={filterPlatform}
              onChange={(e) => setFilterPlatform(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Platforms</option>
              {platforms.map(p => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
            <select
              value={filterPurpose}
              onChange={(e) => setFilterPurpose(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Purposes</option>
              {purposes.map(p => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Scripts List */}
      <div className="flex-1 overflow-auto">
        {filteredRows.length === 0 ? (
          <div className="text-center py-12 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
            <p className="text-gray-500 mb-4">No scripts found.</p>
            <Button onClick={() => setShowAddModal(true)}>Add First Script</Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredRows.map((row) => (
              <div
                key={row.id}
                className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900 mb-1">
                      {row.values.scriptName || 'Unnamed Script'}
                    </h3>
                    <div className="flex flex-wrap gap-2 text-xs">
                      {row.values.platform && (
                        <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded">
                          {row.values.platform}
                        </span>
                      )}
                      {row.values.scriptType && (
                        <span className="bg-purple-100 text-purple-800 px-2 py-1 rounded">
                          {row.values.scriptType}
                        </span>
                      )}
                      {row.values.purpose && (
                        <span className="bg-green-100 text-green-800 px-2 py-1 rounded">
                          {row.values.purpose}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                {row.values.scriptText && (
                  <div className="mb-3">
                    <p className="text-sm text-gray-600 line-clamp-3">
                      {row.values.scriptText}
                    </p>
                  </div>
                )}
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => handleCopyScript(row.values.scriptText || '')}
                    className="flex-1"
                  >
                    <Copy className="w-4 h-4 mr-1" />
                    Copy
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => openEditModal(row)}
                  >
                    Edit
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="mt-4 flex justify-end">
        <Button onClick={() => setShowAddModal(true)}>Add Script</Button>
      </div>

      <Modal
        isOpen={showAddModal}
        onClose={() => {
          setShowAddModal(false);
          setFormValues({});
        }}
        title="Add New Script"
      >
        <form onSubmit={handleAddScript}>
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
            <Button type="submit">Add Script</Button>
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
        title="Edit Script"
      >
        <form onSubmit={handleEditScript}>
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

