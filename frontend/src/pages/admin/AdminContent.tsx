import React, { useEffect, useState } from 'react';
import { Save, Plus, FileText, Heading, AlignLeft, Mail, MapPin, Quote, Info, Check, type LucideIcon } from 'lucide-react';
import toast from 'react-hot-toast';
import { AdminLayout } from './AdminDashboard';
import { contentApi } from '../../services/api';
import Button from '../../components/ui/Button';
import type { ContentMap, ContentType } from '../../types';

// ─── Country codes ────────────────────────────────────────────────────────────
const COUNTRY_CODES = [
  { code: 'IN', name: 'India',       dial: '91',  flag: '🇮🇳' },
  { code: 'US', name: 'USA',         dial: '1',   flag: '🇺🇸' },
  { code: 'GB', name: 'UK',          dial: '44',  flag: '🇬🇧' },
  { code: 'AE', name: 'UAE',         dial: '971', flag: '🇦🇪' },
  { code: 'SG', name: 'Singapore',   dial: '65',  flag: '🇸🇬' },
  { code: 'AU', name: 'Australia',   dial: '61',  flag: '🇦🇺' },
  { code: 'CA', name: 'Canada',      dial: '1',   flag: '🇨🇦' },
  { code: 'MY', name: 'Malaysia',    dial: '60',  flag: '🇲🇾' },
  { code: 'LK', name: 'Sri Lanka',   dial: '94',  flag: '🇱🇰' },
  { code: 'NZ', name: 'New Zealand', dial: '64',  flag: '🇳🇿' },
];

function detectDialCode(full: string): { dial: string; number: string } {
  const sorted = [...COUNTRY_CODES].sort((a, b) => b.dial.length - a.dial.length);
  for (const c of sorted) {
    if (full.startsWith(c.dial)) return { dial: c.dial, number: full.slice(c.dial.length) };
  }
  return { dial: '91', number: full };
}

// ─── WhatsApp SVG brand icon ──────────────────────────────────────────────────
const WhatsAppIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
  </svg>
);

