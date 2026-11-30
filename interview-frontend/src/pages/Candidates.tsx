import { useEffect, useState } from 'react';
import { Plus, PenLine, Trash2, Search, X, UserRoundPlus, Download, Eye, SquareCheck, Square, ChevronDown } from 'lucide-react';
import toast from 'react-hot-toast';
import { getCandidates, createCandidate, updateCandidate, deleteCandidate, updateCandidateStatus } from '../api/candidates';
import api from '../api/client';
import type { Candidate } from '../types';
import { format } from 'date-fns';
import CandidateProfile from '../components/CandidateProfile';

const STATUSES = ['All', 'New', 'Screening', 'Interview', 'Offer', 'Hired', 'Rejected'];
const STATUS_COLORS: Record<string, string> = {
  New: '#94a3b8', Screening: '#06b6d4', Interview: '#3b82f6',
  Offer: '#f59e0b', Hired: '#10b981', Rejected: '#ef4444',
};

function StatusBadge({ status }: { status: string }) {
  return <span className={`badge badge-${status.toLowerCase()}`}>{status}</span>;
}
function initials(name: string) {
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
}
const avatarColors = ['avatar-blue', 'avatar-green', 'avatar-purple', 'avatar-orange', 'avatar-cyan'];

interface FormState {
  name: string; email: string; phone: string; position: string;
  status: string; resumeUrl: string;
}
const defaultForm: FormState = { name: '', email: '', phone: '', position: '', status: 'New', resumeUrl: '' };

