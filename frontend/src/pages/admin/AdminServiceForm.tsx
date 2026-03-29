import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Plus, Trash2, ArrowLeft, Image, Upload, GripVertical, ChevronDown, ChevronUp, Check as CheckIcon } from 'lucide-react';
import toast from 'react-hot-toast';
import { AdminLayout } from './AdminDashboard';
import { servicesApi } from '../../services/api';
import Button from '../../components/ui/Button';
import type { ServiceInput, PricingTier, ServiceSection } from '../../types';
import { compressImage, formatBytes, fileToDataUrl } from '../../utils/imageCompression';
import { uploadImage } from '../../utils/firebaseUpload';

const CATEGORIES = [
  'Birthday', 'Surprise', 'Photography', '360 Spinner',
  'Wedding', 'Corporate', 'Cultural', 'Catering', 'Other',
];

const newSection = (order: number): ServiceSection => ({
  id: crypto.randomUUID(),
  title: '',
  content: '',
  order,
});

const defaultForm: ServiceInput = {
  title: '',
  description: '',
  category: 'Birthday',
  images: [],
  pricing: [],
  sections: [],
  tags: [],
  featured: false,
};

interface ImagePreview {
  url: string;
  file?: File;
  uploading?: boolean;
  progress?: number;
  originalSize?: number;
  compressedSize?: number;
}