// ─── Country select dropdown ──────────────────────────────────────────────────
const CountrySelect: React.FC<{
  value: string;
  onChange: (dial: string) => void;
  borderClass: string;
}> = ({ value, onChange, borderClass }) => {
  const [open, setOpen] = useState(false);
  const selected = COUNTRY_CODES.find((c) => c.dial === value) ?? COUNTRY_CODES[0];

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={`h-10 flex items-center gap-1.5 px-3 rounded-xl border bg-navy-800/60 text-sm font-medium transition-colors whitespace-nowrap ${borderClass}`}
      >
        <span>{selected.flag}</span>
        <span className="text-white/70">+{selected.dial}</span>
        <svg className="w-3 h-3 text-white/30" viewBox="0 0 12 12" fill="none">
          <path d="M2 4l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </button>
      {open && (
        <div className="absolute z-50 top-full left-0 mt-1 w-48 bg-navy-800 border border-white/10 rounded-xl shadow-2xl overflow-hidden">
          {COUNTRY_CODES.map((c) => (
            <button
              key={c.code}
              type="button"
              onClick={() => { onChange(c.dial); setOpen(false); }}
              className={`w-full flex items-center gap-2.5 px-3 py-2 text-sm text-left transition-colors
                ${c.dial === value ? 'bg-white/10 text-white' : 'text-white/70 hover:bg-white/5 hover:text-white'}`}
            >
              <span>{c.flag}</span>
              <span className="flex-1">{c.name}</span>
              <span className="text-white/40">+{c.dial}</span>
              {c.dial === value && <Check className="w-3 h-3 text-white/60" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

// ─── Site content keys (contact fields are in their own section) ──────────────
const SITE_CONTENT_KEYS: { key: string; label: string; type: ContentType; icon: LucideIcon }[] = [
  { key: 'hero_title',     label: 'Hero Title',     type: 'text', icon: Heading   },
  { key: 'hero_subtitle',  label: 'Hero Subtitle',  type: 'text', icon: AlignLeft },
  { key: 'about_text',     label: 'About Us Text',  type: 'html', icon: Info      },
  { key: 'address',        label: 'Address',         type: 'text', icon: MapPin    },
  { key: 'footer_tagline', label: 'Footer Tagline', type: 'text', icon: Quote     },
];

const ALL_MANAGED_KEYS = [
  ...SITE_CONTENT_KEYS.map((k) => k.key),
  'contact_phone', 'contact_email', 'whatsapp_number',
];

// ─── Main component ───────────────────────────────────────────────────────────
const AdminContent: React.FC = () => {
  const [content, setContent]       = useState<ContentMap>({});
  const [loading, setLoading]       = useState(true);
  const [saving, setSaving]         = useState<string | null>(null);
  const [editValues, setEditValues] = useState<Record<string, string>>({});

  const [phoneDial, setPhoneDial]     = useState('91');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [waDial, setWaDial]           = useState('91');
  const [waNumber, setWaNumber]       = useState('');
  const [emailValue, setEmailValue]   = useState('');

  const [newKey, setNewKey]     = useState('');
  const [newValue, setNewValue] = useState('');

  useEffect(() => {
    contentApi
      .getAll()
      .then((data) => {
        setContent(data);
        const vals: Record<string, string> = {};
        Object.entries(data).forEach(([k, v]) => { vals[k] = v.value; });
        setEditValues(vals);

        if (data['contact_phone']?.value) {
          const { dial, number } = detectDialCode(data['contact_phone'].value);
          setPhoneDial(dial); setPhoneNumber(number);
        }
        if (data['whatsapp_number']?.value) {
          const { dial, number } = detectDialCode(data['whatsapp_number'].value);
          setWaDial(dial); setWaNumber(number);
        }
        if (data['contact_email']?.value) setEmailValue(data['contact_email'].value);
      })
      .catch(() => toast.error('Failed to load content'))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (key: string, type: ContentType = 'text') => {
    const value = editValues[key] ?? '';
    setSaving(key);
    try {
      await contentApi.upsert(key, value, type);
      setContent((prev) => ({ ...prev, [key]: { key, value, type, updatedAt: new Date().toISOString() } }));
      toast.success('Saved');
    } catch {
      toast.error('Failed to save');
    } finally {
      setSaving(null);
    }
  };

  const handleSaveContact = async (
    key: 'contact_phone' | 'whatsapp_number' | 'contact_email',
    value: string,
  ) => {
    if (!value.trim()) { toast.error('Value cannot be empty'); return; }
    setSaving(key);
    try {
      await contentApi.upsert(key, value.trim(), 'text');
      setContent((prev) => ({
        ...prev,
        [key]: { key, value: value.trim(), type: 'text', updatedAt: new Date().toISOString() },
      }));
      toast.success('Saved');
    } catch {
      toast.error('Failed to save');
    } finally {
      setSaving(null);
    }
  };

  const handleAddCustom = async () => {
    if (!newKey.trim() || !newValue.trim()) { toast.error('Please enter both key and value'); return; }
    setSaving(newKey);
    try {
      await contentApi.upsert(newKey.trim(), newValue.trim(), 'text');
      const k = newKey.trim();
      setContent((prev) => ({ ...prev, [k]: { key: k, value: newValue.trim(), type: 'text', updatedAt: new Date().toISOString() } }));
      setEditValues((prev) => ({ ...prev, [k]: newValue.trim() }));
      setNewKey(''); setNewValue('');
      toast.success('Content added');
    } catch {
      toast.error('Failed to add content');
    } finally {
      setSaving(null);
    }
  };

  const onlyDigits = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!/^\d$/.test(e.key) && !['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.key)) {
      e.preventDefault();
    }
  };

  const lastUpdated = (key: string) =>
    content[key] ? new Date(content[key].updatedAt).toLocaleDateString('en-IN') : null;

  return (
    <AdminLayout title="Content Management">
      <div className="max-w-2xl space-y-6">
        {loading ? (
          <div className="text-white/50 animate-pulse">Loading…</div>
        ) : (
          <>
            {/* ── Contact Channels ── */}
            <div className="glass-card overflow-hidden">
              <div className="px-6 py-4 border-b border-white/[0.07]">
                <h2 className="text-lg font-semibold text-white">Contact Channels</h2>
                <p className="text-white/40 text-xs mt-0.5">
                  Receiver details used for WhatsApp links, call buttons, and email across the entire site.
                </p>
              </div>

              <div className="divide-y divide-white/[0.06]">

                {/* WhatsApp */}
                <div className="p-5 bg-green-500/[0.03]">
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-xl bg-green-500/15 border border-green-500/20 flex items-center justify-center shrink-0 mt-0.5">
                      <WhatsAppIcon className="w-5 h-5 text-green-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-green-400 font-semibold text-sm">WhatsApp</p>
                      <p className="text-white/40 text-xs mb-3">Receiver number for wa.me links across all pages</p>
                      <div className="flex gap-2">
                        <CountrySelect value={waDial} onChange={setWaDial} borderClass="border-green-500/20 hover:border-green-500/40" />
                        <input
                          type="tel"
                          value={waNumber}
                          onChange={(e) => setWaNumber(e.target.value.replace(/\D/g, ''))}
                          onKeyDown={onlyDigits}
                          maxLength={12}
                          placeholder="9876543210"
                          className="input-field flex-1 text-sm font-mono tracking-wide"
                        />
                        <button
                          onClick={() => handleSaveContact('whatsapp_number', waDial + waNumber)}
                          disabled={saving === 'whatsapp_number'}
                          className="h-10 px-4 bg-green-600 hover:bg-green-500 disabled:opacity-50 text-white text-sm font-semibold rounded-xl flex items-center gap-1.5 transition-colors shrink-0"
                        >
                          <Save className="w-3.5 h-3.5" />
                          Save
                        </button>
                      </div>
                      {lastUpdated('whatsapp_number') && (
                        <p className="text-white/25 text-xs mt-1.5">Last updated: {lastUpdated('whatsapp_number')}</p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Phone */}
                <div className="p-5 bg-blue-500/[0.03]">
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-xl bg-blue-500/15 border border-blue-500/20 flex items-center justify-center shrink-0 mt-0.5">
                      <svg className="w-5 h-5 text-blue-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 10.8a19.79 19.79 0 01-3.07-8.67A2 2 0 012 0h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.91 7.91a16 16 0 006.16 6.16l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 14.92z"/>
                      </svg>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-blue-400 font-semibold text-sm">Phone Number</p>
                      <p className="text-white/40 text-xs mb-3">Displayed and linked as tel: in footer and contact page</p>
                      <div className="flex gap-2">
                        <CountrySelect value={phoneDial} onChange={setPhoneDial} borderClass="border-blue-500/20 hover:border-blue-500/40" />
                        <input
                          type="tel"
                          value={phoneNumber}
                          onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, ''))}
                          onKeyDown={onlyDigits}
                          maxLength={12}
                          placeholder="9876543210"
                          className="input-field flex-1 text-sm font-mono tracking-wide"
                        />
                        <button
                          onClick={() => handleSaveContact('contact_phone', phoneDial + phoneNumber)}
                          disabled={saving === 'contact_phone'}
                          className="h-10 px-4 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-sm font-semibold rounded-xl flex items-center gap-1.5 transition-colors shrink-0"
                        >
                          <Save className="w-3.5 h-3.5" />
                          Save
                        </button>
                      </div>
                      {lastUpdated('contact_phone') && (
                        <p className="text-white/25 text-xs mt-1.5">Last updated: {lastUpdated('contact_phone')}</p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Email */}
                <div className="p-5 bg-red-500/[0.03]">
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-xl bg-red-500/15 border border-red-500/20 flex items-center justify-center shrink-0 mt-0.5">
                      <Mail className="w-5 h-5 text-red-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-red-400 font-semibold text-sm">Email Address</p>
                      <p className="text-white/40 text-xs mb-3">Receiver for inquiry notifications and mailto links</p>
                      <div className="flex gap-2">
                        <input
                          type="email"
                          value={emailValue}
                          onChange={(e) => setEmailValue(e.target.value)}
                          placeholder="info@example.com"
                          className="input-field flex-1 text-sm"
                        />
                        <button
                          onClick={() => handleSaveContact('contact_email', emailValue)}
                          disabled={saving === 'contact_email'}
                          className="h-10 px-4 bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white text-sm font-semibold rounded-xl flex items-center gap-1.5 transition-colors shrink-0"
                        >
                          <Save className="w-3.5 h-3.5" />
                          Save
                        </button>
                      </div>
                      {lastUpdated('contact_email') && (
                        <p className="text-white/25 text-xs mt-1.5">Last updated: {lastUpdated('contact_email')}</p>
                      )}
                    </div>
                  </div>
                </div>

              </div>
            </div>

            {/* ── Site Content ── */}
            <div className="glass-card p-6 space-y-5">
              <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                <FileText className="w-5 h-5 text-primary-400" />
                Site Content
              </h2>

              {SITE_CONTENT_KEYS.map(({ key, label, type, icon: Icon }) => (
                <div key={key}>
                  <label className="label-text flex items-center gap-1.5">
                    <Icon className="w-3.5 h-3.5 text-primary-400" />
                    {label}
                  </label>
                  <div className="flex gap-2">
                    {type === 'html' ? (
                      <textarea
                        value={editValues[key] ?? content[key]?.value ?? ''}
                        onChange={(e) => setEditValues((v) => ({ ...v, [key]: e.target.value }))}
                        rows={3}
                        placeholder={`Enter ${label.toLowerCase()}…`}
                        className="input-field flex-1 resize-none text-sm"
                      />
                    ) : (
                      <input
                        value={editValues[key] ?? content[key]?.value ?? ''}
                        onChange={(e) => setEditValues((v) => ({ ...v, [key]: e.target.value }))}
                        placeholder={`Enter ${label.toLowerCase()}…`}
                        className="input-field flex-1 text-sm"
                      />
                    )}
                    <Button
                      size="sm"
                      loading={saving === key}
                      onClick={() => handleSave(key, type)}
                      icon={<Save className="w-4 h-4" />}
                    >
                      Save
                    </Button>
                  </div>
                  {lastUpdated(key) && (
                    <p className="text-white/30 text-xs mt-1">Last updated: {lastUpdated(key)}</p>
                  )}
                </div>
              ))}
            </div>

            {/* ── Add Custom Content ── */}
            <div className="glass-card p-6 space-y-5">
              <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                <Plus className="w-5 h-5 text-primary-400" />
                Add Custom Content
              </h2>
              <div className="space-y-3">
                <div>
                  <label className="label-text">Content Key</label>
                  <input
                    value={newKey}
                    onChange={(e) => setNewKey(e.target.value)}
                    placeholder="e.g. banner_text"
                    className="input-field text-sm"
                  />
                </div>
                <div>
                  <label className="label-text">Content Value</label>
                  <textarea
                    value={newValue}
                    onChange={(e) => setNewValue(e.target.value)}
                    rows={3}
                    placeholder="Enter content value…"
                    className="input-field text-sm resize-none"
                  />
                </div>
                <Button
                  onClick={handleAddCustom}
                  loading={saving === newKey && !!newKey}
                  icon={<Plus className="w-4 h-4" />}
                >
                  Add Content
                </Button>
              </div>
            </div>

            {/* ── Existing custom keys ── */}
            {Object.keys(content).filter((k) => !ALL_MANAGED_KEYS.includes(k)).length > 0 && (
              <div className="glass-card p-6 space-y-4">
                <h2 className="text-lg font-semibold text-white">Custom Content</h2>
                {Object.entries(content)
                  .filter(([k]) => !ALL_MANAGED_KEYS.includes(k))
                  .map(([k, v]) => (
                    <div key={k}>
                      <label className="label-text">{k}</label>
                      <div className="flex gap-2">
                        <input
                          value={editValues[k] ?? v.value}
                          onChange={(e) => setEditValues((prev) => ({ ...prev, [k]: e.target.value }))}
                          className="input-field flex-1 text-sm"
                        />
                        <Button
                          size="sm"
                          loading={saving === k}
                          onClick={() => handleSave(k, v.type)}
                          icon={<Save className="w-4 h-4" />}
                        >
                          Save
                        </Button>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminContent;