export default function Candidates() {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<FormState>(defaultForm);
  const [saving, setSaving] = useState(false);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [bulkMenuOpen, setBulkMenuOpen] = useState(false);
  const [profileCandidate, setProfileCandidate] = useState<Candidate | null>(null);

  const load = () => {
    setLoading(true);
    getCandidates(statusFilter === 'All' ? undefined : statusFilter, search || undefined)
      .then(r => setCandidates(r.data))
      .catch((err: unknown) => toast.error((err as Error).message))
      .finally(() => { setLoading(false); setSelected(new Set()); });
  };

  useEffect(() => { load(); }, [statusFilter, search]);

  const openCreate = () => { setForm(defaultForm); setEditingId(null); setShowModal(true); };
  const openEdit = (c: Candidate) => {
    setForm({ name: c.name, email: c.email, phone: c.phone, position: c.position, status: c.status, resumeUrl: c.resumeUrl });
    setEditingId(c.id);
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.name.trim() || !form.email.trim()) { toast.error('Name and email are required'); return; }
    setSaving(true);
    try {
      if (editingId) {
        await updateCandidate(editingId, { name: form.name, email: form.email, phone: form.phone, position: form.position, status: form.status, resumeUrl: form.resumeUrl });
        toast.success('Candidate updated!');
      } else {
        await createCandidate({ name: form.name, email: form.email, phone: form.phone, position: form.position, resumeUrl: form.resumeUrl });
        toast.success('Candidate added!');
      }
      setShowModal(false);
      load();
    } catch (err: unknown) {
      toast.error((err as Error).message ?? 'Something went wrong. Is the backend running?');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id: number, name: string) => {
    if (!confirm(`Delete ${name}?`)) return;
    try {
      await deleteCandidate(id);
      toast.success('Candidate removed');
      load();
    } catch (err: unknown) { toast.error((err as Error).message ?? 'Failed to delete'); }
  };

  // Bulk actions
  const toggleSelect = (id: number) => {
    setSelected(prev => { const s = new Set(prev); s.has(id) ? s.delete(id) : s.add(id); return s; });
  };
  const toggleAll = () => {
    setSelected(selected.size === candidates.length ? new Set() : new Set(candidates.map(c => c.id)));
  };

  const bulkUpdateStatus = async (status: string) => {
    if (!selected.size) return;
    try {
      await api.post('/candidates/bulk-status', { ids: Array.from(selected), status });
      toast.success(`${selected.size} candidates → ${status}`);
      setBulkMenuOpen(false);
      load();
    } catch { toast.error('Bulk update failed'); }
  };

  const bulkDelete = async () => {
    if (!selected.size || !confirm(`Delete ${selected.size} candidates?`)) return;
    try {
      await api.post('/candidates/bulk-delete', Array.from(selected));
      toast.success(`${selected.size} candidates deleted`);
      load();
    } catch { toast.error('Bulk delete failed'); }
  };

  const exportCSV = () => {
    window.open('http://localhost:5000/api/candidates/export', '_blank');
  };

  const handleStatusChange = async (id: number, status: string) => {
    try {
      await updateCandidateStatus(id, status);
      setCandidates(prev => prev.map(c => c.id === id ? { ...c, status: status as Candidate['status'] } : c));
      if (profileCandidate?.id === id) setProfileCandidate(prev => prev ? { ...prev, status: status as Candidate['status'] } : prev);
      toast.success(`Status → ${status}`);
    } catch { toast.error('Failed to update status'); }
  };

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <div className="page-heading">Candidates</div>
          <div className="page-desc">Manage and track all job applicants</div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn btn-ghost" onClick={exportCSV}><Download size={14} /> Export CSV</button>
          <button className="btn btn-primary" onClick={openCreate}><Plus size={15} /> Add Candidate</button>
        </div>
      </div>

      {/* Filters */}
      <div className="filter-bar">
        <div style={{ position: 'relative' }}>
          <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input className="filter-input" style={{ paddingLeft: 32 }} placeholder="Search candidates..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div className="filter-tabs">
          {STATUSES.map(s => (
            <button key={s} className={`filter-tab ${statusFilter === s ? 'active' : ''}`} onClick={() => setStatusFilter(s)}>
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Bulk action bar */}
      {selected.size > 0 && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 16px', background: 'rgba(59,130,246,0.1)', border: '1px solid rgba(59,130,246,0.25)', borderRadius: 10, marginBottom: 16 }}>
          <span style={{ fontSize: 13, color: 'var(--accent)', fontWeight: 600 }}>{selected.size} selected</span>
          <div style={{ position: 'relative' }}>
            <button className="btn btn-ghost btn-sm" onClick={() => setBulkMenuOpen(o => !o)}>
              Change Status <ChevronDown size={12} />
            </button>
            {bulkMenuOpen && (
              <div style={{ position: 'absolute', top: '100%', left: 0, zIndex: 50, background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 10, padding: 6, minWidth: 150, boxShadow: 'var(--shadow)', marginTop: 4 }}>
                {STATUSES.filter(s => s !== 'All').map(s => (
                  <button key={s} onClick={() => bulkUpdateStatus(s)}
                    style={{ display: 'block', width: '100%', textAlign: 'left', padding: '7px 12px', background: 'none', border: 'none', cursor: 'pointer', fontSize: 13, color: STATUS_COLORS[s], borderRadius: 6, fontWeight: 600 }}>
                    → {s}
                  </button>
                ))}
              </div>
            )}
          </div>
          <button className="btn btn-danger btn-sm" onClick={bulkDelete}><Trash2 size={13} /> Delete Selected</button>
          <button className="btn btn-ghost btn-sm" onClick={() => setSelected(new Set())}>Clear</button>
        </div>
      )}

      {/* Table */}
      <div className="card">
        {loading ? (
          <div className="loading-spinner"><div className="spinner" /></div>
        ) : candidates.length === 0 ? (
          <div className="empty-state">
            <UserRoundPlus size={40} style={{ opacity: 0.3 }} />
            <div className="empty-state-title">No candidates found</div>
            <div className="empty-state-desc">Add your first candidate or change the filters</div>
          </div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th style={{ width: 40 }}>
                    <div style={{ cursor: 'pointer', display: 'flex', alignItems: 'center' }} onClick={toggleAll}>
                      {selected.size === candidates.length && candidates.length > 0
                        ? <SquareCheck size={15} style={{ color: 'var(--blue)' }} />
                        : <Square size={15} style={{ color: 'var(--text-muted)' }} />}
                    </div>
                  </th>
                  <th>Candidate</th>
                  <th>Position</th>
                  <th>Applied</th>
                  <th>Status</th>
                  <th>Interviews</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {candidates.map((c, i) => (
                  <tr key={c.id} style={{ background: selected.has(c.id) ? 'rgba(59,130,246,0.05)' : undefined }}>
                    <td>
                      <div style={{ cursor: 'pointer' }} onClick={() => toggleSelect(c.id)}>
                        {selected.has(c.id)
                          ? <SquareCheck size={15} style={{ color: 'var(--blue)' }} />
                          : <Square size={15} style={{ color: 'var(--text-muted)' }} />}
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div className={`avatar ${avatarColors[i % avatarColors.length]}`}>{initials(c.name)}</div>
                        <div>
                          <div className="td-name">{c.name}</div>
                          <div className="td-email">{c.email}</div>
                        </div>
                      </div>
                    </td>
                    <td>{c.position}</td>
                    <td>{format(new Date(c.appliedDate), 'dd MMM yyyy')}</td>
                    <td>
                      {/* Inline status dropdown */}
                      <select
                        value={c.status}
                        onChange={e => handleStatusChange(c.id, e.target.value)}
                        style={{ background: `${STATUS_COLORS[c.status]}20`, color: STATUS_COLORS[c.status], border: `1px solid ${STATUS_COLORS[c.status]}40`, borderRadius: 20, padding: '3px 8px', fontSize: 11, fontWeight: 700, cursor: 'pointer', outline: 'none' }}
                      >
                        {STATUSES.filter(s => s !== 'All').map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </td>
                    <td><span className="badge badge-scheduled">{c.interviewCount}</span></td>
                    <td>
                      <div style={{ display: 'flex', gap: 5 }}>
                        <button className="btn btn-ghost btn-sm btn-icon" title="View Profile" onClick={() => setProfileCandidate(c)}>
                          <Eye size={13} />
                        </button>
                        <button className="btn btn-ghost btn-sm btn-icon" title="Edit" onClick={() => openEdit(c)}>
                          <PenLine size={13} />
                        </button>
                        <button className="btn btn-danger btn-sm btn-icon" title="Delete" onClick={() => handleDelete(c.id, c.name)}>
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">{editingId ? 'Edit Candidate' : 'Add New Candidate'}</div>
              <button className="close-btn" onClick={() => setShowModal(false)}><X size={15} /></button>
            </div>
            <div className="modal-body">
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Full Name *</label>
                  <input className="form-input" placeholder="Anjali Verma" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Email *</label>
                  <input className="form-input" placeholder="anjali@gmail.com" type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
                </div>
              </div>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Phone</label>
                  <input className="form-input" placeholder="9876543210" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Position Applied</label>
                  <input className="form-input" placeholder="Software Engineer" value={form.position} onChange={e => setForm(f => ({ ...f, position: e.target.value }))} />
                </div>
              </div>
              {editingId && (
                <div className="form-group">
                  <label className="form-label">Status</label>
                  <select className="form-select" value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>
                    {STATUSES.filter(s => s !== 'All').map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
              )}
              <div className="form-group">
                <label className="form-label">Resume URL</label>
                <input className="form-input" placeholder="https://..." value={form.resumeUrl} onChange={e => setForm(f => ({ ...f, resumeUrl: e.target.value }))} />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
                {saving ? 'Saving...' : editingId ? 'Update' : 'Add Candidate'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Candidate Profile Modal */}
      {profileCandidate && (
        <CandidateProfile
          candidate={profileCandidate}
          onClose={() => setProfileCandidate(null)}
          onStatusChange={handleStatusChange}
        />
      )}
    </div>
  );
}
