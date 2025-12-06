import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LoadingSpinner } from './LoadingSpinner';

interface AuthState {
  nicheId: string;
  sheetId: string;
  googleSheetId: string;
  googleSheetName: string;
}

export function GoogleAuthCallback() {
  const navigate = useNavigate();
  const [error, setError] = useState('');

  useEffect(() => {
    const handleCallback = async () => {
      try {
        const params = new URLSearchParams(window.location.search);
        const code = params.get('code');
        const state = params.get('state');

        if (!code) {
          const errorCode = params.get('error');
          setError(errorCode === 'access_denied' ? 'Access denied' : 'Failed to get authorization code');
          setTimeout(() => navigate('/'), 3000);
          return;
        }

        if (!state) {
          setError('Invalid state parameter');
          setTimeout(() => navigate('/'), 3000);
          return;
        }

        const stateData = JSON.parse(state) as AuthState;
        const { nicheId, sheetId, googleSheetId, googleSheetName } = stateData;

        const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
        const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

        const response = await fetch(`${supabaseUrl}/functions/v1/google-sheets-auth`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${anonKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            code,
            nicheId,
            sheetId,
            googleSheetId,
            googleSheetName
          })
        });

        if (!response.ok) {
          const errorData = await response.json();
          setError(errorData.error || 'Failed to connect Google Sheets');
          setTimeout(() => navigate('/'), 3000);
          return;
        }

        setTimeout(() => navigate('/'), 2000);
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Unknown error';
        setError(errorMessage);
        setTimeout(() => navigate('/'), 3000);
      }
    };

    handleCallback();
  }, [navigate]);

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Error</h1>
          <p className="text-gray-600 mb-4">{error}</p>
          <p className="text-sm text-gray-500">Redirecting...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50">
      <div className="text-center">
        <LoadingSpinner />
        <p className="mt-4 text-gray-600">Connecting to Google Sheets...</p>
      </div>
    </div>
  );
}
