import { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import api from '../api/client';
import { Link } from 'react-router-dom';
import { Calendar, Ticket, QrCode, TrendingUp } from 'lucide-react';

export default function DashboardPage() {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [subscription, setSubscription] = useState(null);

  useEffect(() => {
    api.get('/events').then(({ data }) => setEvents(data));
    api.get('/subscription').then(({ data }) => setSubscription(data));
  }, []);

  const totalTickets = events.reduce((sum, e) => sum + (e.tickets_count || 0), 0);
  const publishedEvents = events.filter((e) => e.status === 'published').length;

  return (
    <div className="max-w-6xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Welcome, {user?.name}</h1>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-white rounded-xl shadow p-6">
          <div className="flex items-center gap-3">
            <Calendar className="text-indigo-600" size={24} />
            <div>
              <p className="text-sm text-gray-500">Total Events</p>
              <p className="text-2xl font-bold">{events.length}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow p-6">
          <div className="flex items-center gap-3">
            <TrendingUp className="text-green-600" size={24} />
            <div>
              <p className="text-sm text-gray-500">Published</p>
              <p className="text-2xl font-bold">{publishedEvents}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow p-6">
          <div className="flex items-center gap-3">
            <Ticket className="text-blue-600" size={24} />
            <div>
              <p className="text-sm text-gray-500">Total Tickets</p>
              <p className="text-2xl font-bold">{totalTickets}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow p-6">
          <div className="flex items-center gap-3">
            <QrCode className="text-purple-600" size={24} />
            <div>
              <p className="text-sm text-gray-500">Tickets Left</p>
              <p className="text-2xl font-bold">{subscription?.tickets_remaining ?? '—'}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold">Your Events</h2>
        <Link to="/events/create" className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 text-sm">
          + New Event
        </Link>
      </div>

      <div className="bg-white rounded-xl shadow overflow-hidden">
        {events.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No events yet. Create your first event!</p>
        ) : (
          <table className="w-full">
            <thead className="bg-gray-50 text-sm text-gray-600">
              <tr>
                <th className="text-left p-4">Title</th>
                <th className="text-left p-4">Date</th>
                <th className="text-left p-4">Status</th>
                <th className="text-left p-4">Tickets</th>
                <th className="text-left p-4"></th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {events.map((event) => (
                <tr key={event.id} className="hover:bg-gray-50">
                  <td className="p-4 font-medium">{event.title}</td>
                  <td className="p-4 text-sm text-gray-600">{event.start_date} - {event.end_date}</td>
                  <td className="p-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      event.status === 'published' ? 'bg-green-100 text-green-700' :
                      event.status === 'draft' ? 'bg-gray-100 text-gray-600' :
                      'bg-red-100 text-red-700'
                    }`}>{event.status}</span>
                  </td>
                  <td className="p-4 text-sm">{event.tickets_count || 0}</td>
                  <td className="p-4">
                    <Link to={`/events/${event.id}`} className="text-indigo-600 hover:underline text-sm">Manage</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
