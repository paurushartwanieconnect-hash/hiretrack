import { useEffect, useState } from 'react';
import { Plus, X, MapPin, UsersRound, BriefcaseBusiness, PenLine, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/client';
import type { JobPosition } from '../types';
import { format } from 'date-fns';

const DEPARTMENTS = ['Engineering', 'HR', 'Product', 'Design', 'Sales', 'Marketing'];
const JOB_TYPES = ['Full-Time', 'Part-Time', 'Contract', 'Internship'];

interface FormState {
  title: string; department: string; description: string;
  location: string; type: string; openings: number; isActive: boolean;
}

const defaultForm: FormState = {
  title: '', department: 'Engineering', description: '', location: '', type: 'Full-Time', openings: 1, isActive: true
};

const typeColors: Record<string, string> = {
  'Full-Time': 'badge-hired',
  'Part-Time': 'badge-screening',
  'Contract': 'badge-offer',
  'Internship': 'badge-technical',
};

export default function JobPositions() {
  const [jobs, setJobs] = useState<JobPosition[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<FormState>(defaultForm);
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    api.get<JobPosition[]>('/jobpositions').then(r => setJobs(r.data)).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => { setForm(defaultForm); setEditingId(null); setShowModal(true); };
  const openEdit = (j: JobPosition) => {
    setForm({ title: j.title, department: j.department, description: j.description, location: j.location, type: j.type, openings: j.openings, isActive: j.isActive });
    setEditingId(j.id);
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.title) { toast.error('Job title is required'); return; }
    setSaving(true);
    try {
      if (editingId) {
        await api.put(`/jobpositions/${editingId}`, form);
        toast.success('Job updated!');
      } else {
        await api.post('/jobpositions', { ...form, postedDate: new Date().toISOString() });
        toast.success('Job posted!');
      }
      setShowModal(false);
      load();
    } catch {
      toast.error('Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number, title: string) => {
    if (!confirm(`Delete "${title}"?`)) return;
    try {
      await api.delete(`/jobpositions/${id}`);
      toast.success('Deleted');
      load();
    } catch {
      toast.error('Failed');
    }
  };

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <div className="page-heading">Job Positions</div>
          <div className="page-desc">Manage open positions and hiring needs</div>
        </div>
        <button className="btn btn-primary" onClick={openCreate}><Plus size={15} /> Post Job</button>
      </div>

      {loading ? <div className="loading-spinner"><div className="spinner" /></div> :
        jobs.length === 0 ? (
          <div className="empty-state">
            <BriefcaseBusiness size={40} style={{ opacity: 0.3 }} />
            <div className="empty-state-title">No job positions yet</div>
            <div className="empty-state-desc">Post your first job opening</div>
          </div>
        ) : (
          <div className="jobs-grid">
            {jobs.map(j => (
              <div className="job-card" key={j.id}>
                <div className="job-card-header">
                  <div>
                    <div className="job-title">{j.title}</div>
                    <div className="job-dept">{j.department}</div>
                  </div>
                  <span className={`badge ${j.isActive ? 'badge-hired' : 'badge-rejected'}`}>
                    {j.isActive ? 'Active' : 'Closed'}
                  </span>
                </div>

                <p style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.6 }}>
                  {j.description}
                </p>

                <div className="job-meta">
                  <span className="flex items-center gap-2 text-sm text-muted">
                    <MapPin size={12} /> {j.location}
                  </span>
                  <span className={`badge ${typeColors[j.type] ?? 'badge-screening'}`}>{j.type}</span>
                <span style={{ fontSize: 11, color: '#64748b' }}>
                    <UsersRound size={12} /> {j.openings} opening{j.openings !== 1 ? 's' : ''}
                  </span>
                </div>

                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 10 }}>
                  Posted {format(new Date(j.postedDate), 'dd MMM yyyy')}
                </div>

                <div className="job-actions">
                  <button className="btn btn-ghost btn-sm" onClick={() => openEdit(j)}>
                    <PenLine size={12} /> Edit
                  </button>
                  <button className="btn btn-danger btn-sm" onClick={() => handleDelete(j.id, j.title)}>
                    <Trash2 size={12} /> Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">{editingId ? 'Edit Job Position' : 'Post New Job'}</div>
              <button className="close-btn" onClick={() => setShowModal(false)}><X size={15} /></button>
            </div>
            <div className="modal-body">
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Job Title *</label>
                  <input className="form-input" placeholder="Software Engineer"
                    value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Department</label>
                  <select className="form-select" value={form.department}
                    onChange={e => setForm(f => ({ ...f, department: e.target.value }))}>
                    {DEPARTMENTS.map(d => <option key={d}>{d}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea className="form-textarea" placeholder="Job description..."
                  value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
              </div>
              <div className="form-grid-3">
                <div className="form-group">
                  <label className="form-label">Location</label>
                  <input className="form-input" placeholder="Delhi"
                    value={form.location} onChange={e => setForm(f => ({ ...f, location: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Type</label>
                  <select className="form-select" value={form.type}
                    onChange={e => setForm(f => ({ ...f, type: e.target.value }))}>
                    {JOB_TYPES.map(t => <option key={t}>{t}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Openings</label>
                  <input className="form-input" type="number" min={1}
                    value={form.openings} onChange={e => setForm(f => ({ ...f, openings: +e.target.value }))} />
                </div>
              </div>
              <div className="form-group">
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                  <input type="checkbox" checked={form.isActive}
                    onChange={e => setForm(f => ({ ...f, isActive: e.target.checked }))} />
                  <span className="form-label" style={{ marginBottom: 0 }}>Position is active</span>
                </label>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
                {saving ? 'Saving...' : editingId ? 'Update' : 'Post Job'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
