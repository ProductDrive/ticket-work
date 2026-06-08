import { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import api from '../api/client';
import { Link } from 'react-router-dom';

export default function EventsListPage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/events')
      .then(({ data }) => setEvents(data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="text-center py-8">Loading...</p>;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">All Events</h1>
        <Link to="/events/create" className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 text-sm">
          + New Event
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {events.map((event) => (
          <div key={event.id} className="bg-white rounded-xl shadow p-6 hover:shadow-md transition">
            <h3 className="font-semibold text-lg mb-2">{event.title}</h3>
            <p className="text-sm text-gray-500 mb-1">{event.start_date} - {event.end_date}</p>
            <p className="text-sm text-gray-500 mb-3">{event.venue_address}</p>
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
              event.status === 'published' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
            }`}>{event.status}</span>
            <div className="mt-4 flex gap-2">
              <Link to={`/events/${event.id}`} className="text-indigo-600 hover:underline text-sm">Manage</Link>
              <Link to={`/events/${event.id}/tickets`} className="text-indigo-600 hover:underline text-sm">Tickets</Link>
            </div>
          </div>
        ))}
        {events.length === 0 && <p className="col-span-3 text-center text-gray-500 py-8">No events yet</p>}
      </div>
    </div>
  );
}
