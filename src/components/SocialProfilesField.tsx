import { useState, useEffect } from 'react';
import { Plus, Trash2, ExternalLink } from 'lucide-react';
import { socialProfilesService, SocialProfile, SOCIAL_PLATFORMS } from '../services/socialProfilesService';
import { Button } from './Button';

interface SocialProfilesFieldProps {
  rowId: string;
}

export function SocialProfilesField({ rowId }: SocialProfilesFieldProps) {
  const [profiles, setProfiles] = useState<SocialProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [newPlatform, setNewPlatform] = useState('website');
  const [newLink, setNewLink] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    loadProfiles();
  }, [rowId]);

  const loadProfiles = async () => {
    try {
      setLoading(true);
      const data = await socialProfilesService.getByRow(rowId);
      setProfiles(data);
    } catch (err) {
      console.error('Error loading profiles:', err);
      setError('Failed to load profiles');
    } finally {
      setLoading(false);
    }
  };

  const handleAddProfile = async () => {
    if (!newLink.trim()) {
      setError('Please enter a profile link');
      return;
    }

    try {
      setError('');
      await socialProfilesService.create({
        row_id: rowId,
        platform: newPlatform,
        profile_link: newLink.trim(),
      });
      setNewLink('');
      setNewPlatform('website');
      setShowAdd(false);
      await loadProfiles();
    } catch (err) {
      console.error('Error adding profile:', err);
      setError('Failed to add profile');
    }
  };

  const handleDeleteProfile = async (id: string) => {
    if (!confirm('Delete this profile?')) return;

    try {
      await socialProfilesService.delete(id);
      await loadProfiles();
    } catch (err) {
      console.error('Error deleting profile:', err);
      setError('Failed to delete profile');
    }
  };

  const getPlatformLabel = (platform: string) => {
    return SOCIAL_PLATFORMS.find(p => p.value === platform)?.label || platform;
  };

  if (loading) {
    return <div className="text-sm text-gray-500">Loading profiles...</div>;
  }

  return (
    <div className="space-y-3">
      <label className="block text-sm font-medium text-gray-700">Social Profiles</label>

      {error && <div className="text-sm text-red-600 bg-red-50 p-2 rounded">{error}</div>}

      <div className="space-y-2">
        {profiles.length === 0 ? (
          <p className="text-sm text-gray-500">No social profiles added yet</p>
        ) : (
          profiles.map(profile => (
            <div key={profile.id} className="flex items-center justify-between bg-gray-50 p-3 rounded border border-gray-200">
              <div className="flex-1">
                <div className="font-medium text-sm text-gray-900">{getPlatformLabel(profile.platform)}</div>
                <a
                  href={profile.profile_link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-blue-600 hover:text-blue-700 truncate flex items-center gap-1 mt-0.5"
                >
                  {profile.profile_link}
                  <ExternalLink className="w-3 h-3 flex-shrink-0" />
                </a>
              </div>
              <button
                onClick={() => handleDeleteProfile(profile.id)}
                className="ml-2 p-1.5 text-red-600 hover:bg-red-100 rounded transition-colors flex-shrink-0"
                title="Delete profile"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))
        )}
      </div>

      {!showAdd ? (
        <Button
          variant="secondary"
          onClick={() => setShowAdd(true)}
          className="w-full flex items-center justify-center gap-2"
          size="sm"
        >
          <Plus className="w-4 h-4" />
          Add Profile
        </Button>
      ) : (
        <div className="bg-blue-50 p-3 rounded border border-blue-200 space-y-2">
          <div>
            <label htmlFor="social-platform-select" className="block text-xs font-medium text-gray-700 mb-1">Platform</label>
            <select
              id="social-platform-select"
              value={newPlatform}
              onChange={(e) => setNewPlatform(e.target.value)}
              className="w-full px-2 py-1.5 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              aria-label="Select social media platform"
            >
              {SOCIAL_PLATFORMS.map(platform => (
                <option key={platform.value} value={platform.value}>
                  {platform.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Profile Link</label>
            <input
              type="text"
              value={newLink}
              onChange={(e) => {
                setNewLink(e.target.value);
                setError('');
              }}
              placeholder="https://..."
              className="w-full px-2 py-1.5 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex gap-2 justify-end">
            <button
              onClick={() => {
                setShowAdd(false);
                setNewLink('');
                setError('');
              }}
              className="px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-100 rounded transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleAddProfile}
              className="px-3 py-1.5 text-sm bg-blue-600 text-white hover:bg-blue-700 rounded transition-colors"
            >
              Add
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
