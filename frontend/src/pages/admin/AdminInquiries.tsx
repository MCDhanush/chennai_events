import React, { useEffect, useState } from 'react';
import { Mail, Phone, MessageSquare, Filter, Package, Plus, X, User, Send, Check } from 'lucide-react';
import toast from 'react-hot-toast';
import { AdminLayout } from './AdminDashboard';
import { inquiriesApi, servicesApi } from '../../services/api';
import type { Inquiry, InquiryStatus, Service } from '../../types';

const STATUS_OPTIONS: { value: InquiryStatus | 'all'; label: string; color: string }[] = [
  { value: 'all',         label: 'All',         color: 'bg-white/10 text-white/70' },
  { value: 'new',         label: 'New',         color: 'bg-green-500/20 text-green-400' },
  { value: 'in_progress', label: 'In Progress', color: 'bg-primary-500/20 text-primary-400' },
  { value: 'resolved',    label: 'Resolved',    color: 'bg-blue-500/20 text-blue-400' },
  { value: 'closed',      label: 'Closed',      color: 'bg-white/10 text-white/50' },
];

interface AddForm {
  name: string; phone: string; email: string; message: string; serviceIds: string[];
}
const emptyAddForm: AddForm = { name: '', phone: '', email: '', message: '', serviceIds: [] };

