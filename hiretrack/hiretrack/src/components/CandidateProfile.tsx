import { useEffect, useState } from 'react';
import { X, Plus, Trash2, Mail, Phone, CalendarDays, FileText, MessageSquareText, StarIcon, CalendarRange } from 'lucide-react';
import toast from 'react-hot-toast';
import { getInterviews } from '../api/interviews';
import { getNotesByCandidateId, createNote, deleteNote, type Note } from '../api/notes';
import type { Candidate, Interview } from '../types';
import { format } from 'date-fns';

interface Props {
  candidate: Candidate;
  onClose: () => void;
  onStatusChange: (id: number, status: string) => void;
}

const STATUSES = ['New', 'Screening', 'Interview', 'Offer', 'Hired', 'Rejected'];
const STATUS_COLORS: Record<string, string> = {
  New: '#94a3b8', Screening: '#06b6d4', Interview: '#3b82f6',
  Offer: '#f59e0b', Hired: '#10b981', Rejected: '#ef4444',
};
const NOTE_TYPES = ['General', 'Technical', 'HR', 'Follow-up'];
const avatarGrads = [
  'linear-gradient(135deg,#3b82f6,#6366f1)',
  'linear-gradient(135deg,#10b981,#059669)',
  'linear-gradient(135deg,#8b5cf6,#7c3aed)',
  'linear-gradient(135deg,#f97316,#ea580c)',
];

function initials(name: string) {
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
}

