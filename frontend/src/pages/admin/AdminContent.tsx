import React, { useEffect, useState } from 'react';
import { Save, Plus, FileText } from 'lucide-react';
import toast from 'react-hot-toast';
import { AdminLayout } from './AdminDashboard';
import { contentApi } from '../../services/api';
import Button from '../../components/ui/Button';
import type { ContentMap, ContentType } from '../../types';

const DEFAULT_KEYS = [
  { key: 'hero_title', label: 'Hero Title', type: 'text' as ContentType },
  { key: 'hero_subtitle', label: 'Hero Subtitle', type: 'text' as ContentType },
  { key: 'about_text', label: 'About Us Text', type: 'html' as ContentType },
  { key: 'contact_phone', label: 'Contact Phone', type: 'text' as ContentType },
  { key: 'contact_email', label: 'Contact Email', type: 'text' as ContentType },
  { key: 'whatsapp_number', label: 'WhatsApp Number', type: 'text' as ContentType },
  { key: 'address', label: 'Address', type: 'text' as ContentType },
  { key: 'footer_tagline', label: 'Footer Tagline', type: 'text' as ContentType },
];

const AdminContent: React.FC = () => {
  const [content, setContent] = useState<ContentMap>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<string | null>(null);
  const [editValues, setEditValues] = useState<Record<string, string>>({});
  const [newKey, setNewKey] = useState('');
  const [newValue, setNewValue] = useState('');

  useEffect(() => {
    contentApi
      .getAll()
      .then((data) => {
        setContent(data);
        const vals: Record<string, string> = {};
        Object.entries(data).forEach(([k, v]) => {
          vals[k] = v.value;
        });
        setEditValues(vals);
      })
      .catch(() => toast.error('Failed to load content'))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (key: string, type: ContentType = 'text') => {
    const value = editValues[key] ?? '';
    setSaving(key);
    try {
      await contentApi.upsert(key, value, type);
      setContent((prev) => ({
        ...prev,
        [key]: { key, value, type, updatedAt: new Date().toISOString() },
      }));
      toast.success('Saved successfully');
    } catch {
      toast.error('Failed to save');
    } finally {
      setSaving(null);
    }
  };

  const handleAddCustom = async () => {
    if (!newKey.trim() || !newValue.trim()) {
      toast.error('Please enter both key and value');
      return;
    }
    setSaving(newKey);
    try {
      await contentApi.upsert(newKey.trim(), newValue.trim(), 'text');
      const k = newKey.trim();
      setContent((prev) => ({
        ...prev,
        [k]: { key: k, value: newValue.trim(), type: 'text', updatedAt: new Date().toISOString() },
      }));
      setEditValues((prev) => ({ ...prev, [k]: newValue.trim() }));
      setNewKey('');
      setNewValue('');
      toast.success('Content added');
    } catch {
      toast.error('Failed to add content');
    } finally {
      setSaving(null);
    }
  };

  return (
    <AdminLayout title="Content Management">
      <div className="max-w-2xl space-y-6">
        {loading ? (
          <div className="text-white/50">Loading...</div>
        ) : (
          <>
            {/* Default keys */}
            <div className="glass-card p-6 space-y-5">
              <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                <FileText className="w-5 h-5 text-primary-400" />
                Site Content
              </h2>

              {DEFAULT_KEYS.map(({ key, label, type }) => (
                <div key={key}>
                  <label className="label-text">{label}</label>
                  <div className="flex gap-2">
                    {type === 'html' ? (
                      <textarea
                        value={editValues[key] ?? content[key]?.value ?? ''}
                        onChange={(e) =>
                          setEditValues((v) => ({ ...v, [key]: e.target.value }))
                        }
                        rows={3}
                        placeholder={`Enter ${label.toLowerCase()}...`}
                        className="input-field flex-1 resize-none text-sm"
                      />
                    ) : (
                      <input
                        value={editValues[key] ?? content[key]?.value ?? ''}
                        onChange={(e) =>
                          setEditValues((v) => ({ ...v, [key]: e.target.value }))
                        }
                        placeholder={`Enter ${label.toLowerCase()}...`}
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
                  {content[key] && (
                    <p className="text-white/30 text-xs mt-1">
                      Last updated: {new Date(content[key].updatedAt).toLocaleDateString('en-IN')}
                    </p>
                  )}
                </div>
              ))}
            </div>

            {/* Custom content */}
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
                    placeholder="Enter content value..."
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

            {/* Existing custom keys */}
            {Object.keys(content).filter((k) => !DEFAULT_KEYS.find((d) => d.key === k)).length > 0 && (
              <div className="glass-card p-6 space-y-4">
                <h2 className="text-lg font-semibold text-white">Custom Content</h2>
                {Object.entries(content)
                  .filter(([k]) => !DEFAULT_KEYS.find((d) => d.key === k))
                  .map(([k, v]) => (
                    <div key={k}>
                      <label className="label-text">{k}</label>
                      <div className="flex gap-2">
                        <input
                          value={editValues[k] ?? v.value}
                          onChange={(e) =>
                            setEditValues((prev) => ({ ...prev, [k]: e.target.value }))
                          }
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
