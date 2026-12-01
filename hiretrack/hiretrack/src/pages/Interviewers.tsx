import { useEffect, useState } from 'react';
import { Plus, X, Mail, UserRoundCog } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/client';
import { getInterviewers } from '../api/interviewers';
import type { Interviewer } from '../types';

const DEPARTMENTS = ['Engineering', 'HR', 'Product', 'Design', 'Sales', 'Marketing', 'Finance'];

interface FormState {
  name: string; email: string; department: string; designation: string;
}

const defaultForm: FormState = { name: '', email: '', department: 'Engineering', designation: '' };

export default function Interviewers() {
  const [interviewers, setInterviewers] = useState<Interviewer[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState<FormState>(defaultForm);
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    getInterviewers().then(r => setInterviewers(r.data)).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleSave = async () => {
    if (!form.name || !form.email) { toast.error('Name and email are required'); return; }
    setSaving(true);
    try {
      await api.post('/interviewers', { ...form, isActive: true });
      toast.success('Interviewer added!');
      setShowModal(false);
      load();
    } catch {
      toast.error('Failed to add interviewer');
    } finally {
      setSaving(false);
    }
  };

  const initials = (name: string) =>
    name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

  const gradients = [
    'linear-gradient(135deg, #3b82f6, #6366f1)',
    'linear-gradient(135deg, #10b981, #059669)',
    'linear-gradient(135deg, #8b5cf6, #7c3aed)',
    'linear-gradient(135deg, #f97316, #ea580c)',
    'linear-gradient(135deg, #06b6d4, #0891b2)',
    'linear-gradient(135deg, #ec4899, #be185d)',
  ];

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <div className="page-heading">Interviewers</div>
          <div className="page-desc">Manage your interview panel members</div>
        </div>
        <button className="btn btn-primary" onClick={() => { setForm(defaultForm); setShowModal(true); }}>
          <Plus size={15} /> Add Interviewer
        </button>
      </div>

      {loading ? <div className="loading-spinner"><div className="spinner" /></div> :
        interviewers.length === 0 ? (
          <div className="empty-state">
            <UserRoundCog size={40} style={{ opacity: 0.3 }} />
            <div className="empty-state-title">No interviewers yet</div>
            <div className="empty-state-desc">Add team members to your interview panel</div>
          </div>
        ) : (
          <div className="interviewers-grid">
            {interviewers.map((iv, i) => (
              <div className="interviewer-card" key={iv.id}>
                <div className="interviewer-avatar" style={{ background: gradients[i % gradients.length] }}>
                  {initials(iv.name)}
                </div>
                <div className="interviewer-name">{iv.name}</div>
                <div className="interviewer-role">{iv.designation}</div>
                <div className="interviewer-dept">{iv.department}</div>
                <div className="interviewer-stats">
                  <div className="interviewer-stat">
                    <div className="interviewer-stat-val">{iv.interviewCount}</div>
                    <div className="interviewer-stat-label">INTERVIEWS</div>
                  </div>
                  <div style={{ width: 1, background: 'var(--border)', alignSelf: 'stretch' }} />
                  <div className="interviewer-stat">
                    <div className="interviewer-stat-val">{iv.isActive ? '✓' : '✗'}</div>
                    <div className="interviewer-stat-label">ACTIVE</div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
                  <a href={`mailto:${iv.email}`} className="btn btn-ghost btn-sm" style={{ textDecoration: 'none' }}>
                    <Mail size={12} /> Email
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">Add Interviewer</div>
              <button className="close-btn" onClick={() => setShowModal(false)}><X size={15} /></button>
            </div>
            <div className="modal-body">
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Full Name *</label>
                  <input className="form-input" placeholder="Rahul Sharma"
                    value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Email *</label>
                  <input className="form-input" placeholder="rahul@company.com" type="email"
                    value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
                </div>
              </div>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Department</label>
                  <select className="form-select" value={form.department}
                    onChange={e => setForm(f => ({ ...f, department: e.target.value }))}>
                    {DEPARTMENTS.map(d => <option key={d}>{d}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Designation</label>
                  <input className="form-input" placeholder="Senior Engineer"
                    value={form.designation} onChange={e => setForm(f => ({ ...f, designation: e.target.value }))} />
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
                {saving ? 'Adding...' : 'Add Interviewer'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
