import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Search, X, UserPlus } from 'lucide-react';
import toast from 'react-hot-toast';
import { getCandidates, createCandidate, updateCandidate, deleteCandidate } from '../api/candidates';
import type { Candidate } from '../types';
import { format } from 'date-fns';

const STATUSES = ['All', 'New', 'Screening', 'Interview', 'Offer', 'Hired', 'Rejected'];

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

  const load = () => {
    setLoading(true);
    getCandidates(statusFilter === 'All' ? undefined : statusFilter, search || undefined)
      .then(r => setCandidates(r.data))
      .catch((err: unknown) => {
        const msg = (err as Error).message ?? 'Failed to load candidates';
        toast.error(msg);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [statusFilter, search]);

  const openCreate = () => { setForm(defaultForm); setEditingId(null); setShowModal(true); };
  const openEdit = (c: Candidate) => {
    setForm({ name: c.name, email: c.email, phone: c.phone, position: c.position, status: c.status, resumeUrl: c.resumeUrl });
    setEditingId(c.id);
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.name.trim() || !form.email.trim()) {
      toast.error('Name and email are required');
      return;
    }
    setSaving(true);
    try {
      if (editingId) {
        await updateCandidate(editingId, {
          name: form.name,
          email: form.email,
          phone: form.phone,
          position: form.position,
          status: form.status,
          resumeUrl: form.resumeUrl,
        });
        toast.success('Candidate updated!');
      } else {
        await createCandidate({
          name: form.name,
          email: form.email,
          phone: form.phone,
          position: form.position,
          resumeUrl: form.resumeUrl,
        });
        toast.success('Candidate added!');
      }
      setShowModal(false);
      load();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })
          ?.response?.data?.message ?? 'Something went wrong. Is the backend running?';
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number, name: string) => {
    if (!confirm(`Delete ${name}?`)) return;
    try {
      await deleteCandidate(id);
      toast.success('Candidate removed');
      load();
    } catch (err: unknown) {
      toast.error((err as Error).message ?? 'Failed to delete');
    }
  };

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <div className="page-heading">Candidates</div>
          <div className="page-desc">Manage and track all job applicants</div>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>
          <Plus size={15} /> Add Candidate
        </button>
      </div>

      {/* Filters */}
      <div className="filter-bar">
        <div style={{ position: 'relative' }}>
          <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input
            className="filter-input"
            style={{ paddingLeft: 32 }}
            placeholder="Search candidates..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <div className="filter-tabs">
          {STATUSES.map(s => (
            <button
              key={s}
              className={`filter-tab ${statusFilter === s ? 'active' : ''}`}
              onClick={() => setStatusFilter(s)}
            >{s}</button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="card">
        {loading ? (
          <div className="loading-spinner"><div className="spinner" /></div>
        ) : candidates.length === 0 ? (
          <div className="empty-state">
            <UserPlus size={40} style={{ opacity: 0.3 }} />
            <div className="empty-state-title">No candidates found</div>
            <div className="empty-state-desc">Add your first candidate or change the filters</div>
          </div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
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
                  <tr key={c.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div className={`avatar ${avatarColors[i % avatarColors.length]}`}>
                          {initials(c.name)}
                        </div>
                        <div>
                          <div className="td-name">{c.name}</div>
                          <div className="td-email">{c.email}</div>
                        </div>
                      </div>
                    </td>
                    <td>{c.position}</td>
                    <td>{format(new Date(c.appliedDate), 'dd MMM yyyy')}</td>
                    <td><StatusBadge status={c.status} /></td>
                    <td>
                      <span className="badge badge-scheduled">{c.interviewCount}</span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn btn-ghost btn-sm btn-icon" onClick={() => openEdit(c)} title="Edit">
                          <Pencil size={13} />
                        </button>
                        <button className="btn btn-danger btn-sm btn-icon" onClick={() => handleDelete(c.id, c.name)} title="Delete">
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

      {/* Modal */}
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
                  <input className="form-input" placeholder="Anjali Verma"
                    value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Email *</label>
                  <input className="form-input" placeholder="anjali@gmail.com" type="email"
                    value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
                </div>
              </div>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Phone</label>
                  <input className="form-input" placeholder="9876543210"
                    value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Position Applied</label>
                  <input className="form-input" placeholder="Software Engineer"
                    value={form.position} onChange={e => setForm(f => ({ ...f, position: e.target.value }))} />
                </div>
              </div>
              {editingId && (
                <div className="form-group">
                  <label className="form-label">Status</label>
                  <select className="form-select" value={form.status}
                    onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>
                    {STATUSES.filter(s => s !== 'All').map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
              )}
              <div className="form-group">
                <label className="form-label">Resume URL</label>
                <input className="form-input" placeholder="https://..."
                  value={form.resumeUrl} onChange={e => setForm(f => ({ ...f, resumeUrl: e.target.value }))} />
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
    </div>
  );
}
