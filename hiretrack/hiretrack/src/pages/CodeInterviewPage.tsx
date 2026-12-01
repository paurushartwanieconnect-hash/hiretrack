import { useEffect, useRef, useState } from 'react';
import Editor from '@monaco-editor/react';
import {
  Plus, Play, Save, X, Maximize2, Minimize2,
  Terminal as TerminalIcon, CircleCheckBig, Clock, UsersRound,
  CodeXml, Trash2, Eye, Award, ChevronDown, ChevronUp,
  FileCode2, Zap, BookOpen, SquareTerminal, Sparkles,
  RotateCcw, Copy, Download,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import {
  getCodeInterviews, createCodeInterview,
  updateCodeInterview, deleteCodeInterview,
} from '../api/codeInterviews';
import { getCandidates } from '../api/candidates';
import type { CodeInterview, Candidate, LANGUAGE_TEMPLATES } from '../types';
import { LANGUAGE_TEMPLATES as LANG_TEMPLATES } from '../types';

type LangKey = keyof typeof LANG_TEMPLATES;

/* ── Language colors ─────────────────────────────── */
const LANG_COLORS: Record<string, { color: string; bg: string; label: string }> = {
  javascript: { color: '#f7df1e', bg: 'rgba(247,223,30,0.12)', label: 'JavaScript' },
  typescript: { color: '#3b82f6', bg: 'rgba(59,130,246,0.12)', label: 'TypeScript' },
  python:     { color: '#3776ab', bg: 'rgba(55,118,171,0.12)', label: 'Python'     },
  java:       { color: '#f97316', bg: 'rgba(249,115,22,0.12)', label: 'Java'       },
  csharp:     { color: '#a855f7', bg: 'rgba(168,85,247,0.12)', label: 'C#'         },
  cpp:        { color: '#06b6d4', bg: 'rgba(6,182,212,0.12)',  label: 'C++'        },
};

/* ── Status config ───────────────────────────────── */
const STATUS_CFG: Record<string, { color: string; bg: string; dot: string }> = {
  Pending:    { color: '#94a3b8', bg: 'rgba(148,163,184,0.1)', dot: '#94a3b8' },
  InProgress: { color: '#3b82f6', bg: 'rgba(59,130,246,0.1)',  dot: '#3b82f6' },
  Completed:  { color: '#10b981', bg: 'rgba(16,185,129,0.1)',  dot: '#10b981' },
};

const TEMPLATES = [
  { title: 'Two Sum',         lang: 'javascript', desc: 'Given an array and target, return indices of two numbers that add up to target.',     difficulty: 'Easy',   color: '#10b981' },
  { title: 'Reverse String',  lang: 'python',     desc: 'Write a function that reverses a string in-place.',                                   difficulty: 'Easy',   color: '#10b981' },
  { title: 'Fibonacci',       lang: 'javascript', desc: 'Return the nth Fibonacci number efficiently.',                                         difficulty: 'Easy',   color: '#10b981' },
  { title: 'Binary Search',   lang: 'typescript', desc: 'Implement binary search on a sorted array.',                                           difficulty: 'Medium', color: '#f59e0b' },
  { title: 'LRU Cache',       lang: 'java',       desc: 'Design and implement an LRU (Least Recently Used) cache.',                             difficulty: 'Hard',   color: '#ef4444' },
];

function initials(n: string) { return n.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2); }

const AVATAR_GRADS = [
  'linear-gradient(135deg,#6366f1,#8b5cf6)',
  'linear-gradient(135deg,#10b981,#14b8a6)',
  'linear-gradient(135deg,#f97316,#ef4444)',
  'linear-gradient(135deg,#ec4899,#8b5cf6)',
  'linear-gradient(135deg,#0ea5e9,#6366f1)',
];

interface OutputLine { text: string; type: 'info'|'success'|'error'|'warn' }

