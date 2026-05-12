import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Filter, Plus, Download, ChevronLeft, ChevronRight, Eye, Edit2, Trash2, X } from 'lucide-react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';

function StatusBadge({ status }) {
  const cls = status === 'active' ? 'badge-active' : status === 'expired' ? 'badge-expired' : 'badge-inactive';
  return <span className={cls}>{status}</span>;
}

function PayBadge({ status }) {
  const cls = status === 'paid' ? 'badge-paid' : status === 'overdue' ? 'badge-overdue' : 'badge-pending';
  return <span className={cls}>{status}</span>;
}

export default function Members() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const isTrainerOrAdmin = user?.role === 'admin' || user?.role === 'trainer';
  const [members, setMembers] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({ membership_type: '', status: '', payment_status: '' });
  const [showFilters, setShowFilters] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editMember, setEditMember] = useState(null);
  const [detailMember, setDetailMember] = useState(null);

  const fetchMembers = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const params = { page, limit: 20, search };
      if (filters.membership_type) params.membership_type = filters.membership_type;
      if (filters.status) params.status = filters.status;
      if (filters.payment_status) params.payment_status = filters.payment_status;
      const res = await api.get('/members', { params });
      setMembers(res.data.members);
      setPagination(res.data.pagination);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  }, [search, filters]);

  useEffect(() => { fetchMembers(); }, [fetchMembers]);

  useEffect(() => {
    const timer = setTimeout(() => fetchMembers(), 300);
    return () => clearTimeout(timer);
  }, [search]);

  const handleExport = async () => {
    try {
      const res = await api.get('/members/export/csv', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a'); a.href = url; a.download = 'members_export.csv';
      document.body.appendChild(a); a.click(); a.remove();
    } catch (err) { console.error(err); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this member?')) return;
    try { await api.delete(`/members/${id}`); fetchMembers(pagination.page); } catch (err) { console.error(err); }
  };

  const handleViewDetail = async (id) => {
    try {
      const res = await api.get(`/members/${id}`);
      setDetailMember(res.data);
    } catch (err) { console.error(err); }
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <p className="text-sm text-gray-400">{pagination.total} total members</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {isAdmin && (
            <button onClick={handleExport} className="btn-secondary flex items-center gap-2 text-xs">
              <Download className="w-4 h-4" /> Export
            </button>
          )}
          {isAdmin && (
            <button onClick={() => { setEditMember(null); setShowModal(true); }} className="btn-primary flex items-center gap-2 text-xs">
              <Plus className="w-4 h-4" /> Add Member
            </button>
          )}
        </div>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input type="text" placeholder="Search by name, ID, or email..." value={search} onChange={e => setSearch(e.target.value)} className="glass-input w-full pl-10 pr-4 py-2.5 text-sm" />
        </div>
        <button onClick={() => setShowFilters(!showFilters)} className={`btn-secondary flex items-center gap-2 text-xs ${showFilters ? 'border-neon-cyan/30 text-neon-cyan' : ''}`}>
          <Filter className="w-4 h-4" /> Filters
        </button>
      </div>

      <AnimatePresence>
        {showFilters && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="glass-card p-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <select value={filters.membership_type} onChange={e => setFilters(p => ({ ...p, membership_type: e.target.value }))} className="glass-input px-3 py-2 text-sm">
                <option value="">All Plans</option>
                <option value="basic">Basic</option>
                <option value="standard">Standard</option>
                <option value="premium">Premium</option>
                <option value="personal_training">Personal Training</option>
              </select>
              <select value={filters.status} onChange={e => setFilters(p => ({ ...p, status: e.target.value }))} className="glass-input px-3 py-2 text-sm">
                <option value="">All Status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="expired">Expired</option>
              </select>
              <select value={filters.payment_status} onChange={e => setFilters(p => ({ ...p, payment_status: e.target.value }))} className="glass-input px-3 py-2 text-sm">
                <option value="">All Payments</option>
                <option value="paid">Paid</option>
                <option value="pending">Pending</option>
                <option value="overdue">Overdue</option>
              </select>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Table */}
      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/5">
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-400 uppercase tracking-wider">Member</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-400 uppercase tracking-wider hidden md:table-cell">Plan</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-400 uppercase tracking-wider hidden lg:table-cell">Trainer</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-400 uppercase tracking-wider">Status</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-400 uppercase tracking-wider hidden sm:table-cell">Payment</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-400 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="6" className="text-center py-12"><div className="w-8 h-8 border-2 border-neon-cyan/30 border-t-neon-cyan rounded-full animate-spin mx-auto" /></td></tr>
              ) : members.length === 0 ? (
                <tr><td colSpan="6" className="text-center py-12 text-gray-500">No members found</td></tr>
              ) : members.map((m, i) => (
                <motion.tr key={m.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }} className="border-b border-white/5 hover:bg-white/[0.02] transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-neon-cyan/20 to-neon-purple/20 flex items-center justify-center text-xs font-bold text-white flex-shrink-0">
                        {m.full_name.charAt(0)}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-white">{m.full_name}</p>
                        <p className="text-xs text-gray-500">{m.membership_id}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell">
                    <span className="text-sm text-gray-300 capitalize">{m.membership_type.replace('_', ' ')}</span>
                  </td>
                  <td className="px-4 py-3 hidden lg:table-cell">
                    <span className="text-sm text-gray-400">{m.trainer_name || '—'}</span>
                  </td>
                  <td className="px-4 py-3"><StatusBadge status={m.status} /></td>
                  <td className="px-4 py-3 hidden sm:table-cell"><PayBadge status={m.payment_status} /></td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      {isTrainerOrAdmin && (
                        <button onClick={() => handleViewDetail(m.id)} className="p-1.5 rounded-lg hover:bg-white/5 text-gray-400 hover:text-neon-cyan transition-colors" title="View"><Eye className="w-4 h-4" /></button>
                      )}
                      {isTrainerOrAdmin && (
                        <button onClick={() => { setEditMember(m); setShowModal(true); }} className="p-1.5 rounded-lg hover:bg-white/5 text-gray-400 hover:text-neon-purple transition-colors" title="Edit"><Edit2 className="w-4 h-4" /></button>
                      )}
                      {isAdmin && (
                        <button onClick={() => handleDelete(m.id)} className="p-1.5 rounded-lg hover:bg-white/5 text-gray-400 hover:text-red-400 transition-colors" title="Delete"><Trash2 className="w-4 h-4" /></button>
                      )}
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-white/5">
            <p className="text-xs text-gray-500">Page {pagination.page} of {pagination.totalPages}</p>
            <div className="flex items-center gap-1">
              <button onClick={() => fetchMembers(pagination.page - 1)} disabled={pagination.page <= 1} className="p-2 rounded-lg hover:bg-white/5 text-gray-400 disabled:opacity-30"><ChevronLeft className="w-4 h-4" /></button>
              <button onClick={() => fetchMembers(pagination.page + 1)} disabled={pagination.page >= pagination.totalPages} className="p-2 rounded-lg hover:bg-white/5 text-gray-400 disabled:opacity-30"><ChevronRight className="w-4 h-4" /></button>
            </div>
          </div>
        )}
      </div>

      {/* Member Detail Modal */}
      <AnimatePresence>
        {detailMember && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={() => setDetailMember(null)}>
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} onClick={e => e.stopPropagation()} className="glass-card p-6 w-full max-w-lg max-h-[80vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display text-xl font-semibold text-white">Member Profile</h2>
                <button onClick={() => setDetailMember(null)} className="p-1 rounded-lg hover:bg-white/10"><X className="w-5 h-5 text-gray-400" /></button>
              </div>
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-neon-cyan to-neon-purple flex items-center justify-center text-2xl font-bold text-dark-900">
                    {detailMember.member.full_name.charAt(0)}
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-white">{detailMember.member.full_name}</h3>
                    <p className="text-sm text-gray-400">{detailMember.member.membership_id}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    ['Age', detailMember.member.age],
                    ['Gender', detailMember.member.gender],
                    ['Height', `${detailMember.member.height_cm} cm`],
                    ['Weight', `${detailMember.member.weight_kg} kg`],
                    ['BMI', detailMember.member.bmi],
                    ['Phone', detailMember.member.contact_phone],
                    ['Email', detailMember.member.contact_email],
                    ['Plan', detailMember.member.membership_type?.replace('_', ' ')],
                    ['Expiry', detailMember.member.membership_expiry],
                    ['Goals', detailMember.member.fitness_goals],
                    ['Trainer', detailMember.member.trainer_name || '—'],
                    ['Payment', detailMember.member.payment_status],
                  ].map(([k, v]) => (
                    <div key={k} className="p-3 rounded-lg bg-white/[0.03]">
                      <p className="text-xs text-gray-500">{k}</p>
                      <p className="text-sm text-white font-medium capitalize">{v || '—'}</p>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Add/Edit Modal */}
      <AnimatePresence>
        {showModal && (
          <MemberFormModal member={editMember} onClose={() => setShowModal(false)} onSave={() => { setShowModal(false); fetchMembers(pagination.page); }} />
        )}
      </AnimatePresence>
    </div>
  );
}

