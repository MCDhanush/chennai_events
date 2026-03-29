import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Edit2, Trash2, Star, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import { AdminLayout } from './AdminDashboard';
import { servicesApi } from '../../services/api';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import type { Service } from '../../types';

const AdminServices: React.FC = () => {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [deleteModal, setDeleteModal] = useState<Service | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchServices = () => {
    setLoading(true);
    servicesApi.getAll()
      .then(setServices)
      .catch(() => toast.error('Failed to load services'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchServices();
  }, []);

  const handleDelete = async () => {
    if (!deleteModal) return;
    setDeleting(true);
    try {
      await servicesApi.delete(deleteModal.id);
      toast.success('Service deleted');
      setDeleteModal(null);
      fetchServices();
    } catch {
      toast.error('Failed to delete service');
    } finally {
      setDeleting(false);
    }
  };

  const filtered = services.filter(
    (s) =>
      (s.title ?? '').toLowerCase().includes(search.toLowerCase()) ||
      (s.category ?? '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AdminLayout title="Services">
      <div className="space-y-6">
        {/* Header actions */}
        <div className="flex flex-col sm:flex-row gap-4 justify-between">
          <div className="relative flex-1 max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search services..."
              className="input-field pl-9 py-2 text-sm"
            />
          </div>
          <Link to="/admin/services/new" className="btn-primary gap-2">
            <Plus className="w-4 h-4" />
            Add Service
          </Link>
        </div>

        {/* Table */}
        <div className="glass-card overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-white/50">Loading...</div>
          ) : filtered.length === 0 ? (
            <div className="p-8 text-center text-white/50">
              {search ? 'No services match your search' : 'No services yet. Add your first service!'}
            </div>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="text-left text-white/50 text-sm font-medium px-6 py-4">Service</th>
                  <th className="text-left text-white/50 text-sm font-medium px-6 py-4 hidden sm:table-cell">Category</th>
                  <th className="text-left text-white/50 text-sm font-medium px-6 py-4 hidden lg:table-cell">Pricing</th>
                  <th className="text-left text-white/50 text-sm font-medium px-6 py-4 hidden md:table-cell">Featured</th>
                  <th className="text-right text-white/50 text-sm font-medium px-6 py-4">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filtered.map((service) => (
                  <tr key={service.id} className="hover:bg-white/5 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg overflow-hidden bg-navy-700 shrink-0">
                          {service.images[0] ? (
                            <img
                              src={service.images[0]}
                              alt={service.title}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full bg-primary-500/20" />
                          )}
                        </div>
                        <div>
                          <p className="text-white font-medium text-sm">{service.title}</p>
                          <p className="text-white/40 text-xs line-clamp-1 max-w-xs">{service.description}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 hidden sm:table-cell">
                      <span className="bg-primary-500/20 text-primary-400 text-xs px-2 py-1 rounded-full capitalize">
                        {service.category}
                      </span>
                    </td>
                    <td className="px-6 py-4 hidden lg:table-cell text-white/60 text-sm">
                      {(service.pricing ?? []).length > 0
                        ? `₹${Math.min(...(service.pricing ?? []).map((p) => p.price)).toLocaleString('en-IN')}+`
                        : 'Custom'}
                    </td>
                    <td className="px-6 py-4 hidden md:table-cell">
                      {service.featured ? (
                        <Star className="w-4 h-4 text-accent fill-current" />
                      ) : (
                        <span className="text-white/20 text-xs">—</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          to={`/admin/services/edit/${service.id}`}
                          className="p-2 text-white/50 hover:text-primary-400 hover:bg-primary-500/10 rounded-lg transition-colors"
                        >
                          <Edit2 className="w-4 h-4" />
                        </Link>
                        <button
                          onClick={() => setDeleteModal(service)}
                          className="p-2 text-white/50 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Delete modal */}
      <Modal
        isOpen={!!deleteModal}
        onClose={() => setDeleteModal(null)}
        title="Delete Service"
        size="sm"
      >
        <p className="text-white/70 mb-6">
          Are you sure you want to delete{' '}
          <span className="text-white font-semibold">"{deleteModal?.title}"</span>? This action cannot be undone.
        </p>
        <div className="flex gap-3">
          <Button variant="ghost" onClick={() => setDeleteModal(null)} className="flex-1">
            Cancel
          </Button>
          <Button variant="danger" loading={deleting} onClick={handleDelete} className="flex-1">
            Delete
          </Button>
        </div>
      </Modal>
    </AdminLayout>
  );
};

export default AdminServices;
