import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Package, MessageSquare, FileText, LogOut, Users, TrendingUp, Clock, ShieldCheck, ExternalLink, Menu, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { servicesApi, inquiriesApi } from '../../services/api';
import type { Service, Inquiry } from '../../types';

const AdminLayout: React.FC<{ children: React.ReactNode; title: string }> = ({ children, title }) => {
  const { admin, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    toast.success('Logged out successfully');
  };

  const navItems = [
    { href: '/admin', label: 'Dashboard', Icon: LayoutDashboard },
    { href: '/admin/services', label: 'Services', Icon: Package },
    { href: '/admin/inquiries', label: 'Inquiries', Icon: MessageSquare },
    { href: '/admin/content', label: 'Content', Icon: FileText },
    { href: '/admin/management', label: 'Admin Users', Icon: ShieldCheck },
  ];

  const SidebarContent = () => (
    <>
      <div onClick={() => { navigate('/'); setSidebarOpen(false); }} className="p-6 border-b border-white/10 cursor-pointer">
        <div className="flex items-center gap-3 mb-1">
          <img src="/logo.jpg" alt="Chennai Events" className="w-9 h-9 rounded-full object-cover" />
          <div>
            <div className="font-display text-base font-bold leading-none">
              <span className="text-white">Chennai</span>
              <span className="text-primary-400">Events</span>
            </div>
            <p className="text-white/40 text-xs mt-0.5">Admin Panel</p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1 text-white/30 hover:text-primary-400 text-xs transition-colors mt-2">
          <ExternalLink className="w-3 h-3" />
          View public site
        </span>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        {navItems.map(({ href, label, Icon }) => (
          <Link
            key={href}
            to={href}
            onClick={() => setSidebarOpen(false)}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
              window.location.pathname === href
                ? 'bg-primary-500/20 text-primary-400'
                : 'text-white/60 hover:text-white hover:bg-white/5'
            }`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </Link>
        ))}
      </nav>

      <div className="p-4 border-t border-white/10">
        <div className="flex items-center gap-3 px-3 py-2 mb-2">
          <div className="w-8 h-8 bg-primary-500 rounded-full flex items-center justify-center text-white text-sm font-bold">
            {(admin?.name || admin?.email || 'A')[0].toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-white text-sm font-medium truncate">{admin?.name || admin?.email}</p>
            <p className="text-white/40 text-xs truncate capitalize">{admin?.role}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-2 px-3 py-2 text-sm text-white/50 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-navy-900 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-64 bg-navy-800 border-r border-white/10 flex-col fixed h-full z-20">
        <SidebarContent />
      </aside>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-30 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Mobile Sidebar */}
      <aside className={`fixed top-0 left-0 h-full w-64 bg-navy-800 border-r border-white/10 flex flex-col z-40 md:hidden transition-transform duration-300 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <button
          onClick={() => setSidebarOpen(false)}
          className="absolute top-4 right-4 text-white/50 hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>
        <SidebarContent />
      </aside>

      {/* Main */}
      <main className="md:ml-64 flex-1 p-4 md:p-8">
        {/* Mobile top bar */}
        <div className="flex items-center gap-4 mb-6 md:hidden">
          <button
            onClick={() => setSidebarOpen(true)}
            className="text-white/70 hover:text-white"
          >
            <Menu className="w-6 h-6" />
          </button>
          <h1 className="text-xl font-bold text-white">{title}</h1>
        </div>
        <h1 className="hidden md:block text-2xl font-bold text-white mb-8">{title}</h1>
        {children}
      </main>
    </div>
  );
};

export { AdminLayout };

const AdminDashboard: React.FC = () => {
  const [services, setServices] = useState<Service[]>([]);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([servicesApi.getAll(), inquiriesApi.getAll()])
      .then(([s, i]) => {
        setServices(s);
        setInquiries(i);
      })
      .finally(() => setLoading(false));
  }, []);

  const newInquiries = inquiries.filter((i) => i.status === 'new').length;
  const recentInquiries = inquiries.slice(0, 5);

  const stats = [
    { label: 'Total Services', value: services.length, Icon: Package, color: 'text-primary-400', bg: 'bg-primary-500/10' },
    { label: 'Total Inquiries', value: inquiries.length, Icon: MessageSquare, color: 'text-accent', bg: 'bg-accent/10' },
    { label: 'New Inquiries', value: newInquiries, Icon: TrendingUp, color: 'text-green-400', bg: 'bg-green-500/10' },
    { label: 'Featured Services', value: services.filter((s) => s.featured).length, Icon: Users, color: 'text-purple-400', bg: 'bg-purple-500/10' },
  ];

  return (
    <AdminLayout title="Dashboard">
      {loading ? (
        <div className="text-white/50">Loading...</div>
      ) : (
        <div className="space-y-8">
          {/* Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {stats.map(({ label, value, Icon, color, bg }) => (
              <div key={label} className="glass-card p-6">
                <div className={`w-12 h-12 ${bg} rounded-xl flex items-center justify-center mb-4`}>
                  <Icon className={`w-6 h-6 ${color}`} />
                </div>
                <div className="text-3xl font-bold text-white mb-1">{value}</div>
                <div className="text-white/50 text-sm">{label}</div>
              </div>
            ))}
          </div>

          {/* Quick actions */}
          <div className="grid md:grid-cols-2 gap-6">
            <div className="glass-card p-6">
              <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <Clock className="w-5 h-5 text-primary-400" />
                Recent Inquiries
              </h2>
              {recentInquiries.length === 0 ? (
                <p className="text-white/40 text-sm">No inquiries yet</p>
              ) : (
                <div className="space-y-3">
                  {recentInquiries.map((inq) => (
                    <div key={inq.id} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
                      <div>
                        <p className="text-white text-sm font-medium">{inq.name}</p>
                        <p className="text-white/40 text-xs">{inq.email}</p>
                      </div>
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                        inq.status === 'new' ? 'bg-green-500/20 text-green-400' :
                        inq.status === 'in_progress' ? 'bg-primary-500/20 text-primary-400' :
                        'bg-white/10 text-white/50'
                      }`}>
                        {inq.status.replace('_', ' ')}
                      </span>
                    </div>
                  ))}
                </div>
              )}
              <Link to="/admin/inquiries" className="block mt-4 text-primary-400 hover:text-primary-300 text-sm">
                View all inquiries →
              </Link>
            </div>

            <div className="glass-card p-6">
              <h2 className="text-lg font-semibold text-white mb-4">Quick Actions</h2>
              <div className="space-y-3">
                <Link to="/admin/services/new" className="btn-primary w-full justify-start gap-3">
                  <Package className="w-4 h-4" />
                  Add New Service
                </Link>
                <Link to="/admin/inquiries" className="btn-secondary w-full justify-start gap-3">
                  <MessageSquare className="w-4 h-4" />
                  Manage Inquiries
                </Link>
                <Link to="/admin/content" className="btn-ghost w-full justify-start gap-3 border border-white/10">
                  <FileText className="w-4 h-4" />
                  Edit Site Content
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminDashboard;
