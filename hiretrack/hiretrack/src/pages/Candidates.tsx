import { useEffect, useState } from 'react';
import {
  Plus, PenLine, Trash2, Search, X, Download,
  Eye, SquareCheck, Square, ChevronDown, Users,
  TrendingUp, CircleCheckBig, Clock, UserRound,
  Briefcase, CalendarDays, Phone, Mail, FileText,
  SlidersHorizontal,
} from 'lucide-react';
import toast from 'react-hot-toast';
import {
  getCandidates, createCandidate, updateCandidate,
  deleteCandidate, updateCandidateStatus,
} from '../api/candidates';
import api from '../api/client';
import type { Candidate } from '../types';
import { format, formatDistanceToNow } from 'date-fns';
import CandidateProfile from '../components/CandidateProfile';

/* ─────────── Status config ─────────────────────────────── */
const S: Record<string, { label: string; color: string; bg: string; border: string; glow: string; dot: string }> = {
  New:       { label: 'New',       color: '#475569', bg: '#f1f5f9',               border: '#e2e8f0',               glow: 'rgba(71,85,105,0.15)',   dot: '#94a3b8' },
  Screening: { label: 'Screening', color: '#0369a1', bg: 'rgba(14,165,233,0.1)',  border: 'rgba(14,165,233,0.25)', glow: 'rgba(14,165,233,0.2)',   dot: '#0ea5e9' },
  Interview: { label: 'Interview', color: '#4f46e5', bg: 'rgba(99,102,241,0.1)', border: 'rgba(99,102,241,0.25)', glow: 'rgba(99,102,241,0.2)',   dot: '#6366f1' },
  Offer:     { label: 'Offer',     color: '#b45309', bg: 'rgba(245,158,11,0.1)', border: 'rgba(245,158,11,0.25)', glow: 'rgba(245,158,11,0.2)',   dot: '#f59e0b' },
  Hired:     { label: 'Hired',     color: '#047857', bg: 'rgba(16,185,129,0.1)', border: 'rgba(16,185,129,0.25)', glow: 'rgba(16,185,129,0.2)',   dot: '#10b981' },
  Rejected:  { label: 'Rejected',  color: '#b91c1c', bg: 'rgba(239,68,68,0.1)',  border: 'rgba(239,68,68,0.25)',  glow: 'rgba(239,68,68,0.2)',    dot: '#ef4444' },
};
const STATUSES = ['All', ...Object.keys(S)];

const AVATAR_GRADS = [
  ['#6366f1','#8b5cf6'], ['#10b981','#14b8a6'], ['#f97316','#ef4444'],
  ['#ec4899','#8b5cf6'], ['#0ea5e9','#6366f1'], ['#f59e0b','#f97316'],
];

function initials(n: string) { return n.split(' ').map(w => w[0]).join('').toUpperCase().slice(0,2); }

interface FormState { name: string; email: string; phone: string; position: string; status: string; resumeUrl: string; }
const BLANK: FormState = { name:'', email:'', phone:'', position:'', status:'New', resumeUrl:'' };

