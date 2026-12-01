import { useEffect, useState } from 'react';
import {
  Plus, PenLine, Trash2, Search, X, UserRoundPlus, Download,
  Eye, SquareCheck, Square, ChevronDown, Users, TrendingUp,
  CircleCheck, Clock, UserRound,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { getCandidates, createCandidate, updateCandidate, deleteCandidate, updateCandidateStatus } from '../api/candidates';
import api from '../api/client';
import type { Candidate } from '../types';
import { format } from 'date-fns';
import CandidateProfile from '../components/CandidateProfile';

/* ── Status config ──────────────────────────────────────────────── */
const STATUS_CFG: Record<string, { color: string; bg: string; border: string; dot: string }> = {
  New:       { color: '#64748b', bg: '#f1f5f9',              border: '#e2e8f0',              dot: '#94a3b8' },
  Screening: { color: '#0891b2', bg: 'rgba(6,182,212,0.08)', border: 'rgba(6,182,212,0.2)',  dot: '#06b6d4' },
  Interview: { color: '#3b82f6', bg: 'rgba(59,130,246,0.08)',border: 'rgba(59,130,246,0.2)', dot: '#3b82f6' },
  Offer:     { color: '#d97706', bg: 'rgba(245,158,11,0.08)',border: 'rgba(245,158,11,0.2)', dot: '#f59e0b' },
  Hired:     { color: '#059669', bg: 'rgba(16,185,129,0.08)',border: 'rgba(16,185,129,0.2)', dot: '#10b981' },
  Rejected:  { color: '#dc2626', bg: 'rgba(239,68,68,0.08)', border: 'rgba(239,68,68,0.2)',  dot: '#ef4444' },
};

const STATUSES = ['All', 'New', 'Screening', 'Interview', 'Offer', 'Hired', 'Rejected'];

const AVATAR_GRADS = [
  'linear-gradient(135deg,#6366f1,#8b5cf6)',
  'linear-gradient(135deg,#10b981,#14b8a6)',
  'linear-gradient(135deg,#f97316,#ef4444)',
  'linear-gradient(135deg,#ec4899,#8b5cf6)',
  'linear-gradient(135deg,#06b6d4,#3b82f6)',
  'linear-gradient(135deg,#f59e0b,#f97316)',
];

function initials(name: string) {
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
}

interface FormState { name: string; email: string; phone: string; position: string; status: string; resumeUrl: string; }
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
    setEditingId(c.id); setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.name.trim() || !form.email.trim()) { toast.error('Name and email are required'); return; }
    setSaving(true);
    try {
      if (editingId) {
        await updateCandidate(editingId, form);
        toast.success('Candidate updated!');
      } else {
        await createCandidate({ name: form.name, email: form.email, phone: form.phone, position: form.position, resumeUrl: form.resumeUrl });
        toast.success('Candidate added!');
      }
      setShowModal(false); load();
    } catch (err: unknown) {
      toast.error((err as Error).message ?? 'Something went wrong. Is the backend running?');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id: number, name: string) => {
    if (!confirm(`Delete ${name}?`)) return;
    try { await deleteCandidate(id); toast.success('Removed'); load(); }
    catch (err: unknown) { toast.error((err as Error).message ?? 'Failed'); }
  };

  const toggleSelect = (id: number) => setSelected(prev => { const s = new Set(prev); s.has(id) ? s.delete(id) : s.add(id); return s; });
  const toggleAll   = () => setSelected(selected.size === candidates.length ? new Set() : new Set(candidates.map(c => c.id)));

  const bulkUpdateStatus = async (status: string) => {
    if (!selected.size) return;
    try { await api.post('/candidates/bulk-status', { ids: Array.from(selected), status }); toast.success(`${selected.size} → ${status}`); setBulkMenuOpen(false); load(); }
    catch { toast.error('Bulk update failed'); }
  };
  const bulkDelete = async () => {
    if (!selected.size || !confirm(`Delete ${selected.size} candidates?`)) return;
    try { await api.post('/candidates/bulk-delete', Array.from(selected)); toast.success(`${selected.size} deleted`); load(); }
    catch { toast.error('Failed'); }
  };

  const handleStatusChange = async (id: number, status: string) => {
    try {
      await updateCandidateStatus(id, status);
      setCandidates(prev => prev.map(c => c.id === id ? { ...c, status: status as Candidate['status'] } : c));
      if (profileCandidate?.id === id) setProfileCandidate(prev => prev ? { ...prev, status: status as Candidate['status'] } : prev);
    } catch { toast.error('Failed to update status'); }
  };

  /* ── Stats summary ── */
  const totalHired     = candidates.filter(c => c.status === 'Hired').length;
  const totalInterview = candidates.filter(c => c.status === 'Interview').length;
  const totalNew       = candidates.filter(c => c.status === 'New').length;

  return (
    <div className="fade-in">

      {/* ── Page Header ── */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 24, gap: 16, flexWrap: 'wrap' }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 800, color: '#0f172a', letterSpacing: -0.6, margin: 0 }}>Candidates</h1>
          <p style={{ fontSize: 13, color: '#94a3b8', marginTop: 4 }}>Manage and track all job applicants</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn btn-ghost" onClick={() => window.open('http://localhost:5000/api/candidates/export','_blank')}
            style={{ display:'flex', alignItems:'center', gap:6, padding:'9px 16px', borderRadius:10, border:'1.5px solid #e4e8f0', background:'white', color:'#475569', fontSize:13, fontWeight:600, cursor:'pointer', boxShadow:'0 1px 4px rgba(15,23,42,0.06)' }}>
            <Download size={14} /> Export CSV
          </button>
          <button onClick={openCreate}
            style={{ display:'flex', alignItems:'center', gap:6, padding:'9px 18px', borderRadius:10, border:'none', background:'linear-gradient(135deg,#3b82f6,#6366f1)', color:'white', fontSize:13, fontWeight:700, cursor:'pointer', boxShadow:'0 4px 14px rgba(99,102,241,0.4)', transition:'all 0.2s' }}
            onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-1px)'}
            onMouseLeave={e => e.currentTarget.style.transform = 'none'}>
            <Plus size={16} /> Add Candidate
          </button>
        </div>
      </div>

      {/* ── Summary Stats Row ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 12, marginBottom: 20 }}>
        {[
          { label: 'Total', value: candidates.length, icon: Users,         color: '#6366f1', bg: 'rgba(99,102,241,0.08)',  border: 'rgba(99,102,241,0.15)' },
          { label: 'In Interview', value: totalInterview, icon: Clock,     color: '#3b82f6', bg: 'rgba(59,130,246,0.08)',  border: 'rgba(59,130,246,0.15)' },
          { label: 'Hired',        value: totalHired,     icon: CircleCheck,color: '#10b981', bg: 'rgba(16,185,129,0.08)', border: 'rgba(16,185,129,0.15)' },
          { label: 'New',          value: totalNew,       icon: TrendingUp, color: '#f59e0b', bg: 'rgba(245,158,11,0.08)', border: 'rgba(245,158,11,0.15)' },
        ].map(({ label, value, icon: Icon, color, bg, border }) => (
          <div key={label} style={{ background: 'white', border: `1px solid ${border}`, borderRadius: 14, padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 12, boxShadow: '0 1px 6px rgba(15,23,42,0.05)', transition: 'all 0.2s', cursor:'default' }}
            onMouseEnter={e => { e.currentTarget.style.transform='translateY(-2px)'; e.currentTarget.style.boxShadow='0 6px 20px rgba(15,23,42,0.08)'; }}
            onMouseLeave={e => { e.currentTarget.style.transform='none'; e.currentTarget.style.boxShadow='0 1px 6px rgba(15,23,42,0.05)'; }}>
            <div style={{ width: 38, height: 38, borderRadius: 10, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Icon size={18} style={{ color }} />
            </div>
            <div>
              <div style={{ fontSize: 22, fontWeight: 800, color: '#0f172a', lineHeight: 1 }}>{value}</div>
              <div style={{ fontSize: 11, color: '#94a3b8', fontWeight: 600, marginTop: 3 }}>{label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* ── Search + Filters ── */}
      <div style={{ background: 'white', borderRadius: 16, border: '1px solid #e4e8f0', padding: '14px 16px', marginBottom: 16, boxShadow: '0 1px 6px rgba(15,23,42,0.05)', display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        {/* Search */}
        <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
          <Search size={14} style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
          <input
            style={{ width: '100%', paddingLeft: 34, paddingRight: 12, height: 36, borderRadius: 9, border: '1.5px solid #e4e8f0', background: '#f7f8fc', fontSize: 13, color: '#0f172a', outline: 'none', fontFamily: 'inherit', transition: 'all 0.15s' }}
            placeholder="Search by name, email, position..."
            value={search} onChange={e => setSearch(e.target.value)}
            onFocus={e => { e.target.style.borderColor = '#6366f1'; e.target.style.background = 'white'; e.target.style.boxShadow = '0 0 0 3px rgba(99,102,241,0.1)'; }}
            onBlur={e => { e.target.style.borderColor = '#e4e8f0'; e.target.style.background = '#f7f8fc'; e.target.style.boxShadow = 'none'; }}
          />
        </div>

        {/* Status pills */}
        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
          {STATUSES.map(s => {
            const isActive = statusFilter === s;
            const cfg = STATUS_CFG[s];
            return (
              <button key={s} onClick={() => setStatusFilter(s)}
                style={{
                  padding: '5px 13px', borderRadius: 20, fontSize: 12, fontWeight: 600,
                  cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.15s', border: '1.5px solid',
                  background: isActive ? (s === 'All' ? 'linear-gradient(135deg,#6366f1,#8b5cf6)' : cfg?.bg ?? '#f1f5f9') : 'transparent',
                  borderColor: isActive ? (s === 'All' ? 'transparent' : cfg?.border ?? '#e2e8f0') : '#e4e8f0',
                  color: isActive ? (s === 'All' ? 'white' : cfg?.color ?? '#64748b') : '#94a3b8',
                  boxShadow: isActive ? (s === 'All' ? '0 4px 10px rgba(99,102,241,0.3)' : 'none') : 'none',
                }}>
                {s}
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Bulk action bar ── */}
      {selected.size > 0 && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 16px', background: 'linear-gradient(135deg,rgba(99,102,241,0.08),rgba(139,92,246,0.06))', border: '1px solid rgba(99,102,241,0.2)', borderRadius: 12, marginBottom: 12 }}>
          <div style={{ width: 24, height: 24, borderRadius: '50%', background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', color:'white', fontSize:11, fontWeight:800, display:'flex', alignItems:'center', justifyContent:'center' }}>{selected.size}</div>
          <span style={{ fontSize: 13, color: '#6366f1', fontWeight: 600 }}>candidates selected</span>
          <div style={{ position: 'relative' }}>
            <button onClick={() => setBulkMenuOpen(o => !o)}
              style={{ padding:'6px 12px', borderRadius:8, border:'1px solid rgba(99,102,241,0.3)', background:'rgba(99,102,241,0.08)', color:'#6366f1', fontSize:12, fontWeight:600, cursor:'pointer', display:'flex', alignItems:'center', gap:5, fontFamily:'inherit' }}>
              Change Status <ChevronDown size={12} />
            </button>
            {bulkMenuOpen && (
              <div style={{ position:'absolute', top:'110%', left:0, zIndex:50, background:'white', border:'1px solid #e4e8f0', borderRadius:12, padding:6, minWidth:170, boxShadow:'0 8px 32px rgba(15,23,42,0.1)', marginTop:4 }}>
                {STATUSES.filter(s => s !== 'All').map(s => {
                  const cfg = STATUS_CFG[s];
                  return (
                    <button key={s} onClick={() => bulkUpdateStatus(s)}
                      style={{ display:'flex', alignItems:'center', gap:8, width:'100%', textAlign:'left', padding:'8px 12px', background:'none', border:'none', cursor:'pointer', fontSize:13, color:cfg.color, borderRadius:8, fontWeight:600, fontFamily:'inherit', transition:'background 0.12s' }}
                      onMouseEnter={e => e.currentTarget.style.background = cfg.bg}
                      onMouseLeave={e => e.currentTarget.style.background = 'none'}>
                      <div style={{ width:8, height:8, borderRadius:'50%', background:cfg.dot, flexShrink:0 }} />
                      {s}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
          <button onClick={bulkDelete}
            style={{ padding:'6px 12px', borderRadius:8, border:'1px solid rgba(239,68,68,0.25)', background:'rgba(239,68,68,0.07)', color:'#dc2626', fontSize:12, fontWeight:600, cursor:'pointer', display:'flex', alignItems:'center', gap:5, fontFamily:'inherit' }}>
            <Trash2 size={13} /> Delete
          </button>
          <button onClick={() => setSelected(new Set())}
            style={{ padding:'6px 10px', borderRadius:8, border:'1px solid #e4e8f0', background:'white', color:'#94a3b8', fontSize:12, cursor:'pointer', fontFamily:'inherit' }}>
            Clear
          </button>
        </div>
      )}

      {/* ── Table Card ── */}
      <div style={{ background: 'white', borderRadius: 16, border: '1px solid #e4e8f0', overflow: 'hidden', boxShadow: '0 2px 12px rgba(15,23,42,0.07)' }}>
        {loading ? (
          <div style={{ display:'flex', alignItems:'center', justifyContent:'center', padding:60 }}><div className="spinner" /></div>
        ) : candidates.length === 0 ? (
          <div style={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', padding:'60px 20px', gap:12 }}>
            <div style={{ width:64, height:64, borderRadius:16, background:'rgba(99,102,241,0.08)', display:'flex', alignItems:'center', justifyContent:'center' }}>
              <UserRoundPlus size={28} style={{ color:'#6366f1', opacity:0.6 }} />
            </div>
            <div style={{ fontSize:16, fontWeight:700, color:'#0f172a' }}>No candidates found</div>
            <div style={{ fontSize:13, color:'#94a3b8', textAlign:'center', maxWidth:300 }}>Add your first candidate or change the filters above</div>
            <button onClick={openCreate}
              style={{ padding:'9px 20px', borderRadius:10, border:'none', background:'linear-gradient(135deg,#3b82f6,#6366f1)', color:'white', fontSize:13, fontWeight:700, cursor:'pointer', marginTop:4 }}>
              + Add First Candidate
            </button>
          </div>
        ) : (
          <div style={{ overflowX:'auto' }}>
            <table style={{ width:'100%', borderCollapse:'collapse' }}>
              <thead>
                <tr style={{ background:'#f8f9ff', borderBottom:'2px solid #e4e8f0' }}>
                  <th style={{ width:48, padding:'12px 16px', textAlign:'center' }}>
                    <div style={{ cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center' }} onClick={toggleAll}>
                      {selected.size === candidates.length && candidates.length > 0
                        ? <SquareCheck size={16} style={{ color:'#6366f1' }} />
                        : <Square size={16} style={{ color:'#cbd5e1' }} />}
                    </div>
                  </th>
                  {['Candidate', 'Position', 'Applied', 'Status', 'Interviews', 'Actions'].map(h => (
                    <th key={h} style={{ padding:'12px 16px', textAlign:'left', fontSize:11, fontWeight:700, letterSpacing:0.8, textTransform:'uppercase', color:'#94a3b8', whiteSpace:'nowrap' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {candidates.map((c, i) => {
                  const cfg = STATUS_CFG[c.status] ?? STATUS_CFG.New;
                  const isSelected = selected.has(c.id);
                  return (
                    <tr key={c.id}
                      style={{ borderBottom: i < candidates.length - 1 ? '1px solid #f1f5f9' : 'none', background: isSelected ? 'rgba(99,102,241,0.03)' : 'white', transition: 'background 0.12s' }}
                      onMouseEnter={e => { if (!isSelected) e.currentTarget.style.background = '#fafbff'; }}
                      onMouseLeave={e => { e.currentTarget.style.background = isSelected ? 'rgba(99,102,241,0.03)' : 'white'; }}
                    >
                      {/* Checkbox */}
                      <td style={{ padding:'14px 16px', textAlign:'center' }}>
                        <div style={{ cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center' }} onClick={() => toggleSelect(c.id)}>
                          {isSelected
                            ? <SquareCheck size={16} style={{ color:'#6366f1' }} />
                            : <Square size={16} style={{ color:'#cbd5e1' }} />}
                        </div>
                      </td>

                      {/* Candidate */}
                      <td style={{ padding:'14px 16px' }}>
                        <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                          <div style={{
                            width: 38, height: 38, borderRadius: '50%', flexShrink: 0,
                            background: AVATAR_GRADS[i % AVATAR_GRADS.length],
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontSize: 12, fontWeight: 700, color: 'white',
                            boxShadow: '0 2px 8px rgba(0,0,0,0.12)',
                          }}>
                            {initials(c.name)}
                          </div>
                          <div>
                            <div style={{ fontSize: 13.5, fontWeight: 700, color: '#0f172a' }}>{c.name}</div>
                            <div style={{ fontSize: 11.5, color: '#94a3b8', marginTop: 1 }}>{c.email}</div>
                          </div>
                        </div>
                      </td>

                      {/* Position */}
                      <td style={{ padding:'14px 16px' }}>
                        <span style={{ fontSize:13, color:'#475569', fontWeight:500 }}>{c.position || '—'}</span>
                      </td>

                      {/* Applied */}
                      <td style={{ padding:'14px 16px' }}>
                        <span style={{ fontSize:12.5, color:'#94a3b8' }}>{format(new Date(c.appliedDate), 'dd MMM yyyy')}</span>
                      </td>

                      {/* Status — styled select */}
                      <td style={{ padding:'14px 16px' }}>
                        <div style={{ position:'relative', display:'inline-block' }}>
                          <select
                            value={c.status}
                            onChange={e => handleStatusChange(c.id, e.target.value)}
                            style={{
                              appearance:'none', WebkitAppearance:'none',
                              background: cfg.bg, color: cfg.color,
                              border: `1.5px solid ${cfg.border}`,
                              borderRadius: 20, padding: '5px 26px 5px 11px',
                              fontSize: 12, fontWeight: 700, cursor: 'pointer',
                              outline: 'none', fontFamily: 'inherit',
                              paddingRight: 28,
                            }}>
                            {STATUSES.filter(s => s !== 'All').map(s => <option key={s} value={s}>{s}</option>)}
                          </select>
                          <div style={{ position:'absolute', right:8, top:'50%', transform:'translateY(-50%)', pointerEvents:'none', display:'flex' }}>
                            <ChevronDown size={11} style={{ color: cfg.color }} />
                          </div>
                        </div>
                      </td>

                      {/* Interviews */}
                      <td style={{ padding:'14px 16px' }}>
                        <div style={{
                          width: 28, height: 28, borderRadius: '50%',
                          background: c.interviewCount > 0 ? 'rgba(59,130,246,0.1)' : '#f1f5f9',
                          color: c.interviewCount > 0 ? '#3b82f6' : '#94a3b8',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: 12, fontWeight: 700, border: `1px solid ${c.interviewCount > 0 ? 'rgba(59,130,246,0.2)' : '#e4e8f0'}`,
                        }}>
                          {c.interviewCount}
                        </div>
                      </td>

                      {/* Actions */}
                      <td style={{ padding:'14px 16px' }}>
                        <div style={{ display:'flex', gap:6 }}>
                          <button title="View Profile" onClick={() => setProfileCandidate(c)}
                            style={{ width:32, height:32, borderRadius:9, border:'1.5px solid #e4e8f0', background:'white', color:'#6366f1', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', transition:'all 0.15s', boxShadow:'0 1px 3px rgba(15,23,42,0.06)' }}
                            onMouseEnter={e => { e.currentTarget.style.background='rgba(99,102,241,0.08)'; e.currentTarget.style.borderColor='rgba(99,102,241,0.3)'; e.currentTarget.style.transform='scale(1.08)'; }}
                            onMouseLeave={e => { e.currentTarget.style.background='white'; e.currentTarget.style.borderColor='#e4e8f0'; e.currentTarget.style.transform='scale(1)'; }}>
                            <Eye size={14} />
                          </button>
                          <button title="Edit" onClick={() => openEdit(c)}
                            style={{ width:32, height:32, borderRadius:9, border:'1.5px solid #e4e8f0', background:'white', color:'#f59e0b', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', transition:'all 0.15s', boxShadow:'0 1px 3px rgba(15,23,42,0.06)' }}
                            onMouseEnter={e => { e.currentTarget.style.background='rgba(245,158,11,0.08)'; e.currentTarget.style.borderColor='rgba(245,158,11,0.3)'; e.currentTarget.style.transform='scale(1.08)'; }}
                            onMouseLeave={e => { e.currentTarget.style.background='white'; e.currentTarget.style.borderColor='#e4e8f0'; e.currentTarget.style.transform='scale(1)'; }}>
                            <PenLine size={14} />
                          </button>
                          <button title="Delete" onClick={() => handleDelete(c.id, c.name)}
                            style={{ width:32, height:32, borderRadius:9, border:'1.5px solid #e4e8f0', background:'white', color:'#ef4444', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', transition:'all 0.15s', boxShadow:'0 1px 3px rgba(15,23,42,0.06)' }}
                            onMouseEnter={e => { e.currentTarget.style.background='rgba(239,68,68,0.08)'; e.currentTarget.style.borderColor='rgba(239,68,68,0.3)'; e.currentTarget.style.transform='scale(1.08)'; }}
                            onMouseLeave={e => { e.currentTarget.style.background='white'; e.currentTarget.style.borderColor='#e4e8f0'; e.currentTarget.style.transform='scale(1)'; }}>
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {/* Table footer */}
            <div style={{ padding:'12px 20px', borderTop:'1px solid #f1f5f9', display:'flex', alignItems:'center', justifyContent:'space-between', background:'#fafbff' }}>
              <span style={{ fontSize:12.5, color:'#94a3b8' }}>
                Showing <strong style={{ color:'#475569' }}>{candidates.length}</strong> candidates
                {statusFilter !== 'All' && <> in <strong style={{ color: STATUS_CFG[statusFilter]?.color }}>{statusFilter}</strong></>}
              </span>
              <div style={{ display:'flex', alignItems:'center', gap:6 }}>
                {Object.entries(STATUS_CFG).map(([s, cfg]) => {
                  const count = candidates.filter(c => c.status === s).length;
                  if (!count) return null;
                  return (
                    <span key={s} style={{ padding:'3px 9px', borderRadius:20, fontSize:11, fontWeight:700, background:cfg.bg, color:cfg.color, border:`1px solid ${cfg.border}` }}>
                      {s}: {count}
                    </span>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ── Add/Edit Modal ── */}
      {showModal && (
        <div style={{ position:'fixed', inset:0, background:'rgba(15,23,42,0.5)', backdropFilter:'blur(8px)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:1000, padding:20 }}
          onClick={() => setShowModal(false)}>
          <div style={{ background:'white', borderRadius:20, width:'100%', maxWidth:520, maxHeight:'90vh', overflowY:'auto', boxShadow:'0 20px 60px rgba(15,23,42,0.2)' }}
            onClick={e => e.stopPropagation()}>
            {/* Modal header */}
            <div style={{ padding:'20px 24px', borderBottom:'1px solid #f1f5f9', background:'linear-gradient(135deg,#f8f9ff,#f0f4ff)', borderRadius:'20px 20px 0 0', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
              <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                <div style={{ width:36, height:36, borderRadius:10, background:'linear-gradient(135deg,#6366f1,#8b5cf6)', display:'flex', alignItems:'center', justifyContent:'center' }}>
                  <UserRound size={18} color="white" />
                </div>
                <div>
                  <div style={{ fontSize:16, fontWeight:800, color:'#0f172a' }}>{editingId ? 'Edit Candidate' : 'Add New Candidate'}</div>
                  <div style={{ fontSize:11.5, color:'#94a3b8' }}>{editingId ? 'Update candidate details' : 'Fill in the details below'}</div>
                </div>
              </div>
              <button onClick={() => setShowModal(false)}
                style={{ width:30, height:30, borderRadius:8, background:'#f1f5f9', border:'none', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', color:'#64748b', transition:'all 0.15s' }}
                onMouseEnter={e => { e.currentTarget.style.background='rgba(239,68,68,0.1)'; e.currentTarget.style.color='#ef4444'; }}
                onMouseLeave={e => { e.currentTarget.style.background='#f1f5f9'; e.currentTarget.style.color='#64748b'; }}>
                <X size={15} />
              </button>
            </div>

            {/* Modal body */}
            <div style={{ padding:24, display:'flex', flexDirection:'column', gap:16 }}>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>
                <div>
                  <label style={{ fontSize:12, fontWeight:600, color:'#475569', display:'block', marginBottom:6 }}>Full Name *</label>
                  <input className="form-input" placeholder="Anjali Verma" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
                </div>
                <div>
                  <label style={{ fontSize:12, fontWeight:600, color:'#475569', display:'block', marginBottom:6 }}>Email *</label>
                  <input className="form-input" type="email" placeholder="anjali@gmail.com" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
                </div>
              </div>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>
                <div>
                  <label style={{ fontSize:12, fontWeight:600, color:'#475569', display:'block', marginBottom:6 }}>Phone</label>
                  <input className="form-input" placeholder="9876543210" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} />
                </div>
                <div>
                  <label style={{ fontSize:12, fontWeight:600, color:'#475569', display:'block', marginBottom:6 }}>Position Applied</label>
                  <input className="form-input" placeholder="Software Engineer" value={form.position} onChange={e => setForm(f => ({ ...f, position: e.target.value }))} />
                </div>
              </div>
              {editingId && (
                <div>
                  <label style={{ fontSize:12, fontWeight:600, color:'#475569', display:'block', marginBottom:6 }}>Status</label>
                  <select className="form-select" value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>
                    {STATUSES.filter(s => s !== 'All').map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
              )}
              <div>
                <label style={{ fontSize:12, fontWeight:600, color:'#475569', display:'block', marginBottom:6 }}>Resume URL</label>
                <input className="form-input" placeholder="https://drive.google.com/..." value={form.resumeUrl} onChange={e => setForm(f => ({ ...f, resumeUrl: e.target.value }))} />
              </div>
            </div>

            {/* Modal footer */}
            <div style={{ padding:'16px 24px', borderTop:'1px solid #f1f5f9', display:'flex', justifyContent:'flex-end', gap:10, background:'#fafbff', borderRadius:'0 0 20px 20px' }}>
              <button onClick={() => setShowModal(false)}
                style={{ padding:'9px 18px', borderRadius:10, border:'1.5px solid #e4e8f0', background:'white', color:'#64748b', fontSize:13, fontWeight:600, cursor:'pointer', fontFamily:'inherit' }}>
                Cancel
              </button>
              <button onClick={handleSave} disabled={saving}
                style={{ padding:'9px 20px', borderRadius:10, border:'none', background:'linear-gradient(135deg,#3b82f6,#6366f1)', color:'white', fontSize:13, fontWeight:700, cursor:saving?'not-allowed':'pointer', boxShadow:'0 4px 14px rgba(99,102,241,0.35)', fontFamily:'inherit', opacity:saving?0.7:1, transition:'all 0.15s' }}>
                {saving ? 'Saving...' : editingId ? 'Update Candidate' : 'Add Candidate'}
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
