import { useState } from 'react';
import api from '../api/client';
import { Search, CheckCircle, XCircle, AlertTriangle } from 'lucide-react';

export default function TicketScanPage() {
  const [code, setCode] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (code.trim().length < 8) return;
    setLoading(true);
    try {
      const { data } = await api.post('/tickets/scan', { code: code.trim().toUpperCase() });
      setResult(data);
    } catch (err) {
      setResult(err.response?.data || { valid: false, message: 'Request failed' });
    } finally {
      setLoading(false);
    }
  };

  const isSuccess = result?.valid === true;
  const isUsed = result?.message?.includes('used');

  return (
    <div className="max-w-lg mx-auto">
      <h1 className="text-2xl font-bold mb-6">Validate Ticket</h1>

      <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow p-6 mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">Ticket Code</label>
        <div className="flex gap-2">
          <input type="text" placeholder="Enter 8-digit code" maxLength={8} value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            className="flex-1 px-4 py-3 border rounded-lg text-lg tracking-widest font-mono uppercase focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none" />
          <button type="submit" disabled={loading || code.trim().length < 8}
            className="bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 disabled:opacity-50 flex items-center gap-2">
            <Search size={18} /> Validate
          </button>
        </div>
      </form>

      {result && (
        <div className={`rounded-xl shadow p-6 text-center ${isSuccess ? 'bg-white border-2 border-green-500' : isUsed ? 'bg-white border-2 border-amber-500' : 'bg-white border-2 border-red-500'}`}>
          {isSuccess ? (
            <CheckCircle size={64} className="text-green-600 mx-auto mb-3" />
          ) : isUsed ? (
            <AlertTriangle size={64} className="text-amber-500 mx-auto mb-3" />
          ) : (
            <XCircle size={64} className="text-red-500 mx-auto mb-3" />
          )}

          <h2 className={`text-2xl font-bold mb-2 ${isSuccess ? 'text-green-700' : isUsed ? 'text-amber-700' : 'text-red-700'}`}>
            {isSuccess ? 'VALID' : 'INVALID'}
          </h2>
          <p className="text-gray-600 mb-4">{result.message}</p>

          {result.ticket && (
            <div className="bg-gray-50 rounded-lg p-4 text-left space-y-2">
              <p className="text-sm"><span className="font-medium text-gray-500">Code:</span> <span className="font-mono">{result.ticket.code}</span></p>
              <p className="text-sm"><span className="font-medium text-gray-500">Attendee:</span> {result.ticket.attendee_name}</p>
              <p className="text-sm"><span className="font-medium text-gray-500">Email:</span> {result.ticket.attendee_email}</p>
              <p className="text-sm"><span className="font-medium text-gray-500">Event:</span> {result.ticket.event_title}</p>
              <p className="text-sm"><span className="font-medium text-gray-500">Scans:</span> {result.ticket.scan_count}/{result.ticket.max_scans}</p>
            </div>
          )}
        </div>
      )}

      {result && !result.ticket && (
        <p className="text-xs text-gray-400 text-center mt-4">No matching ticket found for this code.</p>
      )}
    </div>
  );
}