const AdminInquiries: React.FC = () => {
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [services,  setServices]  = useState<Service[]>([]);
  const [loading,   setLoading]   = useState(true);
  const [filter,    setFilter]    = useState<InquiryStatus | 'all'>('all');
  const [updating,  setUpdating]  = useState<string | null>(null);

  // Add Inquiry modal
  const [showAdd,      setShowAdd]      = useState(false);
  const [addForm,      setAddForm]      = useState<AddForm>(emptyAddForm);
  const [addErrors,    setAddErrors]    = useState<Partial<Record<keyof AddForm, string>>>({});
  const [addSubmitting,setAddSubmitting]= useState(false);
  const [addDone,      setAddDone]      = useState(false);

  const fetchInquiries = () => {
    setLoading(true);
    Promise.all([inquiriesApi.getAll(), servicesApi.getAll()])
      .then(([inqs, svcs]) => { setInquiries(inqs); setServices(svcs); })
      .catch(() => toast.error('Failed to load inquiries'))
      .finally(() => setLoading(false));
  };

  const getServiceTitle = (id: string) => services.find((s) => s.id === id)?.title || id;

  useEffect(() => { fetchInquiries(); }, []);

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

  // ── Add Inquiry handlers ───────────────────────────────────────────────────
  const openAdd = () => {
    setAddForm(emptyAddForm);
    setAddErrors({});
    setAddDone(false);
    setShowAdd(true);
  };

  const validateAdd = () => {
    const errs: Partial<Record<keyof AddForm, string>> = {};
    if (!addForm.name.trim())    errs.name    = 'Name is required';
    else if (addForm.name.trim().length < 2) errs.name = 'Name must be at least 2 characters';
    if (!addForm.phone.trim())   errs.phone   = 'Phone is required';
    else if (!/^[+]?[\d\s\-()]{7,15}$/.test(addForm.phone.trim())) errs.phone = 'Enter a valid phone number';
    if (!addForm.email.trim())   errs.email   = 'Email is required';
    else if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(addForm.email)) errs.email = 'Invalid email address';
    if (!addForm.message.trim()) errs.message = 'Message is required';
    setAddErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateAdd()) return;
    setAddSubmitting(true);
    try {
      await inquiriesApi.create({
        name:       addForm.name,
        phone:      addForm.phone,
        email:      addForm.email,
        message:    addForm.message,
        serviceIds: addForm.serviceIds,
        serviceId:  addForm.serviceIds[0] || '',
      });
      setAddDone(true);
      toast.success('Inquiry added');
      fetchInquiries();
    } catch {
      toast.error('Failed to add inquiry');
    } finally {
      setAddSubmitting(false);
    }
  };

  const toggleServiceInForm = (id: string) =>
    setAddForm((f) => ({
      ...f,
      serviceIds: f.serviceIds.includes(id)
        ? f.serviceIds.filter((s) => s !== id)
        : [...f.serviceIds, id],
    }));

  // ── Derived ───────────────────────────────────────────────────────────────
  const filtered      = filter === 'all' ? inquiries : inquiries.filter((i) => i.status === filter);
  const getStatusStyle = (status: InquiryStatus) => STATUS_OPTIONS.find((o) => o.value === status)?.color || '';
  const formatDate     = (dateStr: string) =>
    new Date(dateStr).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <AdminLayout title="Inquiries">
      <div className="space-y-6">

        {/* Header row: filters + New Inquiry button */}
        <div className="flex items-center justify-between gap-4 flex-wrap">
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
                    filter === opt.value ? 'bg-primary-500 text-white' : 'bg-white/10 text-white/60 hover:bg-white/20'
                  }`}
                >
                  {opt.label} ({count})
                </button>
              );
            })}
          </div>

          <button
            onClick={openAdd}
            className="flex items-center gap-2 px-4 py-2 bg-primary-500 hover:bg-primary-600 text-white text-sm font-semibold rounded-xl transition-colors shrink-0"
          >
            <Plus className="w-4 h-4" />
            New Inquiry
          </button>
        </div>

        {/* Inquiry list */}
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
                      <a href={`mailto:${inq.email}`} className="flex items-center gap-1.5 hover:text-primary-400 transition-colors">
                        <Mail className="w-3.5 h-3.5" />
                        {inq.email}
                      </a>
                      <a href={`tel:${inq.phone}`} className="flex items-center gap-1.5 hover:text-green-400 transition-colors">
                        <Phone className="w-3.5 h-3.5" />
                        {inq.phone}
                      </a>
                    </div>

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
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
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
                        href={`https://wa.me/${inq.phone.replace(/\D/g, '')}?text=${encodeURIComponent(`Hello ${inq.name}, thank you for your inquiry! How can we help you?`)}`}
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

      {/* ── New Inquiry Modal ── */}
      {showAdd && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          onClick={(e) => { if (e.target === e.currentTarget && !addSubmitting) setShowAdd(false); }}
        >
          <div className="w-full max-w-lg bg-navy-800 border border-white/10 rounded-2xl shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.07]">
              <div>
                <h3 className="text-white font-semibold text-lg">New Inquiry</h3>
                <p className="text-white/40 text-xs mt-0.5">Record a walk-in or phone inquiry</p>
              </div>
              <button
                onClick={() => { if (!addSubmitting) setShowAdd(false); }}
                className="p-1.5 text-white/40 hover:text-white rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 max-h-[80vh] overflow-y-auto">
              {addDone ? (
                <div className="text-center py-8 space-y-4">
                  <div className="w-14 h-14 bg-green-500/20 rounded-full flex items-center justify-center mx-auto">
                    <Check className="w-7 h-7 text-green-400" />
                  </div>
                  <h4 className="text-white font-semibold text-lg">Inquiry Added!</h4>
                  <p className="text-white/50 text-sm">The inquiry has been recorded successfully.</p>
                  <div className="flex gap-3 justify-center">
                    <button
                      onClick={() => { setAddDone(false); setAddForm(emptyAddForm); }}
                      className="px-5 py-2.5 bg-primary-500/20 border border-primary-500/30 text-primary-400 text-sm font-medium rounded-xl hover:bg-primary-500/30 transition-colors"
                    >
                      Add Another
                    </button>
                    <button onClick={() => setShowAdd(false)} className="btn-primary px-5 py-2.5 text-sm">
                      Done
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleAddSubmit} className="space-y-4">
                  {/* Name */}
                  <div>
                    <label className="label-text flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5" /> Name *
                    </label>
                    <input
                      value={addForm.name}
                      onChange={(e) => setAddForm((f) => ({ ...f, name: e.target.value }))}
                      placeholder="Customer name"
                      className={`input-field ${addErrors.name ? 'border-red-500' : ''}`}
                    />
                    {addErrors.name && <p className="text-red-400 text-xs mt-1">{addErrors.name}</p>}
                  </div>

                  {/* Phone + Email */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="label-text flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5" /> Phone *
                      </label>
                      <input
                        value={addForm.phone}
                        onChange={(e) => setAddForm((f) => ({ ...f, phone: e.target.value }))}
                        placeholder="+91 98765 43210"
                        className={`input-field ${addErrors.phone ? 'border-red-500' : ''}`}
                      />
                      {addErrors.phone && <p className="text-red-400 text-xs mt-1">{addErrors.phone}</p>}
                    </div>
                    <div>
                      <label className="label-text flex items-center gap-1.5">
                        <Mail className="w-3.5 h-3.5" /> Email *
                      </label>
                      <input
                        type="email"
                        value={addForm.email}
                        onChange={(e) => setAddForm((f) => ({ ...f, email: e.target.value }))}
                        placeholder="customer@email.com"
                        className={`input-field ${addErrors.email ? 'border-red-500' : ''}`}
                      />
                      {addErrors.email && <p className="text-red-400 text-xs mt-1">{addErrors.email}</p>}
                    </div>
                  </div>

                  {/* Message */}
                  <div>
                    <label className="label-text flex items-center gap-1.5">
                      <MessageSquare className="w-3.5 h-3.5" /> Message *
                    </label>
                    <textarea
                      value={addForm.message}
                      onChange={(e) => setAddForm((f) => ({ ...f, message: e.target.value }))}
                      rows={3}
                      placeholder="Event details, requirements, date..."
                      className={`input-field resize-none ${addErrors.message ? 'border-red-500' : ''}`}
                    />
                    {addErrors.message && <p className="text-red-400 text-xs mt-1">{addErrors.message}</p>}
                  </div>

                  {/* Services — optional toggle chips */}
                  {services.length > 0 && (
                    <div>
                      <label className="label-text flex items-center gap-1.5">
                        <Package className="w-3.5 h-3.5" /> Services Interested In
                        <span className="text-white/30 font-normal">(optional)</span>
                      </label>
                      <div className="flex flex-wrap gap-2 mt-1.5">
                        {services.map((s) => {
                          const sel = addForm.serviceIds.includes(s.id);
                          return (
                            <button
                              key={s.id}
                              type="button"
                              onClick={() => toggleServiceInForm(s.id)}
                              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                                sel ? 'bg-primary-500 text-white' : 'bg-white/10 text-white/60 hover:bg-white/20'
                              }`}
                            >
                              {sel && <Check className="w-3 h-3" />}
                              {s.title}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={addSubmitting}
                    className="w-full flex items-center justify-center gap-2 py-3 btn-primary font-semibold text-sm disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {addSubmitting ? (
                      <><svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"/></svg>Adding...</>
                    ) : (
                      <><Send className="w-4 h-4" />Add Inquiry</>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminInquiries;