/* ─────────── Component ──────────────────────────────────── */
export default function Candidates() {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [loading, setLoading]       = useState(true);
  const [search, setSearch]         = useState('');
  const [filter, setFilter]         = useState('All');
  const [showModal, setShowModal]   = useState(false);
  const [editId, setEditId]         = useState<number|null>(null);
  const [form, setForm]             = useState<FormState>(BLANK);
  const [saving, setSaving]         = useState(false);
  const [selected, setSelected]     = useState<Set<number>>(new Set());
  const [bulkOpen, setBulkOpen]     = useState(false);
  const [profile, setProfile]       = useState<Candidate|null>(null);
  const [hoveredRow, setHoveredRow] = useState<number|null>(null);

  const load = () => {
    setLoading(true);
    getCandidates(filter === 'All' ? undefined : filter, search || undefined)
      .then(r => setCandidates(r.data))
      .catch((e: unknown) => toast.error((e as Error).message))
      .finally(() => { setLoading(false); setSelected(new Set()); });
  };
  useEffect(() => { load(); }, [filter, search]);

  const openCreate = () => { setForm(BLANK); setEditId(null); setShowModal(true); };
  const openEdit   = (c: Candidate) => { setForm({ name:c.name, email:c.email, phone:c.phone, position:c.position, status:c.status, resumeUrl:c.resumeUrl }); setEditId(c.id); setShowModal(true); };

  const handleSave = async () => {
    if (!form.name.trim() || !form.email.trim()) { toast.error('Name and email required'); return; }
    setSaving(true);
    try {
      editId
        ? await updateCandidate(editId, form)
        : await createCandidate({ name:form.name, email:form.email, phone:form.phone, position:form.position, resumeUrl:form.resumeUrl });
      toast.success(editId ? 'Updated!' : 'Candidate added!');
      setShowModal(false); load();
    } catch (e: unknown) { toast.error((e as Error).message ?? 'Error'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id: number, name: string) => {
    if (!confirm(`Delete ${name}?`)) return;
    try { await deleteCandidate(id); toast.success('Removed'); load(); }
    catch (e: unknown) { toast.error((e as Error).message ?? 'Failed'); }
  };

  const toggleSel  = (id: number) => setSelected(p => { const s = new Set(p); s.has(id) ? s.delete(id) : s.add(id); return s; });
  const toggleAll  = () => setSelected(selected.size === candidates.length ? new Set() : new Set(candidates.map(c=>c.id)));

  const bulkStatus = async (status: string) => {
    try { await api.post('/candidates/bulk-status', { ids: [...selected], status }); toast.success(`${selected.size} → ${status}`); setBulkOpen(false); load(); }
    catch { toast.error('Failed'); }
  };
  const bulkDel = async () => {
    if (!confirm(`Delete ${selected.size}?`)) return;
    try { await api.post('/candidates/bulk-delete', [...selected]); toast.success('Deleted'); load(); }
    catch { toast.error('Failed'); }
  };

  const changeStatus = async (id: number, status: string) => {
    try {
      await updateCandidateStatus(id, status);
      setCandidates(p => p.map(c => c.id===id ? {...c, status: status as Candidate['status']} : c));
      if (profile?.id===id) setProfile(p => p ? {...p, status: status as Candidate['status']} : p);
    } catch { toast.error('Failed'); }
  };

  /* Summary counts */
  const counts = Object.fromEntries(Object.keys(S).map(k => [k, candidates.filter(c=>c.status===k).length]));
  const totalAll = candidates.length;

  return (
    <div style={{ animation: 'fadeIn 0.3s ease' }}>
      <style>{`
        @keyframes fadeIn { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:none} }
        @keyframes spin { to{transform:rotate(360deg)} }
        .cand-row { transition: background 0.12s, box-shadow 0.12s; }
        .cand-row:hover { background: #f8f9ff !important; }
        .act-btn { transition: all 0.14s; }
        .act-btn:hover { transform: scale(1.12) !important; }
        .pill-btn { transition: all 0.14s; }
        .pill-btn:hover { opacity: 0.85; transform: translateY(-1px); }
      `}</style>

      {/* ═══ HERO HEADER ════════════════════════════════════════ */}
      <div style={{
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        borderRadius: 20, padding: '28px 32px', marginBottom: 20,
        position: 'relative', overflow: 'hidden',
        boxShadow: '0 8px 32px rgba(102,126,234,0.35)',
      }}>
        {/* BG decoration */}
        <div style={{ position:'absolute', top:-40, right:-40, width:200, height:200, borderRadius:'50%', background:'rgba(255,255,255,0.06)', pointerEvents:'none' }} />
        <div style={{ position:'absolute', bottom:-60, right:80, width:160, height:160, borderRadius:'50%', background:'rgba(255,255,255,0.04)', pointerEvents:'none' }} />

        <div style={{ position:'relative', zIndex:1, display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:16 }}>
          <div style={{ display:'flex', alignItems:'center', gap:16 }}>
            <div style={{ width:52, height:52, borderRadius:15, background:'rgba(255,255,255,0.2)', display:'flex', alignItems:'center', justifyContent:'center', border:'1px solid rgba(255,255,255,0.3)', backdropFilter:'blur(8px)' }}>
              <Users size={26} color="white" />
            </div>
            <div>
              <h1 style={{ fontSize:24, fontWeight:900, color:'white', margin:0, letterSpacing:-0.6 }}>Candidates</h1>
              <p style={{ fontSize:13, color:'rgba(255,255,255,0.7)', margin:0, marginTop:3 }}>
                {totalAll} total · {counts.Interview || 0} in interview · {counts.Hired || 0} hired
              </p>
            </div>
          </div>
          <div style={{ display:'flex', gap:10 }}>
            <button onClick={() => window.open('http://localhost:5000/api/candidates/export','_blank')}
              style={{ display:'flex', alignItems:'center', gap:6, padding:'10px 16px', borderRadius:11, border:'1px solid rgba(255,255,255,0.3)', background:'rgba(255,255,255,0.15)', color:'white', fontSize:13, fontWeight:600, cursor:'pointer', backdropFilter:'blur(8px)', fontFamily:'inherit', transition:'all 0.15s' }}
              onMouseEnter={e=>e.currentTarget.style.background='rgba(255,255,255,0.25)'}
              onMouseLeave={e=>e.currentTarget.style.background='rgba(255,255,255,0.15)'}>
              <Download size={15}/> Export
            </button>
            <button onClick={openCreate}
              style={{ display:'flex', alignItems:'center', gap:7, padding:'10px 20px', borderRadius:11, border:'none', background:'white', color:'#6366f1', fontSize:13, fontWeight:800, cursor:'pointer', boxShadow:'0 4px 16px rgba(0,0,0,0.15)', fontFamily:'inherit', transition:'all 0.15s' }}
              onMouseEnter={e=>{e.currentTarget.style.transform='translateY(-2px)';e.currentTarget.style.boxShadow='0 8px 24px rgba(0,0,0,0.2)';}}
              onMouseLeave={e=>{e.currentTarget.style.transform='none';e.currentTarget.style.boxShadow='0 4px 16px rgba(0,0,0,0.15)';}}>
              <Plus size={16}/> Add Candidate
            </button>
          </div>
        </div>

        {/* Mini stat chips */}
        <div style={{ position:'relative', zIndex:1, display:'flex', gap:8, marginTop:20, flexWrap:'wrap' }}>
          {Object.entries(counts).map(([status, count]) => (
            <div key={status} onClick={() => setFilter(status)}
              style={{ display:'flex', alignItems:'center', gap:6, padding:'5px 12px', borderRadius:20, background:'rgba(255,255,255,0.15)', border:'1px solid rgba(255,255,255,0.25)', cursor:'pointer', transition:'all 0.15s', backdropFilter:'blur(4px)' }}
              onMouseEnter={e=>e.currentTarget.style.background='rgba(255,255,255,0.25)'}
              onMouseLeave={e=>e.currentTarget.style.background='rgba(255,255,255,0.15)'}>
              <div style={{ width:7, height:7, borderRadius:'50%', background:S[status].dot }} />
              <span style={{ fontSize:11.5, fontWeight:700, color:'rgba(255,255,255,0.9)' }}>{status}</span>
              <span style={{ fontSize:11, fontWeight:800, color:'white' }}>{count}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ═══ SEARCH + FILTER BAR ════════════════════════════════ */}
      <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:16, flexWrap:'wrap' }}>
        {/* Search */}
        <div style={{ position:'relative', flex:1, minWidth:220 }}>
          <Search size={15} style={{ position:'absolute', left:12, top:'50%', transform:'translateY(-50%)', color:'#94a3b8' }} />
          <input value={search} onChange={e=>setSearch(e.target.value)}
            placeholder="Search candidates, positions, emails..."
            style={{ width:'100%', paddingLeft:38, paddingRight:36, height:40, borderRadius:12, border:'1.5px solid #e4e8f0', background:'white', fontSize:13, color:'#0f172a', outline:'none', fontFamily:'inherit', boxShadow:'0 1px 4px rgba(15,23,42,0.06)', transition:'all 0.15s' }}
            onFocus={e=>{e.target.style.borderColor='#6366f1';e.target.style.boxShadow='0 0 0 3px rgba(99,102,241,0.12)';}}
            onBlur={e=>{e.target.style.borderColor='#e4e8f0';e.target.style.boxShadow='0 1px 4px rgba(15,23,42,0.06)';}}
          />
          {search && <button onClick={()=>setSearch('')} style={{ position:'absolute', right:10, top:'50%', transform:'translateY(-50%)', background:'none', border:'none', cursor:'pointer', color:'#94a3b8', display:'flex' }}><X size={14}/></button>}
        </div>

        {/* Status filter pills */}
        <div style={{ display:'flex', gap:4, flexWrap:'wrap' }}>
          {STATUSES.map(s => {
            const isAll = s==='All';
            const active = filter===s;
            const cfg = S[s];
            return (
              <button key={s} className="pill-btn" onClick={()=>setFilter(s)}
                style={{
                  padding:'7px 14px', borderRadius:10, fontSize:12, fontWeight:700,
                  cursor:'pointer', fontFamily:'inherit', border:'1.5px solid',
                  background: active ? (isAll ? 'linear-gradient(135deg,#667eea,#764ba2)' : cfg.bg) : 'white',
                  borderColor: active ? (isAll ? 'transparent' : cfg.border) : '#e4e8f0',
                  color: active ? (isAll ? 'white' : cfg.color) : '#94a3b8',
                  boxShadow: active ? (isAll ? '0 4px 12px rgba(102,126,234,0.35)' : `0 2px 8px ${cfg.glow}`) : '0 1px 3px rgba(15,23,42,0.05)',
                }}>
                {s}
              </button>
            );
          })}
        </div>

        <button style={{ width:40, height:40, borderRadius:12, border:'1.5px solid #e4e8f0', background:'white', display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', color:'#94a3b8', flexShrink:0, boxShadow:'0 1px 4px rgba(15,23,42,0.06)' }}>
          <SlidersHorizontal size={16}/>
        </button>
      </div>

      {/* ═══ BULK BAR ═══════════════════════════════════════════ */}
      {selected.size > 0 && (
        <div style={{ display:'flex', alignItems:'center', gap:10, padding:'10px 16px', background:'linear-gradient(135deg,rgba(99,102,241,0.08),rgba(139,92,246,0.06))', border:'1.5px solid rgba(99,102,241,0.2)', borderRadius:14, marginBottom:14, flexWrap:'wrap' }}>
          <div style={{ display:'flex', alignItems:'center', gap:8 }}>
            <div style={{ width:26, height:26, borderRadius:8, background:'linear-gradient(135deg,#6366f1,#8b5cf6)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:12, fontWeight:800, color:'white' }}>{selected.size}</div>
            <span style={{ fontSize:13, fontWeight:600, color:'#4f46e5' }}>selected</span>
          </div>
          <div style={{ position:'relative' }}>
            <button onClick={()=>setBulkOpen(o=>!o)}
              style={{ padding:'6px 13px', borderRadius:9, border:'1.5px solid rgba(99,102,241,0.3)', background:'white', color:'#6366f1', fontSize:12, fontWeight:700, cursor:'pointer', display:'flex', alignItems:'center', gap:5, fontFamily:'inherit', boxShadow:'0 1px 4px rgba(99,102,241,0.15)' }}>
              Move to <ChevronDown size={12}/>
            </button>
            {bulkOpen && (
              <div style={{ position:'absolute', top:'110%', left:0, zIndex:50, background:'white', border:'1px solid #e4e8f0', borderRadius:14, padding:6, minWidth:170, boxShadow:'0 12px 40px rgba(15,23,42,0.12)', marginTop:4 }}>
                {Object.entries(S).map(([s, cfg]) => (
                  <button key={s} onClick={()=>bulkStatus(s)}
                    style={{ display:'flex', alignItems:'center', gap:9, width:'100%', padding:'8px 12px', background:'none', border:'none', cursor:'pointer', fontSize:13, color:cfg.color, borderRadius:9, fontWeight:600, fontFamily:'inherit', transition:'background 0.12s' }}
                    onMouseEnter={e=>e.currentTarget.style.background=cfg.bg}
                    onMouseLeave={e=>e.currentTarget.style.background='none'}>
                    <div style={{ width:8, height:8, borderRadius:'50%', background:cfg.dot }}/>
                    {s}
                  </button>
                ))}
              </div>
            )}
          </div>
          <button onClick={bulkDel}
            style={{ padding:'6px 13px', borderRadius:9, border:'1.5px solid rgba(239,68,68,0.25)', background:'rgba(239,68,68,0.06)', color:'#dc2626', fontSize:12, fontWeight:700, cursor:'pointer', display:'flex', alignItems:'center', gap:5, fontFamily:'inherit' }}>
            <Trash2 size={13}/> Delete
          </button>
          <button onClick={()=>setSelected(new Set())}
            style={{ padding:'6px 10px', borderRadius:9, border:'1px solid #e4e8f0', background:'white', color:'#94a3b8', fontSize:12, cursor:'pointer', fontFamily:'inherit' }}>
            Clear
          </button>
        </div>
      )}

      {/* ═══ TABLE ══════════════════════════════════════════════ */}
      <div style={{ background:'white', borderRadius:18, border:'1.5px solid #e4e8f0', overflow:'hidden', boxShadow:'0 4px 24px rgba(15,23,42,0.07)' }}>
        {loading ? (
          <div style={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', padding:60, gap:14 }}>
            <div style={{ width:36, height:36, border:'3px solid #e4e8f0', borderTopColor:'#6366f1', borderRadius:'50%', animation:'spin 0.7s linear infinite' }}/>
            <span style={{ fontSize:13, color:'#94a3b8' }}>Loading candidates...</span>
          </div>
        ) : candidates.length === 0 ? (
          <div style={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', padding:'64px 20px', gap:14 }}>
            <div style={{ width:72, height:72, borderRadius:20, background:'linear-gradient(135deg,rgba(99,102,241,0.1),rgba(139,92,246,0.08))', display:'flex', alignItems:'center', justifyContent:'center', border:'1.5px solid rgba(99,102,241,0.15)' }}>
              <Users size={32} style={{ color:'#6366f1', opacity:0.7 }}/>
            </div>
            <div>
              <div style={{ fontSize:17, fontWeight:800, color:'#0f172a', textAlign:'center' }}>No candidates found</div>
              <div style={{ fontSize:13, color:'#94a3b8', textAlign:'center', marginTop:4 }}>
                {filter !== 'All' ? `No candidates in "${filter}" stage` : 'Start by adding your first candidate'}
              </div>
            </div>
            <button onClick={openCreate}
              style={{ padding:'10px 22px', borderRadius:12, border:'none', background:'linear-gradient(135deg,#667eea,#764ba2)', color:'white', fontSize:13, fontWeight:700, cursor:'pointer', boxShadow:'0 4px 14px rgba(102,126,234,0.4)', fontFamily:'inherit', marginTop:4 }}>
              + Add Candidate
            </button>
          </div>
        ) : (
          <>
            {/* Header */}
            <div style={{ display:'grid', gridTemplateColumns:'48px 2.5fr 1.5fr 1fr 1.2fr 80px 120px', background:'#f8f9ff', borderBottom:'2px solid #e8eaf6', padding:'0 8px' }}>
              {/* Checkbox */}
              <div style={{ display:'flex', alignItems:'center', justifyContent:'center', padding:'13px 0' }}>
                <div style={{ cursor:'pointer' }} onClick={toggleAll}>
                  {selected.size===candidates.length && candidates.length>0
                    ? <SquareCheck size={16} style={{color:'#6366f1'}}/>
                    : <Square size={16} style={{color:'#cbd5e1'}}/>}
                </div>
              </div>
              {['CANDIDATE','POSITION','APPLIED','STATUS','ROUNDS','ACTIONS'].map(h => (
                <div key={h} style={{ padding:'13px 12px', fontSize:10.5, fontWeight:800, letterSpacing:1, textTransform:'uppercase', color:'#94a3b8' }}>{h}</div>
              ))}
            </div>

            {/* Rows */}
            {candidates.map((c, i) => {
              const cfg = S[c.status] ?? S.New;
              const isSel = selected.has(c.id);
              const isHov = hoveredRow===c.id;
              const [g1,g2] = AVATAR_GRADS[i%AVATAR_GRADS.length];
              return (
                <div key={c.id} className="cand-row"
                  style={{
                    display:'grid', gridTemplateColumns:'48px 2.5fr 1.5fr 1fr 1.2fr 80px 120px',
                    padding:'0 8px',
                    borderBottom: i<candidates.length-1 ? '1px solid #f1f5f9' : 'none',
                    background: isSel ? 'rgba(99,102,241,0.04)' : isHov ? '#f8f9ff' : 'white',
                    cursor:'default',
                  }}
                  onMouseEnter={()=>setHoveredRow(c.id)}
                  onMouseLeave={()=>setHoveredRow(null)}
                >
                  {/* Checkbox */}
                  <div style={{ display:'flex', alignItems:'center', justifyContent:'center' }}>
                    <div style={{ cursor:'pointer' }} onClick={()=>toggleSel(c.id)}>
                      {isSel
                        ? <SquareCheck size={16} style={{color:'#6366f1'}}/>
                        : <Square size={16} style={{color:'#cbd5e1'}}/>}
                    </div>
                  </div>

                  {/* Candidate */}
                  <div style={{ display:'flex', alignItems:'center', gap:12, padding:'14px 12px' }}>
                    {/* Avatar with gradient ring on hover */}
                    <div style={{ position:'relative', flexShrink:0 }}>
                      <div style={{
                        width:40, height:40, borderRadius:12,
                        background:`linear-gradient(135deg,${g1},${g2})`,
                        display:'flex', alignItems:'center', justifyContent:'center',
                        fontSize:13, fontWeight:800, color:'white',
                        boxShadow: isHov ? `0 4px 14px ${g1}60` : '0 2px 6px rgba(0,0,0,0.1)',
                        transition:'box-shadow 0.2s',
                      }}>
                        {initials(c.name)}
                      </div>
                      {c.status==='Hired' && (
                        <div style={{ position:'absolute', bottom:-2, right:-2, width:14, height:14, borderRadius:'50%', background:'#10b981', border:'2px solid white', display:'flex', alignItems:'center', justifyContent:'center' }}>
                          <CircleCheckBig size={8} color="white"/>
                        </div>
                      )}
                    </div>
                    <div style={{ minWidth:0 }}>
                      <div style={{ fontSize:14, fontWeight:700, color:'#0f172a', letterSpacing:-0.2, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{c.name}</div>
                      <div style={{ display:'flex', alignItems:'center', gap:4, marginTop:2 }}>
                        <Mail size={10} style={{ color:'#cbd5e1', flexShrink:0 }}/>
                        <span style={{ fontSize:11.5, color:'#94a3b8', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{c.email}</span>
                      </div>
                    </div>
                  </div>

                  {/* Position */}
                  <div style={{ display:'flex', alignItems:'center', padding:'14px 12px' }}>
                    <div>
                      <div style={{ display:'flex', alignItems:'center', gap:5 }}>
                        <Briefcase size={12} style={{ color:'#cbd5e1', flexShrink:0 }}/>
                        <span style={{ fontSize:13, fontWeight:600, color:'#334155', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', maxWidth:160 }}>{c.position || '—'}</span>
                      </div>
                    </div>
                  </div>

                  {/* Applied */}
                  <div style={{ display:'flex', flexDirection:'column', justifyContent:'center', padding:'14px 12px' }}>
                    <div style={{ display:'flex', alignItems:'center', gap:5 }}>
                      <CalendarDays size={11} style={{ color:'#cbd5e1' }}/>
                      <span style={{ fontSize:12, color:'#64748b', fontWeight:500 }}>{format(new Date(c.appliedDate),'dd MMM yy')}</span>
                    </div>
                    <span style={{ fontSize:10.5, color:'#cbd5e1', marginTop:1, paddingLeft:16 }}>
                      {formatDistanceToNow(new Date(c.appliedDate), { addSuffix:true })}
                    </span>
                  </div>

                  {/* Status pill select */}
                  <div style={{ display:'flex', alignItems:'center', padding:'14px 12px' }}>
                    <div style={{ position:'relative', display:'inline-flex', alignItems:'center' }}>
                      {/* Dot indicator */}
                      <div style={{ position:'absolute', left:9, top:'50%', transform:'translateY(-50%)', width:7, height:7, borderRadius:'50%', background:cfg.dot, zIndex:1, pointerEvents:'none' }}/>
                      <select value={c.status} onChange={e=>changeStatus(c.id,e.target.value)}
                        style={{
                          appearance:'none', WebkitAppearance:'none',
                          paddingLeft:22, paddingRight:24, paddingTop:5, paddingBottom:5,
                          borderRadius:20, fontSize:12, fontWeight:700,
                          cursor:'pointer', outline:'none', fontFamily:'inherit',
                          background: cfg.bg, color: cfg.color,
                          border: `1.5px solid ${cfg.border}`,
                          boxShadow: `0 2px 8px ${cfg.glow}`,
                          transition:'all 0.15s',
                        }}>
                        {Object.keys(S).map(s=><option key={s} value={s}>{s}</option>)}
                      </select>
                      <ChevronDown size={11} style={{ position:'absolute', right:8, top:'50%', transform:'translateY(-50%)', pointerEvents:'none', color:cfg.color }}/>
                    </div>
                  </div>

                  {/* Interviews count */}
                  <div style={{ display:'flex', alignItems:'center', justifyContent:'center', padding:'14px 12px' }}>
                    <div style={{
                      width:32, height:32, borderRadius:10,
                      background: c.interviewCount>0 ? 'rgba(99,102,241,0.08)' : '#f8f9ff',
                      border: `1.5px solid ${c.interviewCount>0 ? 'rgba(99,102,241,0.2)' : '#e4e8f0'}`,
                      display:'flex', alignItems:'center', justifyContent:'center',
                      flexDirection:'column', gap:0,
                    }}>
                      <span style={{ fontSize:13, fontWeight:800, color: c.interviewCount>0 ? '#6366f1' : '#94a3b8', lineHeight:1 }}>{c.interviewCount}</span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:5, padding:'14px 8px' }}>
                    {[
                      { icon:Eye,     color:'#6366f1', bg:'rgba(99,102,241,0.08)',  border:'rgba(99,102,241,0.2)', title:'View',   action:()=>setProfile(c) },
                      { icon:PenLine, color:'#f59e0b', bg:'rgba(245,158,11,0.08)',  border:'rgba(245,158,11,0.2)', title:'Edit',   action:()=>openEdit(c) },
                      { icon:Trash2,  color:'#ef4444', bg:'rgba(239,68,68,0.08)',   border:'rgba(239,68,68,0.2)', title:'Delete', action:()=>handleDelete(c.id,c.name) },
                    ].map(({ icon:Icon, color, bg, border, title, action }) => (
                      <button key={title} className="act-btn" title={title} onClick={action}
                        style={{ width:30, height:30, borderRadius:9, border:`1.5px solid ${isHov ? border : '#e4e8f0'}`, background: isHov ? bg : 'white', color: isHov ? color : '#94a3b8', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', boxShadow: isHov ? `0 2px 8px ${bg}` : 'none', transition:'all 0.15s' }}>
                        <Icon size={13}/>
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}

            {/* Footer */}
            <div style={{ padding:'12px 20px', borderTop:'1px solid #f1f5f9', display:'flex', alignItems:'center', justifyContent:'space-between', background:'#fafbff' }}>
              <span style={{ fontSize:12.5, color:'#94a3b8' }}>
                <strong style={{ color:'#475569' }}>{candidates.length}</strong> candidates
                {filter!=='All' && <> · filtered by <strong style={{ color:S[filter]?.color }}>{filter}</strong></>}
              </span>
              <div style={{ display:'flex', gap:6, flexWrap:'wrap' }}>
                {Object.entries(S).map(([s,cfg]) => counts[s] > 0 ? (
                  <span key={s} onClick={()=>setFilter(s)}
                    style={{ padding:'3px 10px', borderRadius:20, fontSize:11, fontWeight:700, background:cfg.bg, color:cfg.color, border:`1px solid ${cfg.border}`, cursor:'pointer', transition:'all 0.12s' }}>
                    {s} · {counts[s]}
                  </span>
                ) : null)}
              </div>
            </div>
          </>
        )}
      </div>

      {/* ═══ ADD/EDIT MODAL ═════════════════════════════════════ */}
      {showModal && (
        <div style={{ position:'fixed', inset:0, background:'rgba(15,23,42,0.5)', backdropFilter:'blur(8px)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:1000, padding:20 }}
          onClick={()=>setShowModal(false)}>
          <div style={{ background:'white', borderRadius:22, width:'100%', maxWidth:530, maxHeight:'90vh', overflowY:'auto', boxShadow:'0 24px 80px rgba(15,23,42,0.2)' }}
            onClick={e=>e.stopPropagation()}>

            {/* Modal header */}
            <div style={{ padding:'22px 26px 18px', borderBottom:'1px solid #f1f5f9', background:'linear-gradient(135deg,#f8f9ff,#f0f0ff)', borderRadius:'22px 22px 0 0', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
              <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                <div style={{ width:40, height:40, borderRadius:12, background:'linear-gradient(135deg,#667eea,#764ba2)', display:'flex', alignItems:'center', justifyContent:'center' }}>
                  <UserRound size={20} color="white"/>
                </div>
                <div>
                  <div style={{ fontSize:17, fontWeight:800, color:'#0f172a' }}>{editId ? 'Edit Candidate' : 'New Candidate'}</div>
                  <div style={{ fontSize:11.5, color:'#94a3b8' }}>{editId ? 'Update details below' : 'Fill in the information below'}</div>
                </div>
              </div>
              <button onClick={()=>setShowModal(false)}
                style={{ width:32, height:32, borderRadius:9, background:'#f1f5f9', border:'none', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', color:'#64748b', transition:'all 0.15s' }}
                onMouseEnter={e=>{e.currentTarget.style.background='rgba(239,68,68,0.1)';e.currentTarget.style.color='#ef4444';}}
                onMouseLeave={e=>{e.currentTarget.style.background='#f1f5f9';e.currentTarget.style.color='#64748b';}}>
                <X size={15}/>
              </button>
            </div>

            {/* Modal body */}
            <div style={{ padding:26, display:'flex', flexDirection:'column', gap:16 }}>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>
                {[
                  { field:'name',  label:'Full Name *',  ph:'Anjali Verma',      icon:UserRound  },
                  { field:'email', label:'Email *',      ph:'anjali@gmail.com',  icon:Mail, type:'email' },
                  { field:'phone', label:'Phone',        ph:'9876543210',        icon:Phone      },
                  { field:'position',label:'Position',  ph:'Software Engineer', icon:Briefcase  },
                ].map(({ field, label, ph, icon:Icon, type }) => (
                  <div key={field}>
                    <label style={{ fontSize:12, fontWeight:600, color:'#475569', display:'flex', alignItems:'center', gap:5, marginBottom:7 }}>
                      <Icon size={12} style={{ color:'#94a3b8' }}/> {label}
                    </label>
                    <input type={type ?? 'text'} placeholder={ph}
                      value={(form as Record<string,string>)[field]}
                      onChange={e=>setForm(f=>({...f,[field]:e.target.value}))}
                      className="form-input"
                    />
                  </div>
                ))}
              </div>

              {editId && (
                <div>
                  <label style={{ fontSize:12, fontWeight:600, color:'#475569', display:'block', marginBottom:7 }}>Status</label>
                  <div style={{ display:'flex', gap:7, flexWrap:'wrap' }}>
                    {Object.entries(S).map(([s,cfg]) => (
                      <button key={s} onClick={()=>setForm(f=>({...f,status:s}))}
                        style={{ padding:'6px 14px', borderRadius:20, fontSize:12, fontWeight:700, cursor:'pointer', border:`1.5px solid ${form.status===s ? cfg.border : '#e4e8f0'}`, background:form.status===s ? cfg.bg : 'white', color:form.status===s ? cfg.color : '#94a3b8', transition:'all 0.12s', fontFamily:'inherit' }}>
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <label style={{ fontSize:12, fontWeight:600, color:'#475569', display:'flex', alignItems:'center', gap:5, marginBottom:7 }}>
                  <FileText size={12} style={{ color:'#94a3b8' }}/> Resume URL
                </label>
                <input placeholder="https://..." value={form.resumeUrl} onChange={e=>setForm(f=>({...f,resumeUrl:e.target.value}))} className="form-input"/>
              </div>
            </div>

            {/* Modal footer */}
            <div style={{ padding:'16px 26px', borderTop:'1px solid #f1f5f9', display:'flex', justifyContent:'flex-end', gap:10, background:'#fafbff', borderRadius:'0 0 22px 22px' }}>
              <button onClick={()=>setShowModal(false)}
                style={{ padding:'10px 20px', borderRadius:11, border:'1.5px solid #e4e8f0', background:'white', color:'#64748b', fontSize:13, fontWeight:600, cursor:'pointer', fontFamily:'inherit' }}>
                Cancel
              </button>
              <button onClick={handleSave} disabled={saving}
                style={{ padding:'10px 24px', borderRadius:11, border:'none', background:'linear-gradient(135deg,#667eea,#764ba2)', color:'white', fontSize:13, fontWeight:800, cursor:saving?'not-allowed':'pointer', boxShadow:saving?'none':'0 4px 16px rgba(102,126,234,0.4)', fontFamily:'inherit', opacity:saving?0.7:1, transition:'all 0.15s' }}>
                {saving ? 'Saving...' : editId ? '✓ Update' : '+ Add Candidate'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Profile modal */}
      {profile && (
        <CandidateProfile candidate={profile} onClose={()=>setProfile(null)} onStatusChange={changeStatus}/>
      )}
    </div>
  );
}
