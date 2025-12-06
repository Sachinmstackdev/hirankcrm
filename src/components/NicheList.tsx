import { useState, useEffect } from 'react';
import { Plus, Folder, Trash2 } from 'lucide-react';
import { nicheService, Niche } from '../services/nicheService';
import { Modal } from './Modal';
import { Input } from './Input';
import { Button } from './Button';

interface NicheListProps {
  onSelectNiche: (niche: Niche) => void;
  selectedNicheId: string | null;
}

export function NicheList({ onSelectNiche, selectedNicheId }: NicheListProps) {
  const [niches, setNiches] = useState<Niche[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [nicheName, setNicheName] = useState('');
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    loadNiches();
  }, []);

  const loadNiches = async () => {
    try {
      setLoading(true);
      const data = await nicheService.getAll();
      setNiches(data);
    } catch (error) {
      console.error('Error loading niches:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nicheName.trim()) return;

    try {
      setCreating(true);
      const nicheId = await nicheService.create(nicheName.trim());
      await nicheService.createDefaultSheets(nicheId);
      await loadNiches();
      setNicheName('');
      setShowModal(false);
    } catch (error) {
      console.error('Error creating niche:', error);
      alert('Failed to create niche');
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete "${name}"? This will delete all sheets and data inside it.`)) {
      return;
    }

    try {
      await nicheService.delete(id);
      await loadNiches();
      if (selectedNicheId === id) {
        window.location.reload();
      }
    } catch (error) {
      console.error('Error deleting niche:', error);
      alert('Failed to delete niche');
    }
  };

  if (loading) {
    return (
      <div className="p-4 text-gray-500">
        Loading niches...
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-gray-900 text-white">
      <div className="p-5 border-b border-gray-800">
        <h1 className="text-2xl font-bold text-white mb-1">HiRank CRM</h1>
        <p className="text-xs text-gray-400 mb-4">HiRank + iDock</p>
        <button
          onClick={() => setShowModal(true)}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 rounded-lg transition-all font-medium shadow-lg hover:shadow-xl"
        >
          <Plus className="w-4 h-4" />
          Add Niche
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-3 custom-scrollbar">
        {niches.length === 0 ? (
          <div className="text-center py-8 text-gray-400 text-sm">
            No niches yet. Create one to get started!
          </div>
        ) : (
          <div className="space-y-2">
            {niches.map((niche) => (
              <div
                key={niche.id}
                className={`group flex items-center justify-between p-3 rounded-lg cursor-pointer transition-all ${
                  selectedNicheId === niche.id
                    ? 'bg-blue-600 text-white shadow-lg'
                    : 'hover:bg-gray-800 text-gray-300 hover:shadow-md'
                }`}
              >
                <div
                  onClick={() => onSelectNiche(niche)}
                  className="flex items-center gap-3 flex-1"
                >
                  <Folder className={`w-5 h-5 ${selectedNicheId === niche.id ? 'text-white' : 'text-gray-400'}`} />
                  <span className="text-sm font-semibold truncate">{niche.name}</span>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDelete(niche.id, niche.name);
                  }}
                  className="opacity-0 group-hover:opacity-100 p-1.5 hover:bg-red-600 rounded transition-all"
                  title="Delete niche"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Create New Niche">
        <form onSubmit={handleCreate}>
          <Input
            label="Niche Name"
            value={nicheName}
            onChange={setNicheName}
            placeholder="e.g., Real Estate, SaaS, E-commerce"
            required
          />
          <div className="flex gap-2 justify-end mt-4">
            <Button variant="secondary" onClick={() => setShowModal(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={creating}>
              {creating ? 'Creating...' : 'Create Niche'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