export default function CandidateProfile({ candidate, onClose, onStatusChange }: Props) {
  const [tab, setTab] = useState<'overview' | 'interviews' | 'notes'>('overview');
  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [noteForm, setNoteForm] = useState({ content: '', type: 'General' });
  const [savingNote, setSavingNote] = useState(false);

  useEffect(() => {
    getInterviews(undefined, candidate.id).then(r => setInterviews(r.data));
    getNotesByCandidateId(candidate.id).then(r => setNotes(r.data));
  }, [candidate.id]);

  const handleAddNote = async () => {
    if (!noteForm.content.trim()) return;
    setSavingNote(true);
    try {
      const res = await createNote({ candidateId: candidate.id, content: noteForm.content, type: noteForm.type, author: 'HR Admin' });
      setNotes(prev => [res.data, ...prev]);
      setNoteForm({ content: '', type: 'General' });
      toast.success('Note added');
    } catch { toast.error('Failed'); }
    finally { setSavingNote(false); }
  };

  const handleDeleteNote = async (id: number) => {
    try {
      await deleteNote(id);
      setNotes(prev => prev.filter(n => n.id !== id));
      toast.success('Note deleted');
    } catch { toast.error('Failed'); }
  };

  const statusColor = STATUS_COLORS[candidate.status] ?? '#94a3b8';

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" style={{ maxWidth: 640, width: '100%' }} onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border)', background: 'linear-gradient(135deg, rgba(59,130,246,0.08), rgba(139,92,246,0.05))' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
              <div style={{ width: 54, height: 54, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, fontWeight: 700, color: 'white', background: avatarGrads[candidate.id % avatarGrads.length], boxShadow: '0 4px 12px rgba(0,0,0,0.3)' }}>
                {initials(candidate.name)}
              </div>
              <div>
                <div style={{ fontSize: 18, fontWeight: 800, color: 'var(--text-primary)' }}>{candidate.name}</div>
                <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 2 }}>{candidate.position}</div>
                <div style={{ marginTop: 6, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  <span style={{ fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 20, background: `${statusColor}20`, color: statusColor, border: `1px solid ${statusColor}40` }}>
                    {candidate.status}
                  </span>
                  <span style={{ fontSize: 11, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
                    <Calendar size={11} /> Applied {format(new Date(candidate.appliedDate), 'dd MMM yyyy')}
                  </span>
                </div>
              </div>
            </div>
            <button className="close-btn" onClick={onClose}><X size={15} /></button>
          </div>

          {/* Quick info row */}
          <div style={{ display: 'flex', gap: 16, marginTop: 14, flexWrap: 'wrap' }}>
            <a href={`mailto:${candidate.email}`} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, color: 'var(--accent)', textDecoration: 'none' }}>
              <Mail size={13} /> {candidate.email}
            </a>
            {candidate.phone && (
              <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, color: 'var(--text-muted)' }}>
                <Phone size={13} /> {candidate.phone}
              </span>
            )}
            {candidate.resumeUrl && (
              <a href={candidate.resumeUrl} target="_blank" rel="noreferrer" style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, color: 'var(--green)', textDecoration: 'none' }}>
                <FileText size={13} /> Resume
              </a>
            )}
          </div>
        </div>

        {/* Move Stage */}
        <div style={{ padding: '12px 24px', borderBottom: '1px solid var(--border)', display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
          <span style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, marginRight: 4 }}>MOVE TO:</span>
          {STATUSES.filter(s => s !== candidate.status).map(s => (
            <button key={s}
              onClick={() => onStatusChange(candidate.id, s)}
              style={{ padding: '4px 10px', borderRadius: 20, border: `1px solid ${STATUS_COLORS[s]}40`, background: `${STATUS_COLORS[s]}15`, color: STATUS_COLORS[s], fontSize: 11, fontWeight: 600, cursor: 'pointer' }}>
              {s}
            </button>
          ))}
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', borderBottom: '1px solid var(--border)' }}>
          {(['overview', 'interviews', 'notes'] as const).map(t => (
            <button key={t} onClick={() => setTab(t)}
              style={{ flex: 1, padding: '11px 0', border: 'none', background: 'transparent', cursor: 'pointer', fontSize: 13, fontWeight: 600, color: tab === t ? 'var(--accent)' : 'var(--text-muted)', borderBottom: tab === t ? '2px solid var(--accent)' : '2px solid transparent', textTransform: 'capitalize', textAlign: 'center' }}>
              {t} {t === 'interviews' ? `(${interviews.length})` : t === 'notes' ? `(${notes.length})` : ''}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div style={{ padding: '20px 24px', maxHeight: 340, overflowY: 'auto' }}>
          {/* Overview */}
          {tab === 'overview' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              {[
                { label: 'Full Name', value: candidate.name },
                { label: 'Position', value: candidate.position },
                { label: 'Email', value: candidate.email },
                { label: 'Phone', value: candidate.phone || '—' },
                { label: 'Status', value: candidate.status },
                { label: 'Applied Date', value: format(new Date(candidate.appliedDate), 'dd MMM yyyy') },
                { label: 'Interviews', value: `${candidate.interviewCount} scheduled` },
                { label: 'Notes', value: `${notes.length} notes` },
              ].map(({ label, value }) => (
                <div key={label} style={{ padding: 12, background: 'var(--bg-surface)', borderRadius: 8, border: '1px solid var(--border)' }}>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 600, marginBottom: 4 }}>{label.toUpperCase()}</div>
                  <div style={{ fontSize: 13, color: 'var(--text-primary)', fontWeight: 600 }}>{value}</div>
                </div>
              ))}
            </div>
          )}

          {/* Interviews */}
          {tab === 'interviews' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {interviews.length === 0 ? (
                <div className="empty-state"><CalendarRange size={28} style={{ opacity: 0.3, color: 'var(--text-muted)' }} /><div className="empty-state-title">No interviews yet</div></div>
              ) : interviews.map(iv => (
                <div key={iv.id} style={{ padding: 14, background: 'var(--bg-surface)', borderRadius: 10, border: '1px solid var(--border)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)' }}>{iv.type} Round</span>
                    <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{format(new Date(iv.scheduledAt), 'dd MMM, hh:mm a')}</span>
                  </div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <span className={`badge badge-${iv.status.toLowerCase().replace(' ', '-')}`}>{iv.status}</span>
                    <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>with {iv.interviewerName}</span>
                    {iv.rating && (
                      <span style={{ display: 'flex', gap: 2 }}>
                        {[1,2,3,4,5].map(s => <StarIcon key={s} size={12} style={{ color: s <= iv.rating! ? '#fbbf24' : 'var(--border-md)' }} />)}
                      </span>
                    )}
                  </div>
                  {iv.feedback && (
                    <div style={{ marginTop: 8, fontSize: 12, color: 'var(--text-muted)', fontStyle: 'italic', padding: '8px 10px', background: 'rgba(255,255,255,0.03)', borderRadius: 6 }}>
                      "{iv.feedback}"
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Notes */}
          {tab === 'notes' && (
            <div>
              {/* Add note */}
              <div style={{ marginBottom: 16, padding: 14, background: 'var(--bg-surface)', borderRadius: 10, border: '1px solid var(--border)' }}>
                <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                  {NOTE_TYPES.map(t => (
                    <button key={t} onClick={() => setNoteForm(f => ({ ...f, type: t }))}
                      style={{ padding: '3px 10px', borderRadius: 20, border: '1px solid var(--border)', background: noteForm.type === t ? 'var(--accent-glow)' : 'transparent', color: noteForm.type === t ? 'var(--accent)' : 'var(--text-muted)', fontSize: 11, cursor: 'pointer', fontWeight: 600 }}>
                      {t}
                    </button>
                  ))}
                </div>
                <textarea
                  className="form-textarea" style={{ minHeight: 70, marginBottom: 8 }}
                  placeholder="Add a note..."
                  value={noteForm.content}
                  onChange={e => setNoteForm(f => ({ ...f, content: e.target.value }))}
                />
                <button className="btn btn-primary btn-sm" onClick={handleAddNote} disabled={savingNote || !noteForm.content.trim()}>
                  <Plus size={13} /> {savingNote ? 'Adding...' : 'Add Note'}
                </button>
              </div>

              {/* Notes list */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {notes.length === 0 ? (
                  <div className="empty-state" style={{ padding: '20px' }}>
                    <MessageSquareText size={28} style={{ opacity: 0.3 }} />
                    <div className="empty-state-title">No notes yet</div>
                  </div>
                ) : notes.map(note => (
                  <div key={note.id} style={{ padding: 12, background: 'var(--bg-surface)', borderRadius: 8, border: '1px solid var(--border)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                      <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                        <span style={{ fontSize: 11, fontWeight: 700, padding: '2px 7px', borderRadius: 10, background: 'rgba(59,130,246,0.15)', color: 'var(--accent)' }}>{note.type}</span>
                        <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{note.author}</span>
                      </div>
                      <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                        <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{format(new Date(note.createdAt), 'dd MMM, hh:mm a')}</span>
                        <button onClick={() => handleDeleteNote(note.id)}
                          style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: 2 }}>
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </div>
                    <div style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6 }}>{note.content}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
