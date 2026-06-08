import { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { toPng } from 'html-to-image';
import api from '../api/client';
import { Download, Mail, Share2, Trash2, UserPlus, Image } from 'lucide-react';

export default function EventDetailPage() {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [imageTicket, setImageTicket] = useState(null);
  const [ticketForm, setTicketForm] = useState({ attendee_name: '', attendee_email: '', attendee_phone: '' });
  const imageRef = useRef(null);

  useEffect(() => {
    api.get(`/events/${id}`).then(({ data }) => {
      setEvent(data);
      setLoading(false);
    });
  }, [id]);

  const createTicket = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/events/${id}/tickets`, ticketForm);
      setTicketForm({ attendee_name: '', attendee_email: '', attendee_phone: '' });
      setShowCreate(false);
      const { data } = await api.get(`/events/${id}`);
      setEvent(data);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create ticket');
    }
  };

  const deleteTicket = async (ticketId) => {
    if (!confirm('Delete this ticket?')) return;
    await api.delete(`/tickets/${ticketId}`);
    const { data } = await api.get(`/events/${id}`);
    setEvent(data);
  };

  const downloadImage = async () => {
    if (!imageRef.current) return;
    try {
      const dataUrl = await toPng(imageRef.current, { quality: 1, pixelRatio: 2 });
      const link = document.createElement('a');
      link.download = `ticket-${imageTicket.code}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('Image capture failed', err);
    }
  };

  const shareImage = async () => {
    if (!imageRef.current) return;
    try {
      const dataUrl = await toPng(imageRef.current, { quality: 1, pixelRatio: 2 });
      const blob = await (await fetch(dataUrl)).blob();
      const file = new File([blob], `ticket-${imageTicket.code}.png`, { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: `Ticket ${imageTicket.code}` });
      } else {
        const link = document.createElement('a');
        link.download = `ticket-${imageTicket.code}.png`;
        link.href = dataUrl;
        link.click();
      }
    } catch (err) {
      if (err.name !== 'AbortError') console.error('Share failed', err);
    }
  };

  if (loading) return <p className="text-center py-8">Loading...</p>;
  if (!event) return <p className="text-center py-8">Event not found</p>;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">{event.title}</h1>
          <p className="text-gray-500">{event.venue_address} &middot; {event.start_date} - {event.end_date}</p>
        </div>
        <div className="flex gap-2">
          <Link to={`/events/${id}/tickets`} className="text-indigo-600 border border-indigo-600 px-4 py-2 rounded-lg hover:bg-indigo-50 text-sm">
            Bulk Import
          </Link>
          <button onClick={() => setShowCreate(!showCreate)}
            className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 text-sm flex items-center gap-2">
            <UserPlus size={16} /> Add Ticket
          </button>
        </div>
      </div>

      {showCreate && (
        <div className="bg-white rounded-xl shadow p-6 mb-6">
          <h2 className="font-semibold mb-4">Create Ticket</h2>
          <form onSubmit={createTicket} className="space-y-3">
            <div className="grid grid-cols-3 gap-3">
              <input type="text" placeholder="Attendee Name" required value={ticketForm.attendee_name}
                onChange={(e) => setTicketForm({ ...ticketForm, attendee_name: e.target.value })}
                className="px-4 py-2 border rounded-lg text-sm" />
              <input type="email" placeholder="Email" required value={ticketForm.attendee_email}
                onChange={(e) => setTicketForm({ ...ticketForm, attendee_email: e.target.value })}
                className="px-4 py-2 border rounded-lg text-sm" />
              <input type="tel" placeholder="Phone (optional)" value={ticketForm.attendee_phone}
                onChange={(e) => setTicketForm({ ...ticketForm, attendee_phone: e.target.value })}
                className="px-4 py-2 border rounded-lg text-sm" />
            </div>
            <div className="flex gap-2">
              <button type="submit" className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-indigo-700">
                Create Ticket
              </button>
              <button type="button" onClick={() => setShowCreate(false)}
                className="bg-gray-200 text-gray-700 px-4 py-2 rounded-lg text-sm">Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-xl shadow overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 text-sm text-gray-600">
            <tr>
              <th className="text-left p-4">Attendee</th>
              <th className="text-left p-4">Email</th>
              <th className="text-left p-4">Code</th>
              <th className="text-left p-4">Scans</th>
              <th className="text-left p-4">Status</th>
              <th className="text-left p-4">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {event.tickets?.length === 0 ? (
              <tr><td colSpan={6} className="text-center text-gray-500 py-8">No tickets yet</td></tr>
            ) : event.tickets?.map((ticket) => (
              <tr key={ticket.id} className="hover:bg-gray-50">
                <td className="p-4 font-medium">{ticket.attendee_name}</td>
                <td className="p-4 text-sm text-gray-600">{ticket.attendee_email}</td>
                <td className="p-4 font-mono text-sm">{ticket.code}</td>
                <td className="p-4 text-sm">{ticket.scan_count}/{ticket.max_scans}</td>
                <td className="p-4">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    ticket.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                  }`}>{ticket.status}</span>
                </td>
                <td className="p-4">
                  <div className="flex gap-2">
                    <button title="Download PDF" onClick={async () => {
                      const res = await api.get(`/tickets/${ticket.id}/pdf`, { responseType: 'blob' });
                      const url = URL.createObjectURL(res.data);
                      const a = document.createElement('a');
                      a.href = url; a.download = `ticket-${ticket.code}.pdf`; a.click();
                    }} className="text-gray-500 hover:text-indigo-600"><Download size={16} /></button>
                    <button title="Share as Image" onClick={() => setImageTicket(ticket)}
                      className="text-gray-500 hover:text-indigo-600"><Image size={16} /></button>
                    <button title="Share via Email" onClick={() => {
                      window.location.href = `mailto:${ticket.attendee_email}?subject=Ticket for ${event.title}&body=Your ticket code: ${ticket.code}`;
                    }} className="text-gray-500 hover:text-indigo-600"><Mail size={16} /></button>
                    <button title="Share via WhatsApp" onClick={() => {
                      const msg = `Ticket for ${event.title}%0ACode: ${ticket.code}%0ADate: ${event.start_date}%0AVenue: ${event.venue_address}`;
                      window.open(`https://wa.me/?text=${msg}`, '_blank');
                    }} className="text-gray-500 hover:text-indigo-600"><Share2 size={16} /></button>
                    <button title="Delete" onClick={() => deleteTicket(ticket.id)} className="text-gray-500 hover:text-red-600"><Trash2 size={16} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {imageTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60" onClick={() => setImageTicket(null)}>
          <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full mx-4 overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div ref={imageRef}>
              <div className="bg-indigo-600 text-white text-center py-4 px-6">
                <h2 className="text-lg font-bold">Entry Ticket</h2>
                <p className="text-indigo-200 text-xs">Present at entrance</p>
              </div>
              <div className="p-6 text-center">
                <h3 className="text-xl font-bold text-gray-800 mb-4">{event.title}</h3>
                {imageTicket.qr_code ? (
                  <div className="flex justify-center mb-4" dangerouslySetInnerHTML={{ __html: imageTicket.qr_code }} />
                ) : (
                  <div className="w-36 h-36 bg-gray-100 rounded-lg mx-auto mb-4 flex items-center justify-center">
                    <span className="text-gray-400 text-sm">QR Unavailable</span>
                  </div>
                )}
                <p className="text-2xl font-bold tracking-widest text-indigo-600 mb-4 font-mono">{imageTicket.code}</p>
                <div className="bg-gray-50 rounded-lg p-4 text-left space-y-2 text-sm">
                  <div className="flex justify-between"><span className="text-gray-500">Attendee</span><span className="font-medium">{imageTicket.attendee_name}</span></div>
                  <div className="flex justify-between"><span className="text-gray-500">Email</span><span>{imageTicket.attendee_email}</span></div>
                  <div className="flex justify-between"><span className="text-gray-500">Date</span><span>{event.start_date} - {event.end_date}</span></div>
                  <div className="flex justify-between"><span className="text-gray-500">Time</span><span>{event.start_time} - {event.end_time}</span></div>
                  <div className="flex justify-between"><span className="text-gray-500">Venue</span><span>{event.venue_address}</span></div>
                  <div className="flex justify-between"><span className="text-gray-500">Status</span><span className="text-green-700 font-medium">Active</span></div>
                </div>
              </div>
              <div className="border-t px-6 py-3 text-center">
                <p className="text-xs text-gray-400">TicketWork &mdash; Powered by TicketWork</p>
              </div>
            </div>
            <div className="flex gap-2 px-6 pb-4">
              <button onClick={downloadImage} className="flex-1 bg-indigo-600 text-white py-2 rounded-lg text-sm hover:bg-indigo-700 font-medium">
                Download PNG
              </button>
              <button onClick={shareImage} className="flex-1 bg-green-600 text-white py-2 rounded-lg text-sm hover:bg-green-700 font-medium">
                Share
              </button>
              <button onClick={() => setImageTicket(null)} className="flex-1 bg-gray-200 text-gray-700 py-2 rounded-lg text-sm hover:bg-gray-300 font-medium">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
