import { useState, useEffect } from 'react';
import { Link2, Unlink2, Loader } from 'lucide-react';
import { Sheet } from '../services/sheetService';
import { googleSheetsService, GoogleSheetsConnection } from '../services/googleSheetsService';
import { Button } from './Button';
import { Input } from './Input';
import { Modal } from './Modal';

interface GoogleSheetsSettingsProps {
  sheet: Sheet;
  nicheId: string;
}

export function GoogleSheetsSettings({ sheet, nicheId }: GoogleSheetsSettingsProps) {
  const [connection, setConnection] = useState<GoogleSheetsConnection | null>(null);
  const [loading, setLoading] = useState(false);
  const [showConnectModal, setShowConnectModal] = useState(false);
  const [googleSheetId, setGoogleSheetId] = useState('');
  const [googleSheetName, setGoogleSheetName] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    loadConnection();
  }, [sheet.id]);

  const loadConnection = async () => {
    try {
      const conn = await googleSheetsService.getConnection(sheet.id);
      setConnection(conn);
    } catch (err) {
      console.error('Error loading connection:', err);
    }
  };

  const handleConnect = async () => {
    if (!googleSheetId.trim()) {
      setError('Please enter a Google Sheet ID');
      return;
    }

    try {
      setLoading(true);
      setError('');

      const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
      const redirectUri = `${window.location.origin}/auth/google/callback`;

      const scope = 'https://www.googleapis.com/auth/spreadsheets';
      const authUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
      authUrl.searchParams.append('client_id', clientId);
      authUrl.searchParams.append('redirect_uri', redirectUri);
      authUrl.searchParams.append('response_type', 'code');
      authUrl.searchParams.append('scope', scope);
      authUrl.searchParams.append('state', JSON.stringify({
        nicheId,
        sheetId: sheet.id,
        googleSheetId: googleSheetId.trim(),
        googleSheetName: googleSheetName.trim() || 'CRM Data'
      }));

      window.location.href = authUrl.toString();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to initiate connection';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleDisconnect = async () => {
    if (!connection) return;

    if (!confirm('Are you sure you want to disconnect this Google Sheet?')) {
      return;
    }

    try {
      setLoading(true);
      await googleSheetsService.deleteConnection(connection.id);
      setConnection(null);
      setGoogleSheetId('');
      setGoogleSheetName('');
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to disconnect';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
      <div className="flex items-start justify-between">
        <div>
          <h3 className="text-sm font-semibold text-gray-900">Google Sheets Sync</h3>
          <p className="text-sm text-gray-600 mt-1">
            {connection
              ? `Connected to: ${connection.google_sheet_name}`
              : 'Sync this sheet data to Google Sheets automatically'}
          </p>
        </div>
        <div className="flex gap-2">
          {connection ? (
            <Button
              variant="secondary"
              onClick={handleDisconnect}
              disabled={loading}
              className="flex items-center gap-2"
            >
              {loading ? <Loader className="w-4 h-4 animate-spin" /> : <Unlink2 className="w-4 h-4" />}
              Disconnect
            </Button>
          ) : (
            <Button
              onClick={() => setShowConnectModal(true)}
              disabled={loading}
              className="flex items-center gap-2"
            >
              {loading ? <Loader className="w-4 h-4 animate-spin" /> : <Link2 className="w-4 h-4" />}
              Connect
            </Button>
          )}
        </div>
      </div>

      {error && (
        <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded text-sm text-red-700">
          {error}
        </div>
      )}

      <Modal
        isOpen={showConnectModal}
        onClose={() => {
          setShowConnectModal(false);
          setError('');
        }}
        title="Connect Google Sheet"
      >
        <div className="space-y-4">
          <p className="text-sm text-gray-600">
            Enter the ID of your Google Sheet. You can find it in the URL of your sheet.
          </p>
          <Input
            label="Google Sheet ID"
            value={googleSheetId}
            onChange={setGoogleSheetId}
            placeholder="e.g., 1BxiMVs0XRA5nFMKUVfIKIVe6mPWYVhEuZPJ1xVj1qQE"
            required
          />
          <Input
            label="Sheet Name (optional)"
            value={googleSheetName}
            onChange={setGoogleSheetName}
            placeholder="e.g., Leads Data"
          />
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded text-sm text-red-700">
              {error}
            </div>
          )}
          <div className="flex gap-2 justify-end">
            <Button
              variant="secondary"
              onClick={() => {
                setShowConnectModal(false);
                setError('');
              }}
            >
              Cancel
            </Button>
            <Button onClick={handleConnect} disabled={loading}>
              {loading ? 'Connecting...' : 'Connect'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
