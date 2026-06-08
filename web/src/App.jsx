import { BrowserRouter, Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './hooks/useAuth';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import EventsListPage from './pages/EventsListPage';
import EventCreatePage from './pages/EventCreatePage';
import EventDetailPage from './pages/EventDetailPage';
import TicketCreatePage from './pages/TicketCreatePage';
import TicketScanPage from './pages/TicketScanPage';
import SubscriptionPage from './pages/SubscriptionPage';
import { LayoutDashboard, Calendar, CreditCard, ScanQrCode, LogOut } from 'lucide-react';

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <p className="text-center py-8">Loading...</p>;
  return user ? children : <Navigate to="/login" />;
}

function AppLayout({ children }) {
  const { user, logout } = useAuth();
  const location = useLocation();

  const navItems = [
    { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/events', label: 'Events', icon: Calendar },
    { path: '/scan', label: 'Validate Ticket', icon: ScanQrCode },
    { path: '/subscription', label: 'Subscription', icon: CreditCard },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <nav className="w-64 bg-white border-r p-6 flex flex-col">
        <Link to="/dashboard" className="text-xl font-bold text-indigo-600 mb-8">TicketWork</Link>
        <div className="space-y-2 flex-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname.startsWith(item.path);
            return (
              <Link key={item.path} to={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition ${
                  isActive ? 'bg-indigo-50 text-indigo-700' : 'text-gray-600 hover:bg-gray-100'
                }`}>
                <Icon size={20} /> {item.label}
              </Link>
            );
          })}
        </div>
        <div className="border-t pt-4">
          <p className="text-sm text-gray-500 mb-2">{user?.name}</p>
          <button onClick={logout} className="flex items-center gap-2 text-sm text-red-600 hover:text-red-700">
            <LogOut size={16} /> Logout
          </button>
        </div>
      </nav>
      <main className="flex-1 p-8">{children}</main>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/*" element={
            <ProtectedRoute>
              <AppLayout> 
                <Routes>
                  <Route path="/dashboard" element={<DashboardPage />} />
                  <Route path="/events" element={<EventsListPage />} />
                  <Route path="/events/create" element={<EventCreatePage />} />
                  <Route path="/events/:id" element={<EventDetailPage />} />
                  <Route path="/events/:id/tickets" element={<TicketCreatePage />} />
                  <Route path="/scan" element={<TicketScanPage />} />
                  <Route path="/subscription" element={<SubscriptionPage />} />
                  <Route path="*" element={<Navigate to="/dashboard" />} />
                </Routes>
              </AppLayout>
            </ProtectedRoute>
          } />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
