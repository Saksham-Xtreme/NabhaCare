
import { useEffect, useState } from 'react';
import api from './lib/api';

function App() {
  const [serverStatus, setServerStatus] = useState('Connecting...');
  const [databaseStatus, setDatabaseStatus] = useState('Checking...');

  useEffect(() => {
    const checkConnection = async () => {
      try {
        const response = await api.get('/health');

        setServerStatus(response.data.message);
        setDatabaseStatus('Backend reachable');
      } catch (error) {
        console.error('Connection error:', error);

        setServerStatus('Backend connection failed');
        setDatabaseStatus('Unavailable');
      }
    };

    checkConnection();
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <div className="w-full max-w-lg rounded-2xl bg-white p-8 shadow-lg border border-slate-200">

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-blue-700">
            NabhaCare
          </h1>

          <p className="mt-2 text-slate-500">
            Telemedicine Access for Rural Healthcare in Nabha
          </p>
        </div>

        <div className="space-y-4">

          <div className="rounded-xl bg-slate-50 p-4">
            <p className="text-sm text-slate-500">
              Backend Status
            </p>

            <p className="mt-1 font-semibold text-slate-800">
              {serverStatus}
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 p-4">
            <p className="text-sm text-slate-500">
              API Connection
            </p>

            <p className="mt-1 font-semibold text-slate-800">
              {databaseStatus}
            </p>
          </div>

        </div>

        <p className="mt-8 text-center text-sm text-slate-400">
          NabhaCare | Academic MERN Project
        </p>

      </div>
    </div>
  );
}

export default App;
