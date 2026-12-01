import { useEffect, useState, useRef } from 'react';
import { Plus, GripVertical, ChevronRight, CalendarRange, Mail, Phone, UserRound } from 'lucide-react';
import toast from 'react-hot-toast';
import { getCandidates, updateCandidateStatus } from '../api/candidates';
import type { Candidate } from '../types';
import { format } from 'date-fns';

const COLUMNS: { key: Candidate['status']; label: string; color: string; bg: string }[] = [
  { key: 'New',       label: 'New',       color: '#94a3b8', bg: 'rgba(100,116,139,0.1)' },
  { key: 'Screening', label: 'Screening', color: '#06b6d4', bg: 'rgba(6,182,212,0.1)'   },
  { key: 'Interview', label: 'Interview', color: '#3b82f6', bg: 'rgba(59,130,246,0.1)'  },
  { key: 'Offer',     label: 'Offer',     color: '#f59e0b', bg: 'rgba(245,158,11,0.1)'  },
  { key: 'Hired',     label: 'Hired',     color: '#10b981', bg: 'rgba(16,185,129,0.1)'  },
  { key: 'Rejected',  label: 'Rejected',  color: '#ef4444', bg: 'rgba(239,68,68,0.1)'   },
];

const avatarGrads = [
  'linear-gradient(135deg,#3b82f6,#6366f1)',
  'linear-gradient(135deg,#10b981,#059669)',
  'linear-gradient(135deg,#8b5cf6,#7c3aed)',
  'linear-gradient(135deg,#f97316,#ea580c)',
  'linear-gradient(135deg,#06b6d4,#0891b2)',
];

function initials(name: string) {
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
}

