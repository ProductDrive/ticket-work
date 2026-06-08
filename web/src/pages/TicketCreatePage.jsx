import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../api/client';
import { Upload, FileDown } from 'lucide-react';

export default function TicketCreatePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [mode, setMode] = useState('single');
  const [singleForm, setSingleForm] = useState({ attendee_name: '', attendee_email: '', attendee_phone: '' });
  const [bulkData, setBulkData] = useState('');
  const [results, setResults] = useState(null);
  const [error, setError] = useState('');

  const createSingle = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/events/${id}/tickets`, singleForm);
      setSingleForm({ attendee_name: '', attendee_email: '', attendee_phone: '' });
      alert('Ticket created!');
      navigate(`/events/${id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed');
    }
  };

  const createBulk = async () => {
    try {
      const rows = bulkData.trim().split('\n').filter(Boolean).map((line) => {
        const [name, email, phone] = line.split(',').map((s) => s.trim());
        return { attendee_name: name, attendee_email: email, attendee_phone: phone || null };
      });

      const { data } = await api.post(`/events/${id}/tickets/bulk`, { tickets: rows });
      setResults(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Bulk import failed');
    }
  };

  const downloadCsvTemplate = () => {
    const csv = 'name,email,phone\nJohn Doe,john@example.com,+1234567890\nJane Smith,jane@example.com,+9876543210';
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'tickets-template.csv'; a.click();
  };

  return (
    <div className="max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Create Tickets</h1>
        <Link to={`/events/${id}`} className="text-indigo-600 hover:underline text-sm">Back to Event</Link>
      </div>

      <div className="flex gap-2 mb-6">
        <button onClick={() => setMode('single')}
          className={`px-4 py-2 rounded-lg text-sm ${mode === 'single' ? 'bg-indigo-600 text-white' : 'bg-gray-200'}`}>
          Single Ticket
        </button>
        <button onClick={() => setMode('bulk')}
          className={`px-4 py-2 rounded-lg text-sm ${mode === 'bulk' ? 'bg-indigo-600 text-white' : 'bg-gray-200'}`}>
          Bulk Import
        </button>
      </div>

      {error && <p className="text-red-500 text-sm mb-4">{error}</p>}

      {mode === 'single' ? (
        <form onSubmit={createSingle} className="bg-white rounded-xl shadow p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Attendee Name</label>
            <input type="text" required value={singleForm.attendee_name}
              onChange={(e) => setSingleForm({ ...singleForm, attendee_name: e.target.value })}
              className="w-full px-4 py-2 border rounded-lg" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input type="email" required value={singleForm.attendee_email}
              onChange={(e) => setSingleForm({ ...singleForm, attendee_email: e.target.value })}
              className="w-full px-4 py-2 border rounded-lg" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Phone (optional)</label>
            <input type="tel" value={singleForm.attendee_phone}
              onChange={(e) => setSingleForm({ ...singleForm, attendee_phone: e.target.value })}
              className="w-full px-4 py-2 border rounded-lg" />
          </div>
          <button type="submit" className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700">
            Create Ticket
          </button>
        </form>
      ) : (
        <div className="bg-white rounded-xl shadow p-6 space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-600">Enter CSV data (name,email,phone) or upload a file</p>
            <button onClick={downloadCsvTemplate} className="text-indigo-600 text-sm flex items-center gap-1 hover:underline">
              <FileDown size={16} /> Template
            </button>
          </div>
          <textarea rows={10} value={bulkData} onChange={(e) => setBulkData(e.target.value)}
            placeholder={"John Doe,john@example.com,+1234567890\nJane Smith,jane@example.com,+9876543210"}
            className="w-full px-4 py-2 border rounded-lg font-mono text-sm" />
          <button onClick={createBulk} className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 flex items-center gap-2">
            <Upload size={16} /> Import Tickets
          </button>

          {results && (
            <div className="mt-4 p-4 bg-gray-50 rounded-lg">
              <p className="font-medium">Results:</p>
              <p className="text-green-600">{results.total_created} tickets created</p>
              {results.errors?.map((err, i) => <p key={i} className="text-red-500 text-sm">{err}</p>)}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
