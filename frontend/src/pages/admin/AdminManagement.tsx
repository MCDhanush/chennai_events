import React, { useState, useEffect } from 'react';
import { UserPlus, Trash2, Shield, ShieldCheck, Key, Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';
import { AdminLayout } from './AdminDashboard';
import { adminsApi, authApi } from '../../services/api';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import type { Admin, CreateAdminInput, ChangePasswordInput, AdminRole } from '../../types';
import { useAuth } from '../../context/AuthContext';

const AdminManagement: React.FC = () => {
  const { admin: currentAdmin } = useAuth();
  const [admins, setAdmins] = useState<Admin[]>([]);
  const [loading, setLoading] = useState(true);

  // Add admin modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [addForm, setAddForm] = useState<CreateAdminInput>({
    email: '',
    name: '',
    password: '',
    role: 'admin',
  });
  const [addLoading, setAddLoading] = useState(false);
  const [showAddPass, setShowAddPass] = useState(false);

  // Delete modal
  const [deleteTarget, setDeleteTarget] = useState<Admin | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // Change password modal
  const [showChangePass, setShowChangePass] = useState(false);
  const [passForm, setPassForm] = useState<ChangePasswordInput>({ currentPassword: '', newPassword: '' });
  const [passConfirm, setPassConfirm] = useState('');
  const [passLoading, setPassLoading] = useState(false);
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);

  const loadAdmins = async () => {
    try {
      const data = await adminsApi.getAll();
      setAdmins(data);
    } catch {
      toast.error('Failed to load admins');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadAdmins(); }, []);

  // ── Add Admin ─────────────────────────────────────────────────────────────
  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addForm.email || !addForm.name || !addForm.password) {
      toast.error('All fields are required');
      return;
    }
    if (addForm.password.length < 8) {
      toast.error('Password must be at least 8 characters');
      return;
    }
    setAddLoading(true);
    try {
      const newAdmin = await adminsApi.create(addForm);
      setAdmins((prev) => [...prev, newAdmin]);
      toast.success(`Admin "${addForm.name}" created successfully`);
      setShowAddModal(false);
      setAddForm({ email: '', name: '', password: '', role: 'admin' });
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error;
      toast.error(msg || 'Failed to create admin');
    } finally {
      setAddLoading(false);
    }
  };

  // ── Delete Admin ──────────────────────────────────────────────────────────
  const handleDeleteAdmin = async () => {
    if (!deleteTarget) return;
    setDeleteLoading(true);
    try {
      await adminsApi.delete(deleteTarget.id);
      setAdmins((prev) => prev.filter((a) => a.id !== deleteTarget.id));
      toast.success('Admin removed successfully');
      setDeleteTarget(null);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error;
      toast.error(msg || 'Failed to delete admin');
    } finally {
      setDeleteLoading(false);
    }
  };

  // ── Change Password ───────────────────────────────────────────────────────
  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passForm.currentPassword || !passForm.newPassword) {
      toast.error('All fields are required');
      return;
    }
    if (passForm.newPassword.length < 8) {
      toast.error('New password must be at least 8 characters');
      return;
    }
    if (passForm.newPassword !== passConfirm) {
      toast.error('New passwords do not match');
      return;
    }
    setPassLoading(true);
    try {
      await authApi.changePassword(passForm);
      toast.success('Password changed successfully');
      setShowChangePass(false);
      setPassForm({ currentPassword: '', newPassword: '' });
      setPassConfirm('');
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error;
      toast.error(msg || 'Failed to change password');
    } finally {
      setPassLoading(false);
    }
  };

  const roleIcon = (role: AdminRole) =>
    role === 'superadmin' ? (
      <ShieldCheck className="w-4 h-4 text-accent" />
    ) : (
      <Shield className="w-4 h-4 text-primary-400" />
    );

  return (
    <AdminLayout title="Admin Management">
      <div className="max-w-4xl space-y-6">

        {/* Header actions */}
        <div className="flex items-center justify-between">
          <p className="text-white/50 text-sm">
            Manage admin accounts who can access this dashboard.
          </p>
          <div className="flex items-center gap-3">
            <Button
              variant="secondary"
              size="sm"
              icon={<Key className="w-4 h-4" />}
              onClick={() => setShowChangePass(true)}
            >
              Change My Password
            </Button>
            <Button
              size="sm"
              icon={<UserPlus className="w-4 h-4" />}
              onClick={() => setShowAddModal(true)}
            >
              Add Admin
            </Button>
          </div>
        </div>

        {/* Admins table */}
        <div className="glass-card overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/10">
                <th className="text-left px-4 py-3 text-white/50 text-sm font-medium">Name</th>
                <th className="text-left px-4 py-3 text-white/50 text-sm font-medium">Email</th>
                <th className="text-left px-4 py-3 text-white/50 text-sm font-medium">Role</th>
                <th className="text-left px-4 py-3 text-white/50 text-sm font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-white/40 text-sm">
                    Loading admins...
                  </td>
                </tr>
              ) : admins.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-white/40 text-sm">
                    No admins found.
                  </td>
                </tr>
              ) : (
                admins.map((admin) => (
                  <tr key={admin.id} className="border-b border-white/5 hover:bg-white/2 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-primary-500/20 rounded-full flex items-center justify-center text-primary-400 font-semibold text-sm">
                          {admin.name.charAt(0).toUpperCase()}
                        </div>
                        <span className="text-white font-medium text-sm">
                          {admin.name}
                          {admin.id === currentAdmin?.id && (
                            <span className="text-white/30 text-xs ml-1">(you)</span>
                          )}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-white/60 text-sm">{admin.email}</td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium capitalize">
                        {roleIcon(admin.role)}
                        <span className={admin.role === 'superadmin' ? 'text-accent' : 'text-primary-400'}>
                          {admin.role}
                        </span>
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {admin.id === currentAdmin?.id ? (
                        <span className="text-white/20 text-xs">Cannot delete self</span>
                      ) : admin.role === 'superadmin' ? (
                        <span className="text-white/20 text-xs">Protected</span>
                      ) : (
                        <button
                          onClick={() => setDeleteTarget(admin)}
                          className="flex items-center gap-1.5 text-xs text-red-400/70 hover:text-red-400 transition-colors px-2.5 py-1.5 rounded-lg hover:bg-red-500/10"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Remove
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Add Admin Modal ── */}
      <Modal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        title="Add New Admin"
      >
        <form onSubmit={handleAddAdmin} className="space-y-4">
          <div>
            <label className="label-text">Full Name *</label>
            <input
              value={addForm.name}
              onChange={(e) => setAddForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="Priya Sharma"
              className="input-field"
            />
          </div>
          <div>
            <label className="label-text">Email Address *</label>
            <input
              type="email"
              value={addForm.email}
              onChange={(e) => setAddForm((f) => ({ ...f, email: e.target.value }))}
              placeholder="priya@chennaievents.com"
              className="input-field"
            />
          </div>
          <div>
            <label className="label-text">Password *</label>
            <div className="relative">
              <input
                type={showAddPass ? 'text' : 'password'}
                value={addForm.password}
                onChange={(e) => setAddForm((f) => ({ ...f, password: e.target.value }))}
                placeholder="Min. 8 characters"
                className="input-field pr-10"
              />
              <button
                type="button"
                onClick={() => setShowAddPass((s) => !s)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white/70"
              >
                {showAddPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
          <div>
            <label className="label-text">Role</label>
            <select
              value={addForm.role}
              onChange={(e) => setAddForm((f) => ({ ...f, role: e.target.value as AdminRole }))}
              className="input-field"
            >
              <option value="admin">Admin</option>
              <option value="superadmin">Super Admin</option>
            </select>
          </div>
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="ghost" onClick={() => setShowAddModal(false)} className="flex-1">
              Cancel
            </Button>
            <Button type="submit" loading={addLoading} className="flex-1">
              Create Admin
            </Button>
          </div>
        </form>
      </Modal>

      {/* ── Delete Confirm Modal ── */}
      <Modal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title="Remove Admin"
      >
        <div className="space-y-4">
          <p className="text-white/70">
            Are you sure you want to remove{' '}
            <strong className="text-white">{deleteTarget?.name}</strong> ({deleteTarget?.email})?
            This action cannot be undone.
          </p>
          <div className="flex gap-3">
            <Button type="button" variant="ghost" onClick={() => setDeleteTarget(null)} className="flex-1">
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleDeleteAdmin}
              loading={deleteLoading}
              className="flex-1 !bg-red-600 hover:!bg-red-500"
            >
              Remove Admin
            </Button>
          </div>
        </div>
      </Modal>

      {/* ── Change Password Modal ── */}
      <Modal
        isOpen={showChangePass}
        onClose={() => setShowChangePass(false)}
        title="Change Password"
      >
        <form onSubmit={handleChangePassword} className="space-y-4">
          <div>
            <label className="label-text">Current Password *</label>
            <div className="relative">
              <input
                type={showCurrent ? 'text' : 'password'}
                value={passForm.currentPassword}
                onChange={(e) => setPassForm((f) => ({ ...f, currentPassword: e.target.value }))}
                placeholder="Enter current password"
                className="input-field pr-10"
              />
              <button
                type="button"
                onClick={() => setShowCurrent((s) => !s)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white/70"
              >
                {showCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
          <div>
            <label className="label-text">New Password *</label>
            <div className="relative">
              <input
                type={showNew ? 'text' : 'password'}
                value={passForm.newPassword}
                onChange={(e) => setPassForm((f) => ({ ...f, newPassword: e.target.value }))}
                placeholder="Min. 8 characters"
                className="input-field pr-10"
              />
              <button
                type="button"
                onClick={() => setShowNew((s) => !s)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white/70"
              >
                {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
          <div>
            <label className="label-text">Confirm New Password *</label>
            <input
              type="password"
              value={passConfirm}
              onChange={(e) => setPassConfirm(e.target.value)}
              placeholder="Re-enter new password"
              className={`input-field ${passConfirm && passConfirm !== passForm.newPassword ? 'border-red-500' : ''}`}
            />
            {passConfirm && passConfirm !== passForm.newPassword && (
              <p className="text-red-400 text-xs mt-1">Passwords do not match</p>
            )}
          </div>
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="ghost" onClick={() => setShowChangePass(false)} className="flex-1">
              Cancel
            </Button>
            <Button type="submit" loading={passLoading} className="flex-1">
              Update Password
            </Button>
          </div>
        </form>
      </Modal>
    </AdminLayout>
  );
};

export default AdminManagement;