export default function KanbanBoard() {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState(true);
  const [dragging, setDragging] = useState<Candidate | null>(null);
  const [dragOver, setDragOver] = useState<string | null>(null);
  const [preview, setPreview] = useState<Candidate | null>(null);

  const load = () => {
    getCandidates().then(r => setCandidates(r.data)).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleDragStart = (c: Candidate) => setDragging(c);
  const handleDragEnd = () => { setDragging(null); setDragOver(null); };

  const handleDrop = async (status: Candidate['status']) => {
    if (!dragging || dragging.status === status) { handleDragEnd(); return; }
    try {
      await updateCandidateStatus(dragging.id, status);
      setCandidates(prev => prev.map(c => c.id === dragging.id ? { ...c, status } : c));
      toast.success(`${dragging.name} → ${status}`);
    } catch {
      toast.error('Failed to move candidate');
    }
    handleDragEnd();
  };

  if (loading) return <div className="loading-spinner"><div className="spinner" /></div>;

  const byStatus = (key: string) => candidates.filter(c => c.status === key);

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <div className="page-heading">Pipeline Kanban</div>
          <div className="page-desc">Drag candidates between stages to update their status</div>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
            {candidates.length} total candidates
          </span>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 14, overflowX: 'auto', paddingBottom: 16, alignItems: 'flex-start' }}>
        {COLUMNS.map(col => {
          const colCandidates = byStatus(col.key);
          const isOver = dragOver === col.key;
          return (
            <div
              key={col.key}
              onDragOver={e => { e.preventDefault(); setDragOver(col.key); }}
              onDragLeave={() => setDragOver(null)}
              onDrop={() => handleDrop(col.key)}
              style={{
                minWidth: 240, width: 240, flexShrink: 0,
                background: isOver ? col.bg : 'var(--bg-card)',
                border: `1px solid ${isOver ? col.color : 'var(--border)'}`,
                borderRadius: 14, padding: 12,
                transition: 'all 0.15s',
                boxShadow: isOver ? `0 0 0 2px ${col.color}30` : 'none',
              }}
            >
              {/* Column Header */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{ width: 10, height: 10, borderRadius: '50%', background: col.color }} />
                  <span style={{ fontWeight: 700, fontSize: 13, color: 'var(--text-primary)' }}>{col.label}</span>
                </div>
                <span style={{
                  fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 20,
                  background: col.bg, color: col.color, border: `1px solid ${col.color}40`
                }}>
                  {colCandidates.length}
                </span>
              </div>

              {/* Cards */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, minHeight: 60 }}>
                {colCandidates.map((c, i) => (
                  <div
                    key={c.id}
                    draggable
                    onDragStart={() => handleDragStart(c)}
                    onDragEnd={handleDragEnd}
                    onClick={() => setPreview(c)}
                    style={{
                      background: dragging?.id === c.id ? 'rgba(59,130,246,0.15)' : 'var(--bg-surface)',
                      border: `1px solid ${dragging?.id === c.id ? 'rgba(59,130,246,0.4)' : 'var(--border)'}`,
                      borderRadius: 10, padding: '10px 12px', cursor: 'grab',
                      opacity: dragging?.id === c.id ? 0.5 : 1,
                      transition: 'all 0.15s',
                    }}
                    onMouseEnter={e => { e.currentTarget.style.borderColor = col.color; e.currentTarget.style.transform = 'translateY(-1px)'; }}
                    onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.transform = 'none'; }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                      <div style={{ width: 28, height: 28, borderRadius: '50%', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 700, color: 'white', background: avatarGrads[i % avatarGrads.length] }}>
                        {initials(c.name)}
                      </div>
                      <div style={{ flex: 1, overflow: 'hidden' }}>
                        <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {c.name}
                        </div>
                        <div style={{ fontSize: 10, color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {c.position}
                        </div>
                      </div>
                      <GripVertical size={12} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>
                        {format(new Date(c.appliedDate), 'dd MMM')}
                      </span>
                      {c.interviewCount > 0 && (
                        <span style={{ display: 'flex', alignItems: 'center', gap: 3, fontSize: 10, fontWeight: 600, padding: '1px 6px', borderRadius: 10, background: 'rgba(79,142,247,0.15)', color: '#4f8ef7' }}>
                          <CalendarRange size={9} /> {c.interviewCount}
                        </span>
                      )}
                    </div>
                  </div>
                ))}

                {colCandidates.length === 0 && (
                  <div style={{
                    border: `2px dashed ${isOver ? col.color : 'var(--border)'}`,
                    borderRadius: 10, padding: '20px 12px', textAlign: 'center',
                    color: isOver ? col.color : 'var(--text-muted)', fontSize: 12,
                    transition: 'all 0.15s',
                  }}>
                    {isOver ? `Drop here` : 'No candidates'}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Candidate Preview Modal */}
      {preview && (
        <div className="modal-overlay" onClick={() => setPreview(null)}>
          <div className="modal" style={{ maxWidth: 480 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 42, height: 42, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 700, color: 'white', background: avatarGrads[preview.id % avatarGrads.length] }}>
                  {initials(preview.name)}
                </div>
                <div>
                  <div className="modal-title">{preview.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{preview.position}</div>
                </div>
              </div>
              <button className="close-btn" onClick={() => setPreview(null)}>✕</button>
            </div>
            <div className="modal-body">
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                {[
                  { label: 'Email',      value: preview.email,                                               Icon: Mail },
                  { label: 'Phone',      value: preview.phone || '—',                                       Icon: Phone },
                  { label: 'Applied',    value: format(new Date(preview.appliedDate), 'dd MMM yyyy'),       Icon: CalendarRange },
                  { label: 'Interviews', value: `${preview.interviewCount} scheduled`,                      Icon: UserRound },
                ].map(({ label, value, Icon }) => (
                  <div key={label} style={{ padding: 12, background: 'var(--bg-surface)', borderRadius: 8, border: '1px solid var(--border)' }}>
                    <div style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 600, marginBottom: 4, display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Icon size={10} /> {label.toUpperCase()}
                    </div>
                    <div style={{ fontSize: 13, color: 'var(--text-primary)', fontWeight: 600 }}>{value}</div>
                  </div>
                ))}
              </div>

              <div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, marginBottom: 10 }}>MOVE TO STAGE</div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {COLUMNS.filter(c => c.key !== preview.status).map(col => (
                    <button
                      key={col.key}
                      onClick={async () => {
                        await updateCandidateStatus(preview.id, col.key);
                        setCandidates(prev => prev.map(c => c.id === preview.id ? { ...c, status: col.key } : c));
                        setPreview({ ...preview, status: col.key });
                        toast.success(`Moved to ${col.label}`);
                      }}
                      style={{ padding: '5px 12px', borderRadius: 20, border: `1px solid ${col.color}40`, background: col.bg, color: col.color, fontSize: 12, fontWeight: 600, cursor: 'pointer' }}
                    >
                      → {col.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