// ─── Custom Select ────────────────────────────────────────────────────────────
const CustomSelect: React.FC<{
  value: string;
  onChange: (v: string) => void;
  options: string[];
}> = ({ value, onChange, options }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="input-field w-full flex items-center justify-between gap-2 text-left"
      >
        <span className="text-white">{value}</span>
        <ChevronDown className={`w-4 h-4 text-white/40 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="absolute z-50 top-full left-0 right-0 mt-1 bg-navy-800 border border-white/10 rounded-xl overflow-hidden shadow-2xl">
          {options.map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => { onChange(opt); setOpen(false); }}
              className={`w-full flex items-center justify-between px-4 py-2.5 text-sm text-left transition-colors
                ${value === opt ? 'bg-primary-500/20 text-primary-400' : 'text-white/80 hover:bg-white/5 hover:text-white'}`}
            >
              {opt}
              {value === opt && <CheckIcon className="w-3.5 h-3.5" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

// ─── Main Form ────────────────────────────────────────────────────────────────
const AdminServiceForm: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEdit = !!id;
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState<ServiceInput>(defaultForm);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(isEdit);
  const [newTag, setNewTag] = useState('');
  const [imagePreviews, setImagePreviews] = useState<ImagePreview[]>([]);
  const [uploadingAll, setUploadingAll] = useState(false);
  const [customCategory, setCustomCategory] = useState('');

  useEffect(() => {
    if (!isEdit) return;
    servicesApi
      .getById(id!)
      .then((s) => {
        const isKnownCategory = CATEGORIES.includes(s.category);
        setForm({
          title: s.title,
          description: s.description,
          category: isKnownCategory ? s.category : 'Other',
          images: s.images,
          pricing: s.pricing,
          sections: s.sections || [],
          tags: s.tags,
          featured: s.featured,
        });
        if (!isKnownCategory) setCustomCategory(s.category);
        // Populate previews from existing URLs
        setImagePreviews(s.images.map((url) => ({ url })));
      })
      .catch(() => {
        toast.error('Failed to load service');
        navigate('/admin/services');
      })
      .finally(() => setFetching(false));
  }, [id, isEdit, navigate]);

  // ─── Image handling ────────────────────────────────────────────────────────
  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    // Show immediate previews while compressing
    const previews: ImagePreview[] = await Promise.all(
      files.map(async (file) => {
        const url = await fileToDataUrl(file);
        return { url, file, originalSize: file.size, compressedSize: file.size };
      })
    );
    setImagePreviews((prev) => [...prev, ...previews]);

    // Compress each file and update compressedSize
    for (let i = 0; i < files.length; i++) {
      try {
        const compressed = await compressImage(files[i]);
        setImagePreviews((prev) => {
          const idx = prev.findIndex((p) => p.file === files[i]);
          if (idx === -1) return prev;
          const updated = [...prev];
          updated[idx] = { ...updated[idx], file: compressed, compressedSize: compressed.size };
          return updated;
        });
      } catch {
        // Keep original if compression fails
      }
    }

    // Reset input so same file can be re-selected
    e.target.value = '';
  };

  const removeImagePreview = (idx: number) => {
    setImagePreviews((prev) => {
      const updated = prev.filter((_, i) => i !== idx);
      setForm((f) => ({ ...f, images: updated.filter((p) => !p.file).map((p) => p.url) }));
      return updated;
    });
  };

  const uploadAllImages = async (): Promise<string[]> => {
    const urls: string[] = [];
    const updated = [...imagePreviews];

    for (let i = 0; i < updated.length; i++) {
      const preview = updated[i];
      if (!preview.file) {
        // Already uploaded URL
        urls.push(preview.url);
        continue;
      }

      updated[i] = { ...updated[i], uploading: true, progress: 0 };
      setImagePreviews([...updated]);

      try {
        const url = await uploadImage(preview.file, 'services', (p) => {
          updated[i] = { ...updated[i], progress: p };
          setImagePreviews([...updated]);
        });
        updated[i] = { ...updated[i], url, file: undefined, uploading: false, progress: 100 };
        setImagePreviews([...updated]);
        urls.push(url);
      } catch (err) {
        updated[i] = { ...updated[i], uploading: false };
        setImagePreviews([...updated]);
        throw new Error(`Failed to upload ${preview.file.name}: ${err instanceof Error ? err.message : 'unknown error'}`);
      }
    }

    return urls;
  };

  // ─── Form submit ──────────────────────────────────────────────────────────
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title || !form.description || !form.category) {
      toast.error('Please fill in all required fields');
      return;
    }
    if (imagePreviews.length === 0) {
      toast.error('Please add at least one image');
      return;
    }

    setLoading(true);
    setUploadingAll(true);

    try {
      // Upload all pending images first
      const imageUrls = await uploadAllImages();
      setUploadingAll(false);

      const finalCategory =
        form.category === 'Other' && customCategory.trim()
          ? customCategory.trim()
          : form.category;
      const payload: ServiceInput = {
        ...form,
        category: finalCategory,
        images: imageUrls,
        sections: form.sections.map((s, i) => ({ ...s, order: i })),
      };

      if (isEdit) {
        await servicesApi.update(id!, payload);
        toast.success('Service updated successfully');
      } else {
        await servicesApi.create(payload);
        toast.success('Service created successfully');
      }
      navigate('/admin/services');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save service');
      setUploadingAll(false);
    } finally {
      setLoading(false);
    }
  };

  // ─── Pricing helpers ──────────────────────────────────────────────────────
  const addPricing = () => {
    const tier: PricingTier = { name: '', price: 0, description: '' };
    setForm((f) => ({ ...f, pricing: [...f.pricing, tier] }));
  };

  const updatePricing = (idx: number, field: keyof PricingTier, value: string | number) => {
    setForm((f) => ({
      ...f,
      pricing: f.pricing.map((p, i) => (i === idx ? { ...p, [field]: value } : p)),
    }));
  };

  const removePricing = (idx: number) => {
    setForm((f) => ({ ...f, pricing: f.pricing.filter((_, i) => i !== idx) }));
  };

  // ─── Section helpers ──────────────────────────────────────────────────────
  const addSection = () => {
    setForm((f) => ({ ...f, sections: [...f.sections, newSection(f.sections.length)] }));
  };

  const updateSection = (idx: number, field: keyof ServiceSection, value: string | number) => {
    setForm((f) => ({
      ...f,
      sections: f.sections.map((s, i) => (i === idx ? { ...s, [field]: value } : s)),
    }));
  };

  const removeSection = (idx: number) => {
    setForm((f) => ({ ...f, sections: f.sections.filter((_, i) => i !== idx) }));
  };

  const moveSectionUp = (idx: number) => {
    if (idx === 0) return;
    setForm((f) => {
      const sections = [...f.sections];
      [sections[idx - 1], sections[idx]] = [sections[idx], sections[idx - 1]];
      return { ...f, sections };
    });
  };

  const moveSectionDown = (idx: number) => {
    setForm((f) => {
      if (idx >= f.sections.length - 1) return f;
      const sections = [...f.sections];
      [sections[idx], sections[idx + 1]] = [sections[idx + 1], sections[idx]];
      return { ...f, sections };
    });
  };

  // ─── Tag helpers ──────────────────────────────────────────────────────────
  const addTag = () => {
    if (!newTag.trim()) return;
    setForm((f) => ({ ...f, tags: [...f.tags, newTag.trim()] }));
    setNewTag('');
  };

  const removeTag = (tag: string) => {
    setForm((f) => ({ ...f, tags: f.tags.filter((t) => t !== tag) }));
  };

  if (fetching) {
    return (
      <AdminLayout title={isEdit ? 'Edit Service' : 'Add Service'}>
        <div className="text-white/50 animate-pulse">Loading service data...</div>
      </AdminLayout>
    );
  }

  const hasPendingUploads = imagePreviews.some((p) => p.file);

  return (
    <AdminLayout title={isEdit ? 'Edit Service' : 'Add New Service'}>
      <div className="max-w-3xl">
        <button
          onClick={() => navigate('/admin/services')}
          className="flex items-center gap-2 text-white/50 hover:text-white mb-6 text-sm transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Services
        </button>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* ── Basic Info ── */}
          <div className="glass-card p-6 space-y-5">
            <h2 className="text-lg font-semibold text-white">Basic Information</h2>

            <div>
              <label className="label-text">Title *</label>
              <input
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                placeholder="Birthday Celebration Package"
                className="input-field"
              />
            </div>

            <div>
              <label className="label-text">Description *</label>
              <textarea
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                rows={4}
                placeholder="Describe the service in detail..."
                className="input-field resize-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label-text">Category *</label>
                <CustomSelect
                  value={form.category}
                  onChange={(v) => {
                    setForm((f) => ({ ...f, category: v }));
                    if (v !== 'Other') setCustomCategory('');
                  }}
                  options={CATEGORIES}
                />
                {form.category === 'Other' && (
                  <input
                    value={customCategory}
                    onChange={(e) => setCustomCategory(e.target.value)}
                    placeholder="Enter custom category name..."
                    className="input-field mt-2"
                  />
                )}
              </div>
              <div className="flex items-end pb-1">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) => setForm((f) => ({ ...f, featured: e.target.checked }))}
                    className="w-4 h-4 accent-primary-500"
                  />
                  <span className="text-white/70 text-sm">Featured service</span>
                </label>
              </div>
            </div>
          </div>

          {/* ── Images ── */}
          <div className="glass-card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                <Image className="w-5 h-5 text-primary-400" />
                Images
              </h2>
              <span className="text-white/40 text-xs">
                Images are compressed automatically before upload
              </span>
            </div>

            {/* Drop zone */}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full border-2 border-dashed border-white/20 hover:border-primary-500/50 rounded-xl p-8 flex flex-col items-center gap-3 transition-colors group"
            >
              <Upload className="w-8 h-8 text-white/30 group-hover:text-primary-400 transition-colors" />
              <p className="text-white/50 text-sm group-hover:text-white/70 transition-colors">
                Click to select images (JPG, PNG, WebP)
              </p>
              <p className="text-white/30 text-xs">Images will be compressed to WebP before upload</p>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handleFileSelect}
              className="hidden"
            />

            {/* Previews */}
            {imagePreviews.length > 0 && (
              <div className="grid grid-cols-3 gap-3">
                {imagePreviews.map((preview, idx) => (
                  <div key={idx} className="relative group rounded-xl overflow-hidden bg-navy-700/50">
                    <img
                      src={preview.url}
                      alt={`Image ${idx + 1}`}
                      className="w-full h-28 object-cover"
                    />

                    {/* Upload progress overlay */}
                    {preview.uploading && (
                      <div className="absolute inset-0 bg-navy-900/80 flex flex-col items-center justify-center gap-1">
                        <div className="w-3/4 h-1.5 bg-white/20 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-primary-500 rounded-full transition-all"
                            style={{ width: `${preview.progress ?? 0}%` }}
                          />
                        </div>
                        <span className="text-xs text-white/70">{preview.progress ?? 0}%</span>
                      </div>
                    )}

                    {/* Info footer */}
                    {!preview.uploading && preview.file && (
                      <div className="absolute bottom-0 inset-x-0 bg-navy-900/80 px-2 py-1">
                        <p className="text-xs text-white/50 truncate">
                          {formatBytes(preview.compressedSize ?? 0)}
                          {preview.originalSize && preview.compressedSize && preview.originalSize > preview.compressedSize && (
                            <span className="text-green-400 ml-1">
                              (-{Math.round((1 - preview.compressedSize / preview.originalSize) * 100)}%)
                            </span>
                          )}
                        </p>
                      </div>
                    )}

                    {/* Remove button */}
                    {!preview.uploading && (
                      <button
                        type="button"
                        onClick={() => removeImagePreview(idx)}
                        className="absolute top-1 right-1 p-1 bg-red-500 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <Trash2 className="w-3 h-3 text-white" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}

            {hasPendingUploads && (
              <p className="text-amber-400/70 text-xs flex items-center gap-1.5">
                <Upload className="w-3 h-3" />
                {imagePreviews.filter((p) => p.file).length} image(s) pending upload — will be uploaded on save
              </p>
            )}
          </div>

          {/* ── Dynamic Sections ── */}
          <div className="glass-card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-white">Custom Sections</h2>
                <p className="text-white/40 text-xs mt-0.5">
                  e.g. "Decoration Details", "Photography Includes", "Add-on Services"
                </p>
              </div>
              <Button
                type="button"
                onClick={addSection}
                size="sm"
                variant="secondary"
                icon={<Plus className="w-4 h-4" />}
              >
                Add Section
              </Button>
            </div>

            {form.sections.length === 0 ? (
              <p className="text-white/30 text-sm text-center py-6 border border-dashed border-white/10 rounded-xl">
                No sections yet. Add custom sections to enrich the service detail page.
              </p>
            ) : (
              <div className="space-y-3">
                {form.sections.map((section, idx) => (
                  <div key={section.id} className="bg-navy-700/50 rounded-xl p-4 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-white/30">
                        <GripVertical className="w-4 h-4" />
                        <span className="text-xs">Section {idx + 1}</span>
                      </div>
                      <div className="flex items-center gap-1 ml-auto">
                        <button
                          type="button"
                          onClick={() => moveSectionUp(idx)}
                          disabled={idx === 0}
                          className="p-1 text-white/30 hover:text-white/70 disabled:opacity-20 disabled:cursor-not-allowed"
                        >
                          <ChevronUp className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveSectionDown(idx)}
                          disabled={idx === form.sections.length - 1}
                          className="p-1 text-white/30 hover:text-white/70 disabled:opacity-20 disabled:cursor-not-allowed"
                        >
                          <ChevronDown className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeSection(idx)}
                          className="p-1 text-red-400/50 hover:text-red-400"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="label-text text-xs">Section Title</label>
                      <input
                        value={section.title}
                        onChange={(e) => updateSection(idx, 'title', e.target.value)}
                        placeholder="e.g. Decoration Details"
                        className="input-field text-sm py-2"
                      />
                    </div>

                    <div>
                      <label className="label-text text-xs">Content</label>
                      <textarea
                        value={section.content}
                        onChange={(e) => updateSection(idx, 'content', e.target.value)}
                        rows={3}
                        placeholder="Describe what's included in this section..."
                        className="input-field text-sm py-2 resize-none"
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* ── Pricing ── */}
          <div className="glass-card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-white">Pricing Tiers</h2>
              <Button
                type="button"
                onClick={addPricing}
                size="sm"
                variant="secondary"
                icon={<Plus className="w-4 h-4" />}
              >
                Add Tier
              </Button>
            </div>

            {form.pricing.length === 0 ? (
              <p className="text-white/40 text-sm">No pricing tiers added (optional).</p>
            ) : (
              <div className="space-y-4">
                {form.pricing.map((tier, idx) => (
                  <div key={idx} className="bg-navy-700/50 rounded-xl p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-white/50 text-sm">Tier {idx + 1}</span>
                      <button
                        type="button"
                        onClick={() => removePricing(idx)}
                        className="text-red-400 hover:text-red-300 p-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="label-text text-xs">Tier Name</label>
                        <input
                          value={tier.name}
                          onChange={(e) => updatePricing(idx, 'name', e.target.value)}
                          placeholder="Basic / Standard / Premium"
                          className="input-field text-sm py-2"
                        />
                      </div>
                      <div>
                        <label className="label-text text-xs">Price (₹)</label>
                        <input
                          type="number"
                          value={tier.price}
                          onChange={(e) => updatePricing(idx, 'price', Number(e.target.value))}
                          placeholder="25000"
                          className="input-field text-sm py-2"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="label-text text-xs">What's Included</label>
                      <input
                        value={tier.description}
                        onChange={(e) => updatePricing(idx, 'description', e.target.value)}
                        placeholder="e.g. 5 hours coverage, 200 edited photos..."
                        className="input-field text-sm py-2"
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* ── Tags ── */}
          <div className="glass-card p-6 space-y-4">
            <h2 className="text-lg font-semibold text-white">Tags</h2>
            <div className="flex gap-2">
              <input
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                placeholder="Add tag (e.g. outdoor, luxury, indoor)"
                className="input-field flex-1 text-sm"
              />
              <Button type="button" onClick={addTag} size="sm" icon={<Plus className="w-4 h-4" />}>
                Add
              </Button>
            </div>
            {form.tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {form.tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1.5 bg-primary-500/20 text-primary-400 text-sm px-3 py-1 rounded-full"
                  >
                    {tag}
                    <button type="button" onClick={() => removeTag(tag)} className="hover:text-red-400">
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* ── Submit ── */}
          <div className="flex gap-4">
            <Button type="button" variant="ghost" onClick={() => navigate('/admin/services')}>
              Cancel
            </Button>
            <Button
              type="submit"
              loading={loading}
              className="flex-1"
              disabled={loading}
            >
              {uploadingAll
                ? 'Uploading images...'
                : loading
                ? 'Saving...'
                : isEdit
                ? 'Update Service'
                : 'Create Service'}
            </Button>
          </div>
        </form>
      </div>
    </AdminLayout>
  );
};

export default AdminServiceForm;
