import { useState, useEffect } from 'react';
import { Plus, X, Calendar as CalendarIcon } from 'lucide-react';
import { Niche } from '../services/nicheService';
import { sheetService, Sheet } from '../services/sheetService';
import { SheetView } from './SheetView';
import { Calendar } from './Calendar';
import { Modal } from './Modal';
import { Input } from './Input';
import { Button } from './Button';

interface NicheDashboardProps {
  niche: Niche;
}

type ViewType = 'sheets' | 'calendar';

export function NicheDashboard({ niche }: NicheDashboardProps) {
  const [sheets, setSheets] = useState<Sheet[]>([]);
  const [activeSheet, setActiveSheet] = useState<Sheet | null>(null);
  const [activeView, setActiveView] = useState<ViewType>('sheets');
  const [loading, setLoading] = useState(true);
  const [showAddSheet, setShowAddSheet] = useState(false);
  const [newSheetName, setNewSheetName] = useState('');
  const [newSheetDesc, setNewSheetDesc] = useState('');

  useEffect(() => {
    loadSheets();
  }, [niche.id]);

  const loadSheets = async () => {
    try {
      setLoading(true);
      const data = await sheetService.getByNiche(niche.id);
      setSheets(data);
      if (data.length > 0 && !activeSheet) {
        setActiveSheet(data[0]);
      }
    } catch (error) {
      console.error('Error loading sheets:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddSheet = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSheetName.trim()) return;

    try {
      await sheetService.create(niche.id, newSheetName.trim(), newSheetDesc.trim());
      await loadSheets();
      setNewSheetName('');
      setNewSheetDesc('');
      setShowAddSheet(false);
    } catch (error) {
      console.error('Error creating sheet:', error);
      alert('Failed to create sheet');
    }
  };

  const handleDeleteSheet = async (sheetId: string, sheetName: string) => {
    if (!confirm(`Are you sure you want to delete "${sheetName}"? All data will be lost.`)) {
      return;
    }

    try {
      await sheetService.delete(sheetId);
      await loadSheets();
      if (activeSheet?.id === sheetId) {
        setActiveSheet(sheets[0] || null);
      }
    } catch (error) {
      console.error('Error deleting sheet:', error);
      alert('Failed to delete sheet');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-gray-500">Loading...</p>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-white">
      <div className="border-b border-gray-200">
        <div className="px-6 py-4">
          <h1 className="text-3xl font-bold text-gray-900">{niche.name}</h1>
        </div>

        <div className="px-6 flex items-center gap-2 overflow-x-auto border-b border-gray-200">
          <button
            onClick={() => setActiveView('sheets')}
            className={`px-4 py-3 font-medium text-sm transition-colors whitespace-nowrap border-b-2 ${
              activeView === 'sheets'
                ? 'text-blue-600 border-blue-600'
                : 'text-gray-600 border-transparent hover:text-gray-900'
            }`}
          >
            Sheets
          </button>
          <button
            onClick={() => setActiveView('calendar')}
            className={`px-4 py-3 font-medium text-sm transition-colors whitespace-nowrap border-b-2 flex items-center gap-1 ${
              activeView === 'calendar'
                ? 'text-blue-600 border-blue-600'
                : 'text-gray-600 border-transparent hover:text-gray-900'
            }`}
          >
            <CalendarIcon className="w-4 h-4" />
            Follow-ups
          </button>
        </div>

        {activeView === 'sheets' && (
          <div className="px-6 flex items-center gap-2 overflow-x-auto">
            {sheets.map((sheet) => (
              <div key={sheet.id} className="relative group">
                <button
                  onClick={() => setActiveSheet(sheet)}
                  className={`px-4 py-3 font-medium text-sm transition-colors whitespace-nowrap ${
                    activeSheet?.id === sheet.id
                      ? 'text-blue-600 border-b-2 border-blue-600'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {sheet.sheet_name}
                </button>
                <button
                  onClick={() => handleDeleteSheet(sheet.id, sheet.sheet_name)}
                  className="absolute -top-1 -right-1 opacity-0 group-hover:opacity-100 bg-red-500 text-white rounded-full p-1 transition-opacity"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
            <button
              onClick={() => setShowAddSheet(true)}
              className="px-4 py-3 text-sm font-medium text-blue-600 hover:text-blue-700 flex items-center gap-1 whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              Add Sheet
            </button>
          </div>
        )}
      </div>

      <div className="flex-1 overflow-y-auto">
        {activeView === 'sheets' ? (
          <div className="p-6 h-full overflow-y-auto">
            {activeSheet ? (
              <SheetView key={activeSheet.id} sheet={activeSheet} nicheId={niche.id} />
            ) : (
              <div className="text-center py-12">
                <p className="text-gray-500 mb-4">No sheets yet.</p>
                <Button onClick={() => setShowAddSheet(true)}>
                  <Plus className="w-4 h-4 mr-2" />
                  Create First Sheet
                </Button>
              </div>
            )}
          </div>
        ) : (
          <Calendar nicheId={niche.id} />
        )}
      </div>

      <Modal
        isOpen={showAddSheet}
        onClose={() => setShowAddSheet(false)}
        title="Create New Sheet"
      >
        <form onSubmit={handleAddSheet}>
          <Input
            label="Sheet Name"
            value={newSheetName}
            onChange={setNewSheetName}
            placeholder="e.g., Contacts, Projects, Tasks"
            required
          />
          <Input
            label="Description"
            value={newSheetDesc}
            onChange={setNewSheetDesc}
            placeholder="What is this sheet for?"
            textarea
            rows={2}
          />
          <div className="flex gap-2 justify-end mt-4">
            <Button variant="secondary" onClick={() => setShowAddSheet(false)}>
              Cancel
            </Button>
            <Button type="submit">Create Sheet</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
