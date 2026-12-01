import { useEffect, useState } from 'react';
import { Plus, X, CalendarRange, StarIcon } from 'lucide-react';
import toast from 'react-hot-toast';
import { getInterviews, createInterview, updateInterview, deleteInterview } from '../api/interviews';
import { getCandidates } from '../api/candidates';
import { getInterviewers } from '../api/interviewers';
import type { Interview, Candidate, Interviewer } from '../types';
import { format } from 'date-fns';

const STATUSES = ['All', 'Scheduled', 'Completed', 'Cancelled', 'No-Show'];
const TYPES = ['Technical', 'HR', 'Cultural', 'Final'];
const MODES = ['Online', 'In-Person'];

function RatingStars({ rating }: { rating?: number }) {
  return (
    <div className="rating-stars">
      {[1, 2, 3, 4, 5].map(i => (
        <span key={i} className={`star ${(rating ?? 0) >= i ? '' : 'empty'}`}>★</span>
      ))}
    </div>
  );
}

export default function Interviews() {
  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [interviewers, setInterviewers] = useState<Interviewer[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('All');
  const [showModal, setShowModal] = useState(false);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    candidateId: 0, interviewerId: 0, scheduledAt: '', type: 'Technical', mode: 'Online', meetingLink: ''
  });

  const [feedbackForm, setFeedbackForm] = useState({
    status: 'Completed', rating: 5, feedback: '', scheduledAt: '', type: '', mode: '', meetingLink: ''
  });

  const load = () => {
    setLoading(true);
    Promise.all([
      getInterviews(statusFilter === 'All' ? undefined : statusFilter),
      getCandidates(),
      getInterviewers()
    ]).then(([iv, ca, ir]) => {
      setInterviews(iv.data);
      setCandidates(ca.data);
      setInterviewers(ir.data);
    }).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [statusFilter]);

  const openCreate = () => {
    setForm({ candidateId: candidates[0]?.id ?? 0, interviewerId: interviewers[0]?.id ?? 0, scheduledAt: '', type: 'Technical', mode: 'Online', meetingLink: '' });
    setEditingId(null);
    setShowModal(true);
  };

  const openFeedback = (iv: Interview) => {
    setEditingId(iv.id);
    setFeedbackForm({ status: iv.status, rating: iv.rating ?? 5, feedback: iv.feedback ?? '', scheduledAt: iv.scheduledAt, type: iv.type, mode: iv.mode, meetingLink: iv.meetingLink ?? '' });
    setShowFeedbackModal(true);
  };

  const handleSave = async () => {
    if (!form.candidateId || !form.interviewerId || !form.scheduledAt) {
      toast.error('Please fill all required fields');
      return;
    }
    setSaving(true);
    try {
      await createInterview({ ...form, scheduledAt: new Date(form.scheduledAt).toISOString() });
      toast.success('Interview scheduled!');
      setShowModal(false);
      load();
    } catch {
      toast.error('Failed to schedule interview');
    } finally {
      setSaving(false);
    }
  };

  const handleFeedback = async () => {
    if (!editingId) return;
    setSaving(true);
    try {
      await updateInterview(editingId, {
        status: feedbackForm.status as Interview['status'],
        rating: feedbackForm.rating,
        feedback: feedbackForm.feedback,
        scheduledAt: feedbackForm.scheduledAt,
        type: feedbackForm.type as Interview['type'],
        mode: feedbackForm.mode as Interview['mode'],
        meetingLink: feedbackForm.meetingLink,
      });
      toast.success('Updated!');
      setShowFeedbackModal(false);
      load();
    } catch {
      toast.error('Failed to update');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this interview?')) return;
    try {
      await deleteInterview(id);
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
          <div className="page-heading">Interviews</div>
          <div className="page-desc">Schedule and track all interviews</div>
        </div>
        <button className="btn btn-primary" onClick={openCreate}><Plus size={15} /> Schedule Interview</button>
      </div>

      <div className="filter-bar">
        <div className="filter-tabs">
          {STATUSES.map(s => (
            <button key={s} className={`filter-tab ${statusFilter === s ? 'active' : ''}`}
              onClick={() => setStatusFilter(s)}>{s}</button>
          ))}
        </div>
      </div>

      <div className="card">
        {loading ? <div className="loading-spinner"><div className="spinner" /></div> :
          interviews.length === 0 ? (
            <div className="empty-state">
              <CalendarRange size={40} style={{ opacity: 0.3 }} />
              <div className="empty-state-title">No interviews found</div>
            </div>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Candidate</th>
                    <th>Interviewer</th>
                    <th>Scheduled</th>
                    <th>Type</th>
                    <th>Mode</th>
                    <th>Status</th>
                    <th>Rating</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {interviews.map(iv => (
                    <tr key={iv.id}>
                      <td>
                        <div className="td-name">{iv.candidateName}</div>
                        <div className="td-email">{iv.candidatePosition}</div>
                      </td>
                      <td>
                        <div className="td-name">{iv.interviewerName}</div>
                        <div className="td-email">{iv.interviewerDepartment}</div>
                      </td>
                      <td>
                        <div style={{ fontSize: 13, color: 'var(--text-primary)' }}>
                          {format(new Date(iv.scheduledAt), 'dd MMM yyyy')}
                        </div>
                        <div className="td-email">{format(new Date(iv.scheduledAt), 'hh:mm a')}</div>
                      </td>
                      <td><span className={`badge badge-${iv.type.toLowerCase()}`}>{iv.type}</span></td>
                      <td><span className={`badge badge-${iv.mode.toLowerCase().replace(' ', '-')}`}>{iv.mode}</span></td>
                      <td><span className={`badge badge-${iv.status.toLowerCase().replace(' ', '-')}`}>{iv.status}</span></td>
                      <td><RatingStars rating={iv.rating} /></td>
                      <td>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button className="btn btn-ghost btn-sm" onClick={() => openFeedback(iv)}>
                            <StarIcon size={12} /> Feedback
                          </button>
                          <button className="btn btn-danger btn-sm btn-icon" onClick={() => handleDelete(iv.id)}>
                            <X size={13} />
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

      {/* Schedule Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">Schedule Interview</div>
              <button className="close-btn" onClick={() => setShowModal(false)}><X size={15} /></button>
            </div>
            <div className="modal-body">
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Candidate *</label>
                  <select className="form-select" value={form.candidateId}
                    onChange={e => setForm(f => ({ ...f, candidateId: +e.target.value }))}>
                    {candidates.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Interviewer *</label>
                  <select className="form-select" value={form.interviewerId}
                    onChange={e => setForm(f => ({ ...f, interviewerId: +e.target.value }))}>
                    {interviewers.map(i => <option key={i.id} value={i.id}>{i.name}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Date & Time *</label>
                <input className="form-input" type="datetime-local" value={form.scheduledAt}
                  onChange={e => setForm(f => ({ ...f, scheduledAt: e.target.value }))} />
              </div>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Interview Type</label>
                  <select className="form-select" value={form.type}
                    onChange={e => setForm(f => ({ ...f, type: e.target.value }))}>
                    {TYPES.map(t => <option key={t}>{t}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Mode</label>
                  <select className="form-select" value={form.mode}
                    onChange={e => setForm(f => ({ ...f, mode: e.target.value }))}>
                    {MODES.map(m => <option key={m}>{m}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Meeting Link</label>
                <input className="form-input" placeholder="https://meet.google.com/..." value={form.meetingLink}
                  onChange={e => setForm(f => ({ ...f, meetingLink: e.target.value }))} />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
                {saving ? 'Saving...' : 'Schedule'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Feedback Modal */}
      {showFeedbackModal && (
        <div className="modal-overlay" onClick={() => setShowFeedbackModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">Interview Feedback</div>
              <button className="close-btn" onClick={() => setShowFeedbackModal(false)}><X size={15} /></button>
            </div>
            <div className="modal-body">
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Status</label>
                  <select className="form-select" value={feedbackForm.status}
                    onChange={e => setFeedbackForm(f => ({ ...f, status: e.target.value }))}>
                    {['Scheduled', 'Completed', 'Cancelled', 'No-Show'].map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Rating (1-5)</label>
                  <select className="form-select" value={feedbackForm.rating}
                    onChange={e => setFeedbackForm(f => ({ ...f, rating: +e.target.value }))}>
                    {[1, 2, 3, 4, 5].map(r => <option key={r}>{r}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Feedback Notes</label>
                <textarea className="form-textarea" placeholder="Share your assessment..."
                  value={feedbackForm.feedback}
                  onChange={e => setFeedbackForm(f => ({ ...f, feedback: e.target.value }))} />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setShowFeedbackModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleFeedback} disabled={saving}>
                {saving ? 'Saving...' : 'Save Feedback'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
