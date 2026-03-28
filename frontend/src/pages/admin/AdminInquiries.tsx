import React, { useEffect, useState } from 'react';
import { Mail, Phone, MessageSquare, Filter, Package } from 'lucide-react';
import toast from 'react-hot-toast';
import { AdminLayout } from './AdminDashboard';
import { inquiriesApi, servicesApi } from '../../services/api';
import type { Inquiry, InquiryStatus, Service } from '../../types';

const STATUS_OPTIONS: { value: InquiryStatus | 'all'; label: string; color: string }[] = [
  { value: 'all', label: 'All', color: 'bg-white/10 text-white/70' },
  { value: 'new', label: 'New', color: 'bg-green-500/20 text-green-400' },
  { value: 'in_progress', label: 'In Progress', color: 'bg-primary-500/20 text-primary-400' },
  { value: 'resolved', label: 'Resolved', color: 'bg-blue-500/20 text-blue-400' },
  { value: 'closed', label: 'Closed', color: 'bg-white/10 text-white/50' },
];

const AdminInquiries: React.FC = () => {
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<InquiryStatus | 'all'>('all');
  const [updating, setUpdating] = useState<string | null>(null);

  const fetchInquiries = () => {
    setLoading(true);
    Promise.all([inquiriesApi.getAll(), servicesApi.getAll()])
      .then(([inqs, svcs]) => {
        setInquiries(inqs);
        setServices(svcs);
      })
      .catch(() => toast.error('Failed to load inquiries'))
      .finally(() => setLoading(false));
  };

  const getServiceTitle = (id: string) =>
    services.find((s) => s.id === id)?.title || id;

  useEffect(() => {
    fetchInquiries();
  }, []);

  const handleStatusChange = async (id: string, status: InquiryStatus) => {
    setUpdating(id);
    try {
      const updated = await inquiriesApi.updateStatus(id, status);
      setInquiries((prev) => prev.map((i) => (i.id === id ? updated : i)));
      toast.success('Status updated');
    } catch {
      toast.error('Failed to update status');
    } finally {
      setUpdating(null);
    }
  };

  const filtered = filter === 'all' ? inquiries : inquiries.filter((i) => i.status === filter);

  const getStatusStyle = (status: InquiryStatus) => {
    const opt = STATUS_OPTIONS.find((o) => o.value === status);
    return opt?.color || '';
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  return (
    <AdminLayout title="Inquiries">
      <div className="space-y-6">
        {/* Filter tabs */}
        <div className="flex items-center gap-2 flex-wrap">
          <Filter className="w-4 h-4 text-white/40" />
          {STATUS_OPTIONS.map((opt) => {
            const count = opt.value === 'all'
              ? inquiries.length
              : inquiries.filter((i) => i.status === opt.value).length;
            return (
              <button
                key={opt.value}
                onClick={() => setFilter(opt.value)}
                className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                  filter === opt.value
                    ? 'bg-primary-500 text-white'
                    : 'bg-white/10 text-white/60 hover:bg-white/20'
                }`}
              >
                {opt.label} ({count})
              </button>
            );
          })}
        </div>

        {/* List */}
        {loading ? (
          <div className="text-center py-10 text-white/50">Loading...</div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-10 text-white/50">No inquiries found</div>
        ) : (
          <div className="space-y-3">
            {filtered.map((inq) => (
              <div key={inq.id} className="glass-card p-5">
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-white font-semibold">{inq.name}</h3>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${getStatusStyle(inq.status)}`}>
                        {inq.status.replace('_', ' ')}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-4 text-sm text-white/50 mb-3">
                      <a
                        href={`mailto:${inq.email}`}
                        className="flex items-center gap-1.5 hover:text-primary-400 transition-colors"
                      >
                        <Mail className="w-3.5 h-3.5" />
                        {inq.email}
                      </a>
                      <a
                        href={`tel:${inq.phone}`}
                        className="flex items-center gap-1.5 hover:text-primary-400 transition-colors"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        {inq.phone}
                      </a>
                    </div>

                    {/* Services interested in */}
                    {(inq.serviceIds?.length > 0 || inq.serviceId) && (
                      <div className="flex items-start gap-2 mb-2">
                        <Package className="w-3.5 h-3.5 text-accent mt-0.5 shrink-0" />
                        <div className="flex flex-wrap gap-1.5">
                          {(inq.serviceIds?.length > 0 ? inq.serviceIds : [inq.serviceId]).map((sid) => (
                            <span key={sid} className="text-xs bg-accent/10 text-accent/80 px-2 py-0.5 rounded-full">
                              {getServiceTitle(sid)}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="flex items-start gap-2 mb-3">
                      <MessageSquare className="w-3.5 h-3.5 text-primary-400 mt-0.5 shrink-0" />
                      <p className="text-white/70 text-sm">{inq.message}</p>
                    </div>

                    <p className="text-white/30 text-xs">Received {formatDate(inq.createdAt)}</p>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col gap-2 shrink-0">
                    <select
                      value={inq.status}
                      onChange={(e) => handleStatusChange(inq.id, e.target.value as InquiryStatus)}
                      disabled={updating === inq.id}
                      className="bg-navy-700 border border-white/20 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-primary-500 disabled:opacity-50"
                    >
                      {STATUS_OPTIONS.filter((o) => o.value !== 'all').map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>

                    <div className="flex gap-2">
                      <a
                        href={`mailto:${inq.email}?subject=Re: Your Event Inquiry`}
                        className="flex-1 text-center text-xs bg-primary-500/20 hover:bg-primary-500/30 text-primary-400 px-3 py-2 rounded-lg transition-colors"
                      >
                        Reply Email
                      </a>
                      <a
                        href={`https://wa.me/${inq.phone.replace(/\D/g, '')}?text=Hello ${inq.name}, thank you for your inquiry!`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 text-center text-xs bg-green-500/20 hover:bg-green-500/30 text-green-400 px-3 py-2 rounded-lg transition-colors"
                      >
                        WhatsApp
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminInquiries;