/* ═══════════════════════════════════════════════════
   MAIN COMPONENT
═══════════════════════════════════════════════════ */
export default function CodeInterviewPage() {
  const [sessions, setSessions]     = useState<CodeInterview[]>([]);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [active, setActive]         = useState<CodeInterview|null>(null);
  const [loading, setLoading]       = useState(true);
  const [showNew, setShowNew]       = useState(false);
  const [currentCode, setCurrentCode] = useState('');
  const [showSolution, setShowSolution] = useState(false);
  const [outputLines, setOutputLines]   = useState<OutputLine[]>([]);
  const [outputOpen, setOutputOpen]     = useState(true);
  const [outputFull, setOutputFull]     = useState(false);
  const [running, setRunning]       = useState(false);
  const [saving, setSaving]         = useState(false);
  const [scoreModal, setScoreModal] = useState(false);
  const [scoreForm, setScoreForm]   = useState({ score: 70, notes: '' });
  const [copied, setCopied]         = useState(false);
  const outputRef = useRef<HTMLDivElement>(null);

  const [newForm, setNewForm] = useState({
    candidateId: 0, title: '', description: '',
    language: 'javascript' as LangKey, starterCode: '', solutionCode: '',
  });

  const load = () => {
    setLoading(true);
    Promise.all([getCodeInterviews(), getCandidates()])
      .then(([ci, ca]) => {
        setSessions(ci.data);
        setCandidates(ca.data);
        if (!active && ci.data.length > 0) {
          const first = ci.data[0];
          setActive(first);
          setCurrentCode(first.candidateCode ?? first.starterCode);
        }
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);
  useEffect(() => { if (outputRef.current) outputRef.current.scrollTop = outputRef.current.scrollHeight; }, [outputLines]);

  const selectSession = (s: CodeInterview) => {
    setActive(s); setCurrentCode(s.candidateCode ?? s.starterCode);
    setShowSolution(false); setOutputLines([]);
  };

  /* ── RUN ── */
  const runCode = () => {
    if (!active) return;
    setRunning(true); setOutputOpen(true); setOutputLines([]);
    const add = (text: string, type: OutputLine['type'] = 'info') =>
      setOutputLines(p => [...p, { text, type }]);
    setTimeout(() => {
      add(`▶  ${LANG_COLORS[active.language]?.label ?? active.language} · "${active.title}"`, 'info');
      add('', 'info');
      if (active.language === 'javascript' || active.language === 'typescript') {
        const logs: string[] = [];
        const fc = {
          log:   (...a: unknown[]) => logs.push(a.map(x => typeof x === 'object' ? JSON.stringify(x) : String(x)).join(' ')),
          error: (...a: unknown[]) => logs.push('ERROR: ' + a.join(' ')),
          warn:  (...a: unknown[]) => logs.push('WARN:  ' + a.join(' ')),
        };
        try {
          // eslint-disable-next-line no-new-func
          new Function('console', currentCode)(fc);
          if (!logs.length) add('(no console output)', 'warn');
          else logs.forEach(l => add(l, 'success'));
          add('', 'info');
          add('✓  Execution completed successfully', 'success');
        } catch (e: unknown) {
          add(`✗  ${e instanceof Error ? e.message : String(e)}`, 'error');
        }
      } else {
        add('⚡ Code captured (live execution requires backend runner)', 'warn');
        add('✓  Code saved successfully', 'success');
      }
      setRunning(false);
    }, 700);
  };

  /* ── SAVE ── */
  const saveCode = async () => {
    if (!active) return;
    setSaving(true);
    try {
      await updateCodeInterview(active.id, {
        candidateCode: currentCode,
        status: active.status === 'Pending' ? 'InProgress' : active.status,
      });
      setSessions(p => p.map(s => s.id === active.id ? { ...s, candidateCode: currentCode, status: s.status === 'Pending' ? 'InProgress' : s.status } : s));
      setActive(a => a ? { ...a, candidateCode: currentCode, status: a.status === 'Pending' ? 'InProgress' : a.status } : a);
      toast.success('Code saved!');
    } catch { toast.error('Save failed'); }
    finally { setSaving(false); }
  };

  /* ── CREATE ── */
  const handleCreate = async () => {
    if (!newForm.candidateId || !newForm.title) { toast.error('Select candidate and add title'); return; }
    try {
      const res = await createCodeInterview({ ...newForm, starterCode: newForm.starterCode || LANG_TEMPLATES[newForm.language]?.starter || '' });
      toast.success('Session created!');
      setShowNew(false); load();
      setActive(res.data); setCurrentCode(res.data.starterCode);
    } catch { toast.error('Failed'); }
  };

  /* ── SCORE ── */
  const handleScore = async () => {
    if (!active) return;
    try {
      await updateCodeInterview(active.id, { status: 'Completed', score: scoreForm.score, notes: scoreForm.notes });
      setScoreModal(false); toast.success('Completed!'); load();
    } catch { toast.error('Failed'); }
  };

  /* ── DELETE ── */
  const handleDelete = async (id: number) => {
    if (!confirm('Delete session?')) return;
    try {
      await deleteCodeInterview(id);
      if (active?.id === id) { setActive(null); setCurrentCode(''); }
      load(); toast.success('Deleted');
    } catch { toast.error('Failed'); }
  };

  /* ── COPY ── */
  const copyCode = () => {
    navigator.clipboard.writeText(currentCode);
    setCopied(true); setTimeout(() => setCopied(false), 1500);
    toast.success('Copied!');
  };

  /* ── KEYBOARD ── */
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if ((e.ctrlKey||e.metaKey) && e.key==='s') { e.preventDefault(); saveCode(); }
      if ((e.ctrlKey||e.metaKey) && e.key==='Enter') { e.preventDefault(); runCode(); }
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [active, currentCode]);

  if (loading) return (
    <div style={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', height:'calc(100vh - 130px)', gap:16 }}>
      <div style={{ width:48, height:48, borderRadius:14, background:'linear-gradient(135deg,#667eea,#764ba2)', display:'flex', alignItems:'center', justifyContent:'center', boxShadow:'0 8px 24px rgba(102,126,234,0.4)', animation:'pulse 2s infinite' }}>
        <SquareTerminal size={24} color="white"/>
      </div>
      <div style={{ fontSize:15, fontWeight:700, color:'#0f172a' }}>Loading IDE...</div>
      <style>{`@keyframes pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.08)}}`}</style>
    </div>
  );

  const lang = LANG_COLORS[active?.language ?? ''] ?? { color:'#94a3b8', bg:'rgba(148,163,184,0.1)', label:'Code' };
  const statusCfg = STATUS_CFG[active?.status ?? 'Pending'] ?? STATUS_CFG.Pending;

  /* ══════════════════════ RENDER ══════════════════════ */
  return (
    <div style={{ display:'flex', flexDirection:'column', height:'calc(100vh - 70px)', margin:'-28px', overflow:'hidden', fontFamily:'inherit' }}>
      <style>{`
        @keyframes spin    { to{transform:rotate(360deg)} }
        @keyframes fadeIn  { from{opacity:0;transform:translateY(6px)} to{opacity:1;transform:none} }
        @keyframes blink   { 0%,100%{opacity:1} 50%{opacity:0} }
        .ide-tab { transition:all 0.15s; cursor:pointer; }
        .ide-tab:hover { background:rgba(255,255,255,0.06) !important; }
        .sess-item { transition:all 0.14s; cursor:pointer; }
        .sess-item:hover { background:rgba(99,102,241,0.08) !important; }
        .tpl-btn { transition:all 0.14s; cursor:pointer; }
        .tpl-btn:hover { background:#f8f9ff !important; transform:translateY(-1px); }
      `}</style>

      {/* ═══ TOP TOOLBAR ════════════════════════════════ */}
      <div style={{ background:'white', borderBottom:'1.5px solid #e4e8f0', display:'flex', alignItems:'center', justifyContent:'space-between', padding:'0 16px', height:52, flexShrink:0, boxShadow:'0 2px 8px rgba(15,23,42,0.06)' }}>
        {/* Left: brand + session tabs */}
        <div style={{ display:'flex', alignItems:'center', gap:12, height:'100%' }}>
          <div style={{ display:'flex', alignItems:'center', gap:8, paddingRight:12, borderRight:'1.5px solid #e4e8f0' }}>
            <div style={{ width:30, height:30, borderRadius:9, background:'linear-gradient(135deg,#667eea,#764ba2)', display:'flex', alignItems:'center', justifyContent:'center', boxShadow:'0 3px 10px rgba(102,126,234,0.35)' }}>
              <SquareTerminal size={16} color="white" strokeWidth={2}/>
            </div>
            <span style={{ fontSize:14, fontWeight:800, color:'#0f172a', letterSpacing:-0.3 }}>Code IDE</span>
          </div>

          {/* Session tabs */}
          <div style={{ display:'flex', alignItems:'center', gap:2, height:'100%' }}>
            {sessions.slice(0,5).map((s, i) => {
              const isActive = active?.id===s.id;
              const lc = LANG_COLORS[s.language] ?? LANG_COLORS.javascript;
              return (
                <button key={s.id} className="ide-tab" onClick={()=>selectSession(s)}
                  style={{ height:38, padding:'0 14px', border:'none', borderRadius:9, display:'flex', alignItems:'center', gap:7, fontSize:12.5, fontWeight:isActive?700:500, background:isActive?'#f0f0ff':'transparent', color:isActive?'#4f46e5':'#64748b', boxShadow:isActive?'0 2px 8px rgba(99,102,241,0.15)':' none', whiteSpace:'nowrap' }}>
                  <div style={{ width:7, height:7, borderRadius:'50%', background:lc.color, flexShrink:0 }}/>
                  {s.title.length>16 ? s.title.slice(0,14)+'…' : s.title}
                  {isActive && s.status==='InProgress' && <div style={{ width:6, height:6, borderRadius:'50%', background:'#f59e0b', animation:'blink 1.5s infinite' }}/>}
                </button>
              );
            })}
            <button onClick={()=>{ setNewForm({ candidateId:candidates[0]?.id??0, title:'', description:'', language:'javascript', starterCode:'', solutionCode:'' }); setShowNew(true); }}
              style={{ height:36, padding:'0 12px', border:'1.5px dashed #d0d7e8', borderRadius:9, background:'transparent', color:'#94a3b8', fontSize:12, fontWeight:600, cursor:'pointer', display:'flex', alignItems:'center', gap:5, transition:'all 0.14s' }}
              onMouseEnter={e=>{e.currentTarget.style.borderColor='#6366f1';e.currentTarget.style.color='#6366f1';}}
              onMouseLeave={e=>{e.currentTarget.style.borderColor='#d0d7e8';e.currentTarget.style.color='#94a3b8';}}>
              <Plus size={13}/> New
            </button>
          </div>
        </div>

        {/* Right: controls */}
        <div style={{ display:'flex', alignItems:'center', gap:8 }}>
          {active && (
            <>
              {/* Lang badge */}
              <div style={{ padding:'4px 10px', borderRadius:8, background:lang.bg, color:lang.color, fontSize:11.5, fontWeight:700, border:`1px solid ${lang.color}30` }}>
                {lang.label}
              </div>
              {/* Status */}
              <div style={{ display:'flex', alignItems:'center', gap:5, padding:'4px 10px', borderRadius:8, background:statusCfg.bg, color:statusCfg.color, fontSize:11.5, fontWeight:700 }}>
                <div style={{ width:6, height:6, borderRadius:'50%', background:statusCfg.dot, animation:active.status==='InProgress'?'blink 1.5s infinite':undefined }}/>
                {active.status}
              </div>
              {active.score!=null && (
                <div style={{ display:'flex', alignItems:'center', gap:4, padding:'4px 10px', borderRadius:8, background:'rgba(16,185,129,0.1)', color:'#059669', fontSize:12, fontWeight:800 }}>
                  <Award size={13}/> {active.score}/100
                </div>
              )}
            </>
          )}

          {/* Copy */}
          <button title="Copy code (Ctrl+C)" onClick={copyCode} disabled={!active}
            style={{ height:34, padding:'0 12px', borderRadius:9, border:'1.5px solid #e4e8f0', background:'white', color: copied?'#10b981':'#64748b', fontSize:12, fontWeight:600, cursor:'pointer', display:'flex', alignItems:'center', gap:5, boxShadow:'0 1px 4px rgba(15,23,42,0.06)', transition:'all 0.15s' }}>
            <Copy size={13}/> {copied?'Copied!':'Copy'}
          </button>

          {/* Reset */}
          <button title="Reset to starter code" onClick={()=>{ if(active){ setCurrentCode(active.starterCode); toast('Reset to starter code'); }}} disabled={!active}
            style={{ height:34, width:34, borderRadius:9, border:'1.5px solid #e4e8f0', background:'white', color:'#64748b', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', boxShadow:'0 1px 4px rgba(15,23,42,0.06)', transition:'all 0.15s' }}
            onMouseEnter={e=>{e.currentTarget.style.borderColor='#f59e0b';e.currentTarget.style.color='#f59e0b';}}
            onMouseLeave={e=>{e.currentTarget.style.borderColor='#e4e8f0';e.currentTarget.style.color='#64748b';}}>
            <RotateCcw size={14}/>
          </button>

          {/* Save */}
          <button title="Save (Ctrl+S)" onClick={saveCode} disabled={saving||!active}
            style={{ height:34, padding:'0 14px', borderRadius:9, border:'1.5px solid #d0d7e8', background:'white', color:'#475569', fontSize:12, fontWeight:600, cursor:'pointer', display:'flex', alignItems:'center', gap:5, boxShadow:'0 1px 4px rgba(15,23,42,0.06)', transition:'all 0.15s' }}
            onMouseEnter={e=>{e.currentTarget.style.background='#f8f9ff';}}
            onMouseLeave={e=>{e.currentTarget.style.background='white';}}>
            <Save size={13}/> {saving?'Saving…':'Save'}
          </button>

          {/* Run */}
          <button title="Run (Ctrl+Enter)" onClick={runCode} disabled={running||!active}
            style={{ height:34, padding:'0 18px', borderRadius:9, border:'none', background: running?'linear-gradient(135deg,#374151,#4b5563)':'linear-gradient(135deg,#10b981,#059669)', color:'white', fontSize:13, fontWeight:700, cursor:'pointer', display:'flex', alignItems:'center', gap:6, boxShadow: running?'none':'0 4px 14px rgba(16,185,129,0.4)', transition:'all 0.15s' }}
            onMouseEnter={e=>{ if(!running){ e.currentTarget.style.transform='translateY(-1px)'; e.currentTarget.style.boxShadow='0 6px 20px rgba(16,185,129,0.5)'; }}}
            onMouseLeave={e=>{ e.currentTarget.style.transform='none'; e.currentTarget.style.boxShadow=running?'none':'0 4px 14px rgba(16,185,129,0.4)'; }}>
            {running ? <div style={{ width:14, height:14, border:'2px solid rgba(255,255,255,0.4)', borderTopColor:'white', borderRadius:'50%', animation:'spin 0.7s linear infinite' }}/> : <Play size={14} fill="white"/>}
            {running?'Running…':'Run Code'}
          </button>

          {/* Complete */}
          {active && active.status!=='Completed' && (
            <button onClick={()=>{ setScoreForm({ score:active.score??70, notes:active.notes??'' }); setScoreModal(true); }}
              style={{ height:34, padding:'0 14px', borderRadius:9, border:'1.5px solid rgba(99,102,241,0.3)', background:'rgba(99,102,241,0.08)', color:'#6366f1', fontSize:12, fontWeight:700, cursor:'pointer', display:'flex', alignItems:'center', gap:5, transition:'all 0.15s' }}
              onMouseEnter={e=>{e.currentTarget.style.background='rgba(99,102,241,0.15)';}}
              onMouseLeave={e=>{e.currentTarget.style.background='rgba(99,102,241,0.08)';}}>
              <CircleCheckBig size={13}/> Complete
            </button>
          )}
        </div>
      </div>

      {/* ═══ MAIN BODY ══════════════════════════════════ */}
      <div style={{ flex:1, display:'flex', overflow:'hidden' }}>

        {/* ── LEFT: Session List + Problem ── */}
        <div style={{ width:300, flexShrink:0, background:'white', borderRight:'1.5px solid #e4e8f0', display:'flex', flexDirection:'column', overflow:'hidden' }}>

          {/* Sessions header */}
          <div style={{ padding:'14px 16px 10px', borderBottom:'1px solid #f1f5f9' }}>
            <div style={{ fontSize:10, fontWeight:800, letterSpacing:1.2, textTransform:'uppercase', color:'#94a3b8', marginBottom:10 }}>Sessions ({sessions.length})</div>
            <div style={{ display:'flex', flexDirection:'column', gap:4, maxHeight:220, overflowY:'auto' }}>
              {sessions.length===0 ? (
                <div style={{ textAlign:'center', padding:'20px 10px', color:'#94a3b8', fontSize:12 }}>
                  No sessions yet
                </div>
              ) : sessions.map((s, i) => {
                const isAct = active?.id===s.id;
                const lc = LANG_COLORS[s.language] ?? LANG_COLORS.javascript;
                const sc = STATUS_CFG[s.status] ?? STATUS_CFG.Pending;
                const [g1,g2] = AVATAR_GRADS[i%AVATAR_GRADS.length].match(/#[0-9a-f]{6}/gi) ?? ['#6366f1','#8b5cf6'];
                return (
                  <div key={s.id} className="sess-item" onClick={()=>selectSession(s)}
                    style={{ display:'flex', alignItems:'center', gap:10, padding:'9px 10px', borderRadius:11, background:isAct?'rgba(99,102,241,0.08)':'transparent', border:`1.5px solid ${isAct?'rgba(99,102,241,0.2)':'transparent'}` }}>
                    <div style={{ width:32, height:32, borderRadius:10, background:`linear-gradient(135deg,${g1},${g2})`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:11, fontWeight:800, color:'white', flexShrink:0 }}>
                      {initials(s.candidateName)}
                    </div>
                    <div style={{ flex:1, minWidth:0 }}>
                      <div style={{ fontSize:12.5, fontWeight:700, color:isAct?'#4f46e5':'#0f172a', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{s.title}</div>
                      <div style={{ display:'flex', alignItems:'center', gap:5, marginTop:2 }}>
                        <span style={{ fontSize:9.5, fontWeight:700, padding:'1px 5px', borderRadius:5, background:lc.bg, color:lc.color }}>{s.language.slice(0,2).toUpperCase()}</span>
                        <div style={{ width:5, height:5, borderRadius:'50%', background:sc.dot }}/>
                        <span style={{ fontSize:10, color:sc.color, fontWeight:600 }}>{s.status}</span>
                        {s.score!=null && <span style={{ fontSize:10, fontWeight:800, color:'#10b981', marginLeft:'auto' }}>{s.score}pts</span>}
                      </div>
                    </div>
                    <button onClick={e=>{e.stopPropagation();handleDelete(s.id);}}
                      style={{ background:'none', border:'none', cursor:'pointer', color:'#cbd5e1', padding:3, borderRadius:5, display:'flex', transition:'color 0.12s' }}
                      onMouseEnter={e=>e.currentTarget.style.color='#ef4444'}
                      onMouseLeave={e=>e.currentTarget.style.color='#cbd5e1'}>
                      <Trash2 size={12}/>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Problem description */}
          {active ? (
            <div style={{ flex:1, overflowY:'auto', padding:16 }}>
              {/* Problem header */}
              <div style={{ background:'linear-gradient(135deg,#667eea,#764ba2)', borderRadius:14, padding:'16px 18px', marginBottom:16, position:'relative', overflow:'hidden' }}>
                <div style={{ position:'absolute', top:-20, right:-20, width:80, height:80, borderRadius:'50%', background:'rgba(255,255,255,0.08)' }}/>
                <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:8 }}>
                  <BookOpen size={15} color="rgba(255,255,255,0.8)"/>
                  <span style={{ fontSize:10, fontWeight:700, color:'rgba(255,255,255,0.7)', letterSpacing:0.8, textTransform:'uppercase' }}>Problem</span>
                </div>
                <div style={{ fontSize:16, fontWeight:800, color:'white', letterSpacing:-0.3, marginBottom:4 }}>{active.title}</div>
                <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                  <div style={{ display:'flex', alignItems:'center', gap:5, fontSize:11, color:'rgba(255,255,255,0.7)' }}>
                    <UsersRound size={11}/> {active.candidateName}
                  </div>
                  <div style={{ fontSize:11, color:'rgba(255,255,255,0.5)' }}>·</div>
                  <div style={{ display:'flex', alignItems:'center', gap:5, fontSize:11, color:'rgba(255,255,255,0.7)' }}>
                    <Clock size={11}/> {format(new Date(active.createdAt),'dd MMM yy')}
                  </div>
                </div>
              </div>

              {/* Description */}
              {active.description && (
                <div style={{ marginBottom:16 }}>
                  <div style={{ fontSize:11, fontWeight:700, color:'#94a3b8', letterSpacing:0.8, textTransform:'uppercase', marginBottom:8 }}>Description</div>
                  <div style={{ fontSize:13, color:'#475569', lineHeight:1.7, background:'#f8f9ff', borderRadius:10, padding:12, border:'1px solid #e8eaf6' }}>
                    {active.description}
                  </div>
                </div>
              )}

              {/* File info */}
              <div style={{ display:'flex', flexDirection:'column', gap:6, marginBottom:16 }}>
                <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'8px 10px', background:'#f8f9ff', borderRadius:9, border:'1px solid #e8eaf6' }}>
                  <span style={{ fontSize:11.5, color:'#64748b' }}>Language</span>
                  <span style={{ fontSize:11.5, fontWeight:700, color:lang.color, background:lang.bg, padding:'2px 8px', borderRadius:6 }}>{lang.label}</span>
                </div>
                <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'8px 10px', background:'#f8f9ff', borderRadius:9, border:'1px solid #e8eaf6' }}>
                  <span style={{ fontSize:11.5, color:'#64748b' }}>Status</span>
                  <div style={{ display:'flex', alignItems:'center', gap:5 }}>
                    <div style={{ width:6, height:6, borderRadius:'50%', background:statusCfg.dot }}/>
                    <span style={{ fontSize:11.5, fontWeight:700, color:statusCfg.color }}>{active.status}</span>
                  </div>
                </div>
                {active.score!=null && (
                  <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'8px 10px', background:'rgba(16,185,129,0.06)', borderRadius:9, border:'1px solid rgba(16,185,129,0.15)' }}>
                    <span style={{ fontSize:11.5, color:'#047857' }}>Score</span>
                    <span style={{ fontSize:16, fontWeight:900, color:'#059669' }}>{active.score}<span style={{ fontSize:11, fontWeight:600, color:'#94a3b8' }}>/100</span></span>
                  </div>
                )}
              </div>

              {/* Solution toggle */}
              {active.solutionCode && (
                <button onClick={()=>setShowSolution(s=>!s)}
                  style={{ width:'100%', padding:'9px', borderRadius:10, border:'1.5px solid', borderColor:showSolution?'rgba(139,92,246,0.4)':'#e4e8f0', background:showSolution?'rgba(139,92,246,0.08)':'white', color:showSolution?'#8b5cf6':'#64748b', fontSize:12.5, fontWeight:700, cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:6, transition:'all 0.15s', fontFamily:'inherit' }}>
                  <Eye size={14}/> {showSolution?'Hide':'Show'} Solution
                </button>
              )}

              {/* Notes */}
              {active.notes && (
                <div style={{ marginTop:12, padding:'10px 12px', background:'rgba(245,158,11,0.06)', borderRadius:10, border:'1px solid rgba(245,158,11,0.2)' }}>
                  <div style={{ fontSize:10, fontWeight:800, color:'#d97706', letterSpacing:0.8, textTransform:'uppercase', marginBottom:5 }}>Notes</div>
                  <div style={{ fontSize:12, color:'#78716c', lineHeight:1.6 }}>{active.notes}</div>
                </div>
              )}
            </div>
          ) : (
            /* Welcome screen */
            <div style={{ flex:1, overflowY:'auto', padding:16 }}>
              <div style={{ textAlign:'center', marginBottom:20 }}>
                <div style={{ width:56, height:56, borderRadius:16, background:'linear-gradient(135deg,#667eea,#764ba2)', display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 12px', boxShadow:'0 8px 24px rgba(102,126,234,0.3)' }}>
                  <Sparkles size={24} color="white"/>
                </div>
                <div style={{ fontSize:16, fontWeight:800, color:'#0f172a' }}>Code Interview IDE</div>
                <div style={{ fontSize:12, color:'#94a3b8', marginTop:4 }}>Create a session to begin</div>
              </div>

              <button onClick={()=>{setNewForm({candidateId:candidates[0]?.id??0,title:'',description:'',language:'javascript',starterCode:'',solutionCode:''});setShowNew(true);}}
                style={{ width:'100%', padding:'11px', borderRadius:12, border:'none', background:'linear-gradient(135deg,#667eea,#764ba2)', color:'white', fontSize:13.5, fontWeight:700, cursor:'pointer', boxShadow:'0 4px 14px rgba(102,126,234,0.4)', fontFamily:'inherit', marginBottom:16, display:'flex', alignItems:'center', justifyContent:'center', gap:7, transition:'all 0.15s' }}
                onMouseEnter={e=>{e.currentTarget.style.transform='translateY(-1px)';}}
                onMouseLeave={e=>{e.currentTarget.style.transform='none';}}>
                <Plus size={16}/> New Session
              </button>

              <div style={{ fontSize:11, fontWeight:700, color:'#94a3b8', letterSpacing:0.8, textTransform:'uppercase', marginBottom:8 }}>Quick Templates</div>
              {TEMPLATES.map(t => (
                <div key={t.title} className="tpl-btn"
                  onClick={()=>{ setNewForm({candidateId:candidates[0]?.id??0,title:t.title,description:t.desc,language:t.lang as LangKey,starterCode:LANG_TEMPLATES[t.lang as LangKey]?.starter??'',solutionCode:''}); setShowNew(true); }}
                  style={{ padding:'10px 12px', borderRadius:11, border:'1.5px solid #e4e8f0', background:'white', marginBottom:6, display:'flex', alignItems:'center', gap:10 }}>
                  <div style={{ width:28, height:28, borderRadius:8, background:(LANG_COLORS[t.lang]??LANG_COLORS.javascript).bg, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                    <CodeXml size={14} style={{ color:(LANG_COLORS[t.lang]??LANG_COLORS.javascript).color }}/>
                  </div>
                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{ fontSize:12.5, fontWeight:700, color:'#0f172a' }}>{t.title}</div>
                    <div style={{ fontSize:10.5, color:'#94a3b8', marginTop:1 }}>{(LANG_COLORS[t.lang]??LANG_COLORS.javascript).label}</div>
                  </div>
                  <span style={{ fontSize:10, fontWeight:800, padding:'2px 7px', borderRadius:6, background:t.difficulty==='Easy'?'rgba(16,185,129,0.1)':t.difficulty==='Hard'?'rgba(239,68,68,0.1)':'rgba(245,158,11,0.1)', color:t.difficulty==='Easy'?'#059669':t.difficulty==='Hard'?'#dc2626':'#d97706' }}>{t.difficulty}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ── RIGHT: Editor + Output ── */}
        <div style={{ flex:1, display:'flex', flexDirection:'column', overflow:'hidden', background:'#1a1b26' }}>

          {/* Editor file tab */}
          {active && (
            <div style={{ height:36, background:'#13141f', borderBottom:'1px solid #2a2b3d', display:'flex', alignItems:'center', paddingLeft:12, gap:0, flexShrink:0 }}>
              {/* Solution / Candidate tabs */}
              {[
                { label:`solution.${active.language==='python'?'py':active.language==='java'?'java':active.language==='csharp'?'cs':active.language==='cpp'?'cpp':active.language==='typescript'?'ts':'js'}`, isSol:false, color:lang.color },
                ...(active.solutionCode ? [{ label:`answer.${active.language==='python'?'py':'js'}`, isSol:true, color:'#8b5cf6' }] : []),
              ].map(tab => (
                <div key={tab.label} onClick={()=>setShowSolution(tab.isSol)}
                  style={{ height:'100%', padding:'0 14px', display:'flex', alignItems:'center', gap:6, fontSize:12, cursor:'pointer', background:showSolution===tab.isSol?'#1a1b26':'transparent', color:showSolution===tab.isSol?'#c9d1d9':'#6b7280', borderBottom:showSolution===tab.isSol?`2px solid ${tab.color}`:'2px solid transparent', borderRight:'1px solid #2a2b3d', transition:'all 0.15s' }}>
                  <FileCode2 size={12} style={{ color:tab.color }}/>
                  <span>{tab.label}</span>
                </div>
              ))}
              <div style={{ flex:1 }}/>
              <div style={{ fontSize:11, color:'#4a5568', paddingRight:12 }}>
                {lang.label} · UTF-8 · LF
              </div>
            </div>
          )}

          {/* Monaco */}
          <div style={{ flex: outputFull ? 0 : 1, minHeight: outputFull ? 0 : 100, overflow:'hidden' }}>
            {active ? (
              <Editor
                height="100%"
                language={active.language==='csharp'?'csharp':active.language}
                theme="vs-dark"
                value={showSolution ? (active.solutionCode??'') : currentCode}
                onChange={v=>{ if(!showSolution) setCurrentCode(v??''); }}
                options={{
                  fontSize: 14,
                  fontFamily: "'JetBrains Mono','Fira Code','Cascadia Code',Consolas,monospace",
                  fontLigatures: true,
                  minimap: { enabled: false },
                  scrollBeyondLastLine: false,
                  lineHeight: 23,
                  padding: { top: 16, bottom: 16 },
                  cursorBlinking: 'smooth',
                  cursorSmoothCaretAnimation: 'on',
                  smoothScrolling: true,
                  renderLineHighlight: 'line',
                  bracketPairColorization: { enabled: true },
                  wordWrap: 'on',
                  readOnly: showSolution,
                  suggest: { preview: true },
                  inlineSuggest: { enabled: true },
                  lineNumbers: 'on',
                  glyphMargin: false,
                  folding: true,
                  renderWhitespace: 'selection',
                }}
              />
            ) : (
              <div style={{ flex:1, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', height:'100%', background:'#1a1b26', gap:12 }}>
                <div style={{ fontSize:64, opacity:0.06 }}>{'</>'}</div>
                <div style={{ fontSize:16, fontWeight:700, color:'#4a5568' }}>Select a session to start coding</div>
                <div style={{ fontSize:12.5, color:'#374151' }}>or create a new session from the left panel</div>
              </div>
            )}
          </div>

          {/* ── OUTPUT TERMINAL ── */}
          {active && (
            <div style={{ height: outputFull?'100%':outputOpen?200:38, background:'#13141f', borderTop:'1px solid #2a2b3d', display:'flex', flexDirection:'column', flexShrink:0, transition:'height 0.2s ease' }}>
              {/* Terminal toolbar */}
              <div style={{ height:38, display:'flex', alignItems:'center', paddingLeft:14, gap:8, borderBottom: outputOpen&&!outputFull?'1px solid #2a2b3d':'none', cursor:'pointer', flexShrink:0 }}
                onClick={()=>!outputFull&&setOutputOpen(o=>!o)}>
                {/* Traffic lights */}
                <div style={{ display:'flex', gap:5, flexShrink:0 }}>
                  <div style={{ width:11, height:11, borderRadius:'50%', background:'#ff5f57' }}/>
                  <div style={{ width:11, height:11, borderRadius:'50%', background:'#febc2e' }}/>
                  <div style={{ width:11, height:11, borderRadius:'50%', background:'#28c840' }}/>
                </div>
                <TerminalIcon size={13} style={{ color:'#10b981' }}/>
                <span style={{ fontSize:12, color:'#6b7280', fontWeight:600 }}>OUTPUT</span>
                {running && <span style={{ fontSize:11, color:'#10b981', display:'flex', alignItems:'center', gap:4 }}><div style={{ width:6, height:6, borderRadius:'50%', background:'#10b981', animation:'blink 0.8s infinite' }}/> running...</span>}
                <div style={{ flex:1 }}/>
                <button onClick={e=>{e.stopPropagation();setOutputFull(f=>!f);}}
                  style={{ background:'none', border:'none', cursor:'pointer', color:'#4a5568', padding:4, display:'flex' }}>
                  {outputFull?<Minimize2 size={13}/>:<Maximize2 size={13}/>}
                </button>
                <button onClick={e=>{e.stopPropagation();setOutputLines([]);}}
                  style={{ background:'none', border:'none', cursor:'pointer', color:'#4a5568', padding:4, display:'flex', marginRight:8 }}>
                  <X size={13}/>
                </button>
                {outputOpen&&!outputFull?<ChevronDown size={13} style={{color:'#4a5568',marginRight:6}}/>:<ChevronUp size={13} style={{color:'#4a5568',marginRight:6}}/>}
              </div>

              {/* Output content */}
              {(outputOpen||outputFull) && (
                <div ref={outputRef} style={{ flex:1, overflowY:'auto', padding:'10px 16px', fontFamily:"'JetBrains Mono','Fira Code',Consolas,monospace", fontSize:12.5 }}>
                  {!outputLines.length ? (
                    <div style={{ color:'#4a5568', fontSize:12 }}>
                      <span style={{ color:'#6366f1' }}>$</span> Press <kbd style={{ background:'#2a2b3d', color:'#c9d1d9', padding:'1px 5px', borderRadius:4, fontSize:11 }}>Ctrl+Enter</kbd> to run code
                    </div>
                  ) : outputLines.map((l,i) => (
                    <div key={i} style={{ lineHeight:1.9, color: l.type==='error'?'#f87171':l.type==='success'?'#86efac':l.type==='warn'?'#fcd34d':'#4a5568' }}>
                      {l.text || '\u00A0'}
                    </div>
                  ))}
                  {running && <div style={{ color:'#3b82f6', animation:'blink 0.8s infinite', fontSize:16 }}>█</div>}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* ═══ STATUS BAR ════════════════════════════════ */}
      <div style={{ height:26, background:'linear-gradient(135deg,#667eea,#764ba2)', display:'flex', alignItems:'center', padding:'0 16px', gap:14, fontSize:11, color:'rgba(255,255,255,0.7)', flexShrink:0 }}>
        <div style={{ display:'flex', alignItems:'center', gap:5 }}>
          <Zap size={11} color="rgba(255,255,255,0.8)"/>
          <span style={{ color:'white', fontWeight:700 }}>HireTrack IDE</span>
        </div>
        <span style={{ opacity:0.4 }}>|</span>
        {active ? (
          <>
            <span>{lang.label}</span>
            <span style={{ opacity:0.4 }}>|</span>
            <span style={{ color:statusCfg.dot, fontWeight:700 }}>{active.status}</span>
            <span style={{ opacity:0.4 }}>|</span>
            <span>{active.candidateName}</span>
            <span style={{ opacity:0.4 }}>|</span>
            <span>Ctrl+Enter to run · Ctrl+S to save</span>
          </>
        ) : <span>Select a session to start</span>}
        <div style={{ flex:1 }}/>
        <span>v2.0.0</span>
      </div>

      {/* ═══ NEW SESSION MODAL ═════════════════════════ */}
      {showNew && (
        <div style={{ position:'fixed', inset:0, background:'rgba(15,23,42,0.6)', backdropFilter:'blur(8px)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:1000, padding:20 }}>
          <div style={{ background:'white', borderRadius:22, width:'100%', maxWidth:600, maxHeight:'90vh', overflowY:'auto', boxShadow:'0 24px 80px rgba(15,23,42,0.25)', animation:'fadeIn 0.25s ease' }}
            onClick={e=>e.stopPropagation()}>
            {/* Header */}
            <div style={{ padding:'22px 26px 18px', borderBottom:'1px solid #f1f5f9', background:'linear-gradient(135deg,#667eea,#764ba2)', borderRadius:'22px 22px 0 0', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
              <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                <div style={{ width:40, height:40, borderRadius:12, background:'rgba(255,255,255,0.2)', display:'flex', alignItems:'center', justifyContent:'center', border:'1px solid rgba(255,255,255,0.3)' }}>
                  <SquareTerminal size={20} color="white"/>
                </div>
                <div>
                  <div style={{ fontSize:17, fontWeight:800, color:'white' }}>New Code Interview</div>
                  <div style={{ fontSize:11.5, color:'rgba(255,255,255,0.65)' }}>Set up a coding session for a candidate</div>
                </div>
              </div>
              <button onClick={()=>setShowNew(false)} style={{ width:32, height:32, borderRadius:9, background:'rgba(255,255,255,0.15)', border:'none', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', color:'rgba(255,255,255,0.8)', transition:'all 0.15s' }}
                onMouseEnter={e=>e.currentTarget.style.background='rgba(255,255,255,0.25)'}
                onMouseLeave={e=>e.currentTarget.style.background='rgba(255,255,255,0.15)'}>
                <X size={15}/>
              </button>
            </div>

            {/* Body */}
            <div style={{ padding:'24px 26px', display:'flex', flexDirection:'column', gap:16 }}>
              <div>
                <label style={{ fontSize:12, fontWeight:700, color:'#475569', display:'block', marginBottom:7 }}>Candidate *</label>
                <select className="form-select" value={newForm.candidateId} onChange={e=>setNewForm(f=>({...f,candidateId:+e.target.value}))}>
                  <option value={0}>Select candidate...</option>
                  {candidates.map(c=><option key={c.id} value={c.id}>{c.name} — {c.position}</option>)}
                </select>
              </div>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>
                <div>
                  <label style={{ fontSize:12, fontWeight:700, color:'#475569', display:'block', marginBottom:7 }}>Problem Title *</label>
                  <input className="form-input" placeholder="e.g. Two Sum" value={newForm.title} onChange={e=>setNewForm(f=>({...f,title:e.target.value}))}/>
                </div>
                <div>
                  <label style={{ fontSize:12, fontWeight:700, color:'#475569', display:'block', marginBottom:7 }}>Language</label>
                  <select className="form-select" value={newForm.language} onChange={e=>{ const l=e.target.value as LangKey; setNewForm(f=>({...f,language:l,starterCode:LANG_TEMPLATES[l]?.starter??''})); }}>
                    {Object.entries(LANG_TEMPLATES).map(([k,v])=><option key={k} value={k}>{v.label}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label style={{ fontSize:12, fontWeight:700, color:'#475569', display:'block', marginBottom:7 }}>Description</label>
                <textarea className="form-textarea" placeholder="Describe the problem..." value={newForm.description} onChange={e=>setNewForm(f=>({...f,description:e.target.value}))}/>
              </div>
              <div>
                <label style={{ fontSize:12, fontWeight:700, color:'#475569', display:'block', marginBottom:7 }}>Starter Code</label>
                <textarea className="form-textarea" value={newForm.starterCode||LANG_TEMPLATES[newForm.language]?.starter} onChange={e=>setNewForm(f=>({...f,starterCode:e.target.value}))}
                  style={{ fontFamily:"'JetBrains Mono',Consolas,monospace", fontSize:12, minHeight:100, background:'#f8f9ff', color:'#1e293b' }}/>
              </div>

              {/* Quick templates */}
              <div>
                <div style={{ fontSize:12, fontWeight:700, color:'#475569', marginBottom:8 }}>Quick Templates</div>
                <div style={{ display:'flex', gap:6, flexWrap:'wrap' }}>
                  {TEMPLATES.map(t=>(
                    <button key={t.title} onClick={()=>setNewForm(f=>({...f,title:t.title,description:t.desc,language:t.lang as LangKey,starterCode:LANG_TEMPLATES[t.lang as LangKey]?.starter??''}))}
                      style={{ padding:'5px 11px', borderRadius:8, border:'1.5px solid #e4e8f0', background:'white', color:'#64748b', fontSize:11.5, cursor:'pointer', fontFamily:'inherit', fontWeight:600, transition:'all 0.12s' }}
                      onMouseEnter={e=>{e.currentTarget.style.borderColor='#6366f1';e.currentTarget.style.color='#6366f1';e.currentTarget.style.background='rgba(99,102,241,0.05)';}}
                      onMouseLeave={e=>{e.currentTarget.style.borderColor='#e4e8f0';e.currentTarget.style.color='#64748b';e.currentTarget.style.background='white';}}>
                      {t.title}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div style={{ padding:'16px 26px', borderTop:'1px solid #f1f5f9', display:'flex', justifyContent:'flex-end', gap:10, background:'#fafbff', borderRadius:'0 0 22px 22px' }}>
              <button onClick={()=>setShowNew(false)} style={{ padding:'10px 20px', borderRadius:11, border:'1.5px solid #e4e8f0', background:'white', color:'#64748b', fontSize:13, fontWeight:600, cursor:'pointer', fontFamily:'inherit' }}>Cancel</button>
              <button onClick={handleCreate} style={{ padding:'10px 24px', borderRadius:11, border:'none', background:'linear-gradient(135deg,#667eea,#764ba2)', color:'white', fontSize:13, fontWeight:800, cursor:'pointer', boxShadow:'0 4px 16px rgba(102,126,234,0.4)', fontFamily:'inherit', transition:'all 0.15s' }}
                onMouseEnter={e=>{e.currentTarget.style.transform='translateY(-1px)';e.currentTarget.style.boxShadow='0 6px 20px rgba(102,126,234,0.5)';}}
                onMouseLeave={e=>{e.currentTarget.style.transform='none';e.currentTarget.style.boxShadow='0 4px 16px rgba(102,126,234,0.4)';}}>
                Start Session →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ═══ SCORE MODAL ══════════════════════════════ */}
      {scoreModal && active && (
        <div style={{ position:'fixed', inset:0, background:'rgba(15,23,42,0.6)', backdropFilter:'blur(8px)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:1000, padding:20 }}>
          <div style={{ background:'white', borderRadius:22, width:'100%', maxWidth:460, boxShadow:'0 24px 80px rgba(15,23,42,0.25)', animation:'fadeIn 0.25s ease' }}
            onClick={e=>e.stopPropagation()}>
            {/* Header */}
            <div style={{ padding:'20px 24px 16px', borderBottom:'1px solid #f1f5f9', background:'linear-gradient(135deg,#10b981,#059669)', borderRadius:'22px 22px 0 0', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
              <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                <div style={{ width:36, height:36, borderRadius:10, background:'rgba(255,255,255,0.2)', display:'flex', alignItems:'center', justifyContent:'center', border:'1px solid rgba(255,255,255,0.3)' }}>
                  <Award size={18} color="white"/>
                </div>
                <div>
                  <div style={{ fontSize:16, fontWeight:800, color:'white' }}>Complete Interview</div>
                  <div style={{ fontSize:11.5, color:'rgba(255,255,255,0.65)' }}>{active.candidateName}</div>
                </div>
              </div>
              <button onClick={()=>setScoreModal(false)} style={{ width:30, height:30, borderRadius:8, background:'rgba(255,255,255,0.15)', border:'none', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', color:'white' }}><X size={14}/></button>
            </div>
            {/* Body */}
            <div style={{ padding:24, display:'flex', flexDirection:'column', gap:18 }}>
              <div>
                <label style={{ fontSize:12, fontWeight:700, color:'#475569', display:'block', marginBottom:10 }}>Score: <strong style={{ color: scoreForm.score>=70?'#059669':scoreForm.score>=40?'#d97706':'#dc2626', fontSize:20 }}>{scoreForm.score}</strong>/100</label>
                <input type="range" min={0} max={100} step={5} value={scoreForm.score} onChange={e=>setScoreForm(f=>({...f,score:+e.target.value}))} style={{ width:'100%', accentColor:'#10b981', height:6 }}/>
                <div style={{ display:'flex', justifyContent:'space-between', fontSize:10, color:'#94a3b8', marginTop:4 }}>
                  <span>Poor (0)</span><span>Average (50)</span><span>Excellent (100)</span>
                </div>
              </div>
              {/* Score visual */}
              <div style={{ display:'flex', gap:6 }}>
                {[{ l:'Poor',0:0},{l:'Fair',v:40},{l:'Good',v:60},{l:'Great',v:80},{l:'Excellent',v:90}].map(({l,v}:{l:string,v:number}) => (
                  <div key={l} onClick={()=>setScoreForm(f=>({...f,score:v+5}))}
                    style={{ flex:1, padding:'8px 0', borderRadius:9, textAlign:'center', cursor:'pointer', border:'1.5px solid', borderColor:scoreForm.score>=v?'#10b981':'#e4e8f0', background:scoreForm.score>=v?'rgba(16,185,129,0.08)':'white', fontSize:10, fontWeight:700, color:scoreForm.score>=v?'#059669':'#94a3b8', transition:'all 0.12s' }}>
                    {l}
                  </div>
                ))}
              </div>
              <div>
                <label style={{ fontSize:12, fontWeight:700, color:'#475569', display:'block', marginBottom:7 }}>Feedback Notes</label>
                <textarea className="form-textarea" placeholder="Share assessment..." value={scoreForm.notes} onChange={e=>setScoreForm(f=>({...f,notes:e.target.value}))}/>
              </div>
            </div>
            <div style={{ padding:'14px 24px', borderTop:'1px solid #f1f5f9', display:'flex', justifyContent:'flex-end', gap:10, background:'#fafbff', borderRadius:'0 0 22px 22px' }}>
              <button onClick={()=>setScoreModal(false)} style={{ padding:'9px 18px', borderRadius:10, border:'1.5px solid #e4e8f0', background:'white', color:'#64748b', fontSize:13, fontWeight:600, cursor:'pointer', fontFamily:'inherit' }}>Cancel</button>
              <button onClick={handleScore} style={{ padding:'9px 20px', borderRadius:10, border:'none', background:'linear-gradient(135deg,#10b981,#059669)', color:'white', fontSize:13, fontWeight:800, cursor:'pointer', boxShadow:'0 4px 14px rgba(16,185,129,0.4)', fontFamily:'inherit', display:'flex', alignItems:'center', gap:6 }}>
                <CircleCheckBig size={15}/> Mark Complete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