function MemberFormModal({ member, onClose, onSave }) {
  const isEdit = !!member;
  const [form, setForm] = useState({
    full_name: member?.full_name || '', age: member?.age || '', gender: member?.gender || 'male',
    height_cm: member?.height_cm || '', weight_kg: member?.weight_kg || '',
    contact_phone: member?.contact_phone || '', contact_email: member?.contact_email || '',
    membership_type: member?.membership_type || 'basic',
    membership_start: member?.membership_start || new Date().toISOString().split('T')[0],
    membership_expiry: member?.membership_expiry || '', payment_status: member?.payment_status || 'pending',
    fitness_goals: member?.fitness_goals || '', status: member?.status || 'active',
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (isEdit) await api.put(`/members/${member.id}`, form);
      else await api.post('/members', form);
      onSave();
    } catch (err) { console.error(err); }
    finally { setSaving(false); }
  };

  const upd = (k, v) => setForm(p => ({ ...p, [k]: v }));

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }} onClick={e => e.stopPropagation()} className="glass-card p-6 w-full max-w-lg max-h-[85vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-xl font-semibold text-white">{isEdit ? 'Edit Member' : 'Add New Member'}</h2>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-white/10"><X className="w-5 h-5 text-gray-400" /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-3">
          <input type="text" value={form.full_name} onChange={e => upd('full_name', e.target.value)} placeholder="Full Name" className="glass-input w-full px-4 py-2.5 text-sm" required />
          <div className="grid grid-cols-3 gap-3">
            <input type="number" value={form.age} onChange={e => upd('age', e.target.value)} placeholder="Age" className="glass-input px-4 py-2.5 text-sm" />
            <select value={form.gender} onChange={e => upd('gender', e.target.value)} className="glass-input px-3 py-2.5 text-sm">
              <option value="male">Male</option><option value="female">Female</option><option value="other">Other</option>
            </select>
            <select value={form.membership_type} onChange={e => upd('membership_type', e.target.value)} className="glass-input px-3 py-2.5 text-sm">
              <option value="basic">Basic</option><option value="standard">Standard</option><option value="premium">Premium</option><option value="personal_training">Personal Training</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <input type="number" value={form.height_cm} onChange={e => upd('height_cm', e.target.value)} placeholder="Height (cm)" className="glass-input px-4 py-2.5 text-sm" />
            <input type="number" value={form.weight_kg} onChange={e => upd('weight_kg', e.target.value)} placeholder="Weight (kg)" className="glass-input px-4 py-2.5 text-sm" />
          </div>
          <input type="tel" value={form.contact_phone} onChange={e => upd('contact_phone', e.target.value)} placeholder="Phone" className="glass-input w-full px-4 py-2.5 text-sm" />
          <input type="email" value={form.contact_email} onChange={e => upd('contact_email', e.target.value)} placeholder="Email" className="glass-input w-full px-4 py-2.5 text-sm" />
          <div className="grid grid-cols-2 gap-3">
            <input type="date" value={form.membership_start} onChange={e => upd('membership_start', e.target.value)} className="glass-input px-4 py-2.5 text-sm" />
            <input type="date" value={form.membership_expiry} onChange={e => upd('membership_expiry', e.target.value)} className="glass-input px-4 py-2.5 text-sm" />
          </div>
          <input type="text" value={form.fitness_goals} onChange={e => upd('fitness_goals', e.target.value)} placeholder="Fitness Goals" className="glass-input w-full px-4 py-2.5 text-sm" />
          <div className="grid grid-cols-2 gap-3">
            <select value={form.payment_status} onChange={e => upd('payment_status', e.target.value)} className="glass-input px-3 py-2.5 text-sm">
              <option value="pending">Pending</option><option value="paid">Paid</option><option value="overdue">Overdue</option>
            </select>
            <select value={form.status} onChange={e => upd('status', e.target.value)} className="glass-input px-3 py-2.5 text-sm">
              <option value="active">Active</option><option value="inactive">Inactive</option><option value="expired">Expired</option>
            </select>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1">{saving ? 'Saving...' : isEdit ? 'Update' : 'Create'}</button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}
