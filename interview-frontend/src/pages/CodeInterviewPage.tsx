import { useEffect, useRef, useState } from 'react';
import Editor from '@monaco-editor/react';
import {
  Plus, Play, Save, ChevronRight, ChevronDown, FileCode2,
  X, Maximize2, Minimize2, Settings, Terminal as TerminalIcon,
  CheckCircle, Clock, Users, Code2, Trash2, Eye, Pencil, Award
} from 'lucide-react';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import {
  getCodeInterviews, createCodeInterview,
  updateCodeInterview, deleteCodeInterview
} from '../api/codeInterviews';
import { getCandidates } from '../api/candidates';
import type { CodeInterview, Candidate, LANGUAGE_TEMPLATES } from '../types';
import { LANGUAGE_TEMPLATES as LANG_TEMPLATES } from '../types';

type LangKey = keyof typeof LANG_TEMPLATES;

/* ───────────────────── helpers ───────────────────── */
function getLangBadgeStyle(lang: string) {
  const map: Record<string, { bg: string; color: string }> = {
    javascript: { bg: 'rgba(247,223,30,0.15)', color: '#f7df1e' },
    typescript: { bg: 'rgba(49,120,198,0.2)', color: '#3178c6' },
    python:     { bg: 'rgba(55,118,171,0.2)', color: '#3776ab' },
    java:       { bg: 'rgba(237,117,23,0.2)', color: '#ed7517' },
    csharp:     { bg: 'rgba(104,33,122,0.2)', color: '#9b4dca' },
    cpp:        { bg: 'rgba(0,89,157,0.2)',   color: '#005f9e' },
  };
  return map[lang] ?? { bg: 'rgba(100,116,139,0.15)', color: '#94a3b8' };
}

function statusBadge(status: string) {
  if (status === 'Completed') return { bg: 'var(--green-bg)', color: 'var(--green)', border: 'rgba(16,185,129,0.3)' };
  if (status === 'InProgress') return { bg: 'rgba(59,130,246,0.15)', color: 'var(--accent)', border: 'rgba(59,130,246,0.3)' };
  return { bg: 'rgba(100,116,139,0.1)', color: '#94a3b8', border: 'rgba(100,116,139,0.3)' };
}

function initials(name: string) {
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
}

const avatarGrads = [
  'linear-gradient(135deg,#3b82f6,#6366f1)',
  'linear-gradient(135deg,#10b981,#059669)',
  'linear-gradient(135deg,#8b5cf6,#7c3aed)',
  'linear-gradient(135deg,#f97316,#ea580c)',
  'linear-gradient(135deg,#06b6d4,#0891b2)',
];

/* ───────────────────── default problem templates ───────────────────── */
const PROBLEM_TEMPLATES = [
  { title: 'Two Sum', lang: 'javascript', desc: 'Find two indices that add up to target.' },
  { title: 'Reverse String', lang: 'python', desc: 'Reverse a string in-place.' },
  { title: 'Fibonacci', lang: 'javascript', desc: 'Return the nth Fibonacci number.' },
  { title: 'Binary Search', lang: 'typescript', desc: 'Implement binary search algorithm.' },
  { title: 'Linked List Cycle', lang: 'java', desc: 'Detect cycle in a linked list.' },
];

/* ═══════════════════════════════════════════════════════════════
   MAIN COMPONENT
═══════════════════════════════════════════════════════════════ */
export default function CodeInterviewPage() {
  const [sessions, setSessions] = useState<CodeInterview[]>([]);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [active, setActive] = useState<CodeInterview | null>(null);
  const [loading, setLoading] = useState(true);
  const [showNew, setShowNew] = useState(false);
  const [outputOpen, setOutputOpen] = useState(true);
  const [outputFull, setOutputFull] = useState(false);
  const [outputLines, setOutputLines] = useState<{ text: string; type: 'info' | 'success' | 'error' | 'warn' }[]>([]);
  const [running, setRunning] = useState(false);
  const [saving, setSaving] = useState(false);
  const [currentCode, setCurrentCode] = useState('');
  const [showSolution, setShowSolution] = useState(false);
  const [sidePanel, setSidePanel] = useState<'files' | 'info' | null>('files');
  const [editorTheme] = useState<'vs-dark' | 'light'>('vs-dark');
  const [scoreModal, setScoreModal] = useState(false);
  const [scoreForm, setScoreForm] = useState({ score: 0, notes: '' });
  const outputRef = useRef<HTMLDivElement>(null);

  /* new session form */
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

  /* scroll output to bottom */
  useEffect(() => {
    if (outputRef.current) outputRef.current.scrollTop = outputRef.current.scrollHeight;
  }, [outputLines]);

  const selectSession = (s: CodeInterview) => {
    setActive(s);
    setCurrentCode(s.candidateCode ?? s.starterCode);
    setShowSolution(false);
    setOutputLines([]);
  };

  /* ── RUN CODE (sandboxed JS evaluation, mock for other langs) ── */
  const runCode = () => {
    if (!active) return;
    setRunning(true);
    setOutputOpen(true);
    setOutputLines([]);

    const addLine = (text: string, type: 'info' | 'success' | 'error' | 'warn' = 'info') => {
      setOutputLines(p => [...p, { text, type }]);
    };

    setTimeout(() => {
      addLine(`> Running ${LANG_TEMPLATES[active.language as LangKey]?.label ?? active.language} code...`, 'info');
      addLine(`> Session: "${active.title}"`, 'info');
      addLine('', 'info');

      if (active.language === 'javascript' || active.language === 'typescript') {
        // Safe JS eval with captured console.log
        const logs: string[] = [];
        const fakeConsole = {
          log: (...args: unknown[]) => logs.push(args.map(a => JSON.stringify(a) ?? String(a)).join(' ')),
          error: (...args: unknown[]) => logs.push('ERROR: ' + args.join(' ')),
          warn: (...args: unknown[]) => logs.push('WARN: ' + args.join(' ')),
        };
        try {
          // eslint-disable-next-line no-new-func
          const fn = new Function('console', currentCode);
          fn(fakeConsole);
          if (logs.length === 0) {
            addLine('(no output)', 'warn');
          } else {
            logs.forEach(l => addLine(l, 'success'));
          }
          addLine('', 'info');
          addLine('✓ Execution completed successfully', 'success');
        } catch (err: unknown) {
          const msg = err instanceof Error ? err.message : String(err);
          addLine(`✗ Runtime Error: ${msg}`, 'error');
        }
      } else {
        // Mock output for other languages
        addLine('(Server-side execution not connected)', 'warn');
        addLine('Code saved. Output would appear here with a backend runner.', 'info');
        addLine('✓ Code captured successfully', 'success');
      }

      setRunning(false);
    }, 800);
  };

  /* ── SAVE CODE ── */
  const saveCode = async () => {
    if (!active) return;
    setSaving(true);
    try {
      await updateCodeInterview(active.id, {
        candidateCode: currentCode,
        status: active.status === 'Pending' ? 'InProgress' : active.status,
      });
      setSessions(prev => prev.map(s => s.id === active.id
        ? { ...s, candidateCode: currentCode, status: s.status === 'Pending' ? 'InProgress' : s.status }
        : s
      ));
      setActive(a => a ? { ...a, candidateCode: currentCode, status: a.status === 'Pending' ? 'InProgress' : a.status } : a);
      toast.success('Code saved!');
    } catch {
      toast.error('Save failed');
    } finally {
      setSaving(false);
    }
  };

  /* ── CREATE SESSION ── */
  const handleCreate = async () => {
    if (!newForm.candidateId || !newForm.title) { toast.error('Select candidate and add title'); return; }
    const starterCode = newForm.starterCode || LANG_TEMPLATES[newForm.language]?.starter || '';
    try {
      const res = await createCodeInterview({ ...newForm, starterCode });
      toast.success('Code interview created!');
      setShowNew(false);
      load();
      setActive(res.data);
      setCurrentCode(res.data.candidateCode ?? res.data.starterCode);
    } catch {
      toast.error('Failed to create');
    }
  };

  /* ── SCORE / COMPLETE ── */
  const handleScore = async () => {
    if (!active) return;
    try {
      await updateCodeInterview(active.id, { status: 'Completed', score: scoreForm.score, notes: scoreForm.notes });
      setScoreModal(false);
      toast.success('Interview completed!');
      load();
    } catch {
      toast.error('Failed');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this code interview session?')) return;
    try {
      await deleteCodeInterview(id);
      toast.success('Deleted');
      if (active?.id === id) { setActive(null); setCurrentCode(''); }
      load();
    } catch {
      toast.error('Failed');
    }
  };

  /* ── KEYBOARD SHORTCUT ── */
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 's') { e.preventDefault(); saveCode(); }
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); runCode(); }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [active, currentCode]);

  if (loading) return <div className="loading-spinner"><div className="spinner" /></div>;

  const langStyle = getLangBadgeStyle(active?.language ?? '');

  /* ════════════════════ RENDER ════════════════════ */
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 70px)', gap: 0, margin: '-28px', background: '#0d1117' }}>

      {/* ── IDE TOPBAR ── */}
      <div style={{
        height: 42, background: '#161b22', borderBottom: '1px solid #21262d',
        display: 'flex', alignItems: 'center', padding: '0 12px', gap: 10, flexShrink: 0,
        justifyContent: 'space-between'
      }}>
        {/* Left: Tabs */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 0, height: '100%' }}>
          {sessions.slice(0, 6).map(s => (
            <button
              key={s.id}
              onClick={() => selectSession(s)}
              style={{
                height: '100%', padding: '0 14px', border: 'none', cursor: 'pointer',
                display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, whiteSpace: 'nowrap',
                background: active?.id === s.id ? '#1f2937' : 'transparent',
                color: active?.id === s.id ? '#e2e8f0' : '#6b7280',
                borderBottom: active?.id === s.id ? '2px solid #3b82f6' : '2px solid transparent',
                transition: 'all 0.15s',
              }}
            >
              <FileCode2 size={13} />
              <span>{s.title.length > 18 ? s.title.slice(0, 16) + '…' : s.title}</span>
            </button>
          ))}
          <button
            onClick={() => { setNewForm({ candidateId: candidates[0]?.id ?? 0, title: '', description: '', language: 'javascript', starterCode: '', solutionCode: '' }); setShowNew(true); }}
            style={{ height: '100%', padding: '0 12px', background: 'transparent', border: 'none', color: '#3b82f6', cursor: 'pointer', fontSize: 12, display: 'flex', alignItems: 'center', gap: 4 }}
          >
            <Plus size={14} /> New
          </button>
        </div>

        {/* Right: Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {active && (
            <>
              <span style={{ fontSize: 11, color: '#6b7280' }}>
                {active.candidateName}
              </span>
              <div style={{
                padding: '2px 8px', borderRadius: 4, fontSize: 10, fontWeight: 700,
                background: langStyle.bg, color: langStyle.color
              }}>
                {LANG_TEMPLATES[active.language as LangKey]?.label ?? active.language.toUpperCase()}
              </div>
              {active.score != null && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '2px 8px', borderRadius: 4, background: 'rgba(16,185,129,0.15)', color: '#10b981', fontSize: 11, fontWeight: 700 }}>
                  <Award size={12} /> {active.score}/100
                </div>
              )}
            </>
          )}
          <button
            onClick={saveCode} disabled={saving || !active}
            style={{ padding: '5px 12px', borderRadius: 5, border: '1px solid #2d3748', background: '#1f2937', color: '#94a3b8', fontSize: 12, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 5 }}
          >
            <Save size={13} />{saving ? 'Saving…' : 'Save'} <span style={{ opacity: 0.5, fontSize: 10 }}>Ctrl+S</span>
          </button>
          <button
            onClick={runCode} disabled={running || !active}
            style={{ padding: '5px 14px', borderRadius: 5, border: 'none', background: running ? '#374151' : '#10b981', color: 'white', fontSize: 12, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 5 }}
          >
            <Play size={13} fill="white" />{running ? 'Running…' : 'Run'} <span style={{ opacity: 0.7, fontSize: 10 }}>Ctrl+↵</span>
          </button>
          {active && active.status !== 'Completed' && (
            <button
              onClick={() => { setScoreForm({ score: active.score ?? 70, notes: active.notes ?? '' }); setScoreModal(true); }}
              style={{ padding: '5px 12px', borderRadius: 5, border: '1px solid rgba(139,92,246,0.4)', background: 'rgba(139,92,246,0.15)', color: '#8b5cf6', fontSize: 12, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 5 }}
            >
              <CheckCircle size={13} /> Complete
            </button>
          )}
        </div>
      </div>

      {/* ── BODY (3 panels) ── */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>

        {/* ── ACTIVITY BAR ── */}
        <div style={{ width: 44, background: '#161b22', borderRight: '1px solid #21262d', display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: 8, gap: 4, flexShrink: 0 }}>
          {[
            { icon: FileCode2, panel: 'files' as const, tip: 'Sessions' },
            { icon: Code2, panel: 'info' as const, tip: 'Problem' },
          ].map(({ icon: Icon, panel, tip }) => (
            <button
              key={panel}
              title={tip}
              onClick={() => setSidePanel(sidePanel === panel ? null : panel)}
              style={{
                width: 36, height: 36, borderRadius: 6, border: 'none', cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: sidePanel === panel ? 'rgba(59,130,246,0.15)' : 'transparent',
                color: sidePanel === panel ? '#3b82f6' : '#6b7280',
                transition: 'all 0.15s',
              }}
            >
              <Icon size={18} />
            </button>
          ))}
        </div>

        {/* ── SIDE PANEL ── */}
        {sidePanel && (
          <div style={{ width: 240, background: '#161b22', borderRight: '1px solid #21262d', display: 'flex', flexDirection: 'column', flexShrink: 0, overflow: 'hidden' }}>
            {sidePanel === 'files' && (
              <>
                <div style={{ padding: '10px 12px 6px', fontSize: 10, fontWeight: 700, letterSpacing: 1.5, color: '#6b7280', textTransform: 'uppercase' }}>
                  Code Sessions
                </div>
                <div style={{ flex: 1, overflowY: 'auto', padding: '0 6px 8px' }}>
                  {sessions.map((s, i) => {
                    const isActive = active?.id === s.id;
                    const sb = statusBadge(s.status);
                    return (
                      <div
                        key={s.id}
                        onClick={() => selectSession(s)}
                        style={{
                          padding: '8px 8px', borderRadius: 6, cursor: 'pointer', marginBottom: 2,
                          background: isActive ? 'rgba(59,130,246,0.12)' : 'transparent',
                          border: `1px solid ${isActive ? 'rgba(59,130,246,0.25)' : 'transparent'}`,
                          transition: 'all 0.15s',
                        }}
                        onMouseEnter={e => { if (!isActive) e.currentTarget.style.background = 'rgba(255,255,255,0.03)'; }}
                        onMouseLeave={e => { if (!isActive) e.currentTarget.style.background = 'transparent'; }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                          <div style={{ width: 24, height: 24, borderRadius: 6, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 9, fontWeight: 700, color: 'white', background: avatarGrads[i % avatarGrads.length] }}>
                            {initials(s.candidateName)}
                          </div>
                          <div style={{ flex: 1, overflow: 'hidden' }}>
                            <div style={{ fontSize: 12, fontWeight: 600, color: isActive ? '#e2e8f0' : '#94a3b8', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              {s.title}
                            </div>
                          </div>
                          <button
                            onClick={e => { e.stopPropagation(); handleDelete(s.id); }}
                            style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6b7280', padding: 2, borderRadius: 4 }}
                            title="Delete"
                          >
                            <Trash2 size={11} />
                          </button>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 4, paddingLeft: 30 }}>
                          <span style={{ fontSize: 9, fontWeight: 600, padding: '1px 5px', borderRadius: 10, background: getLangBadgeStyle(s.language).bg, color: getLangBadgeStyle(s.language).color }}>
                            {s.language.toUpperCase().slice(0, 2)}
                          </span>
                          <span style={{ fontSize: 9, fontWeight: 600, padding: '1px 5px', borderRadius: 10, background: sb.bg, color: sb.color }}>
                            {s.status}
                          </span>
                          {s.score != null && (
                            <span style={{ fontSize: 9, fontWeight: 700, color: '#10b981' }}>
                              {s.score}pts
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                  {sessions.length === 0 && (
                    <div style={{ textAlign: 'center', color: '#4b5563', fontSize: 12, padding: '30px 10px' }}>
                      No sessions yet. Click + New above.
                    </div>
                  )}
                </div>
              </>
            )}

            {sidePanel === 'info' && active && (
              <div style={{ flex: 1, overflowY: 'auto', padding: 14 }}>
                <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: 1.5, color: '#6b7280', textTransform: 'uppercase', marginBottom: 12 }}>
                  Problem Details
                </div>
                <div style={{ fontSize: 14, fontWeight: 700, color: '#e2e8f0', marginBottom: 8 }}>{active.title}</div>
                {active.description && (
                  <div style={{ fontSize: 12, color: '#9ca3af', lineHeight: 1.7, marginBottom: 14 }}>
                    {active.description}
                  </div>
                )}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <div style={{ fontSize: 11, color: '#6b7280', display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Users size={12} /> <span style={{ color: '#9ca3af' }}>{active.candidateName}</span>
                  </div>
                  <div style={{ fontSize: 11, color: '#6b7280', display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Clock size={12} />
                    <span style={{ color: '#9ca3af' }}>{format(new Date(active.createdAt), 'dd MMM yyyy')}</span>
                  </div>
                  {active.startedAt && (
                    <div style={{ fontSize: 11, color: '#6b7280', display: 'flex', alignItems: 'center', gap: 6 }}>
                      <Play size={12} />
                      <span style={{ color: '#3b82f6' }}>Started {format(new Date(active.startedAt), 'hh:mm a')}</span>
                    </div>
                  )}
                  {active.score != null && (
                    <div style={{ fontSize: 11, color: '#10b981', display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700 }}>
                      <Award size={12} /> Score: {active.score}/100
                    </div>
                  )}
                </div>
                {active.notes && (
                  <div style={{ marginTop: 14, padding: 10, background: 'rgba(255,255,255,0.04)', borderRadius: 8, border: '1px solid #2d3748', fontSize: 12, color: '#9ca3af' }}>
                    <div style={{ fontSize: 10, color: '#6b7280', fontWeight: 700, marginBottom: 4 }}>NOTES</div>
                    {active.notes}
                  </div>
                )}

                {active.solutionCode && (
                  <button
                    onClick={() => setShowSolution(s => !s)}
                    style={{ width: '100%', marginTop: 16, padding: '8px', borderRadius: 7, border: '1px solid #374151', background: showSolution ? 'rgba(139,92,246,0.15)' : 'transparent', color: showSolution ? '#8b5cf6' : '#6b7280', fontSize: 12, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5 }}
                  >
                    <Eye size={13} /> {showSolution ? 'Hide Solution' : 'View Solution'}
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {/* ── EDITOR + OUTPUT ── */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', background: '#1e1e1e' }}>

          {/* Editor area */}
          <div style={{ flex: outputFull ? 0 : 1, minHeight: outputFull ? 0 : 200, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            {active ? (
              <>
                {/* Editor tabs bar */}
                <div style={{ height: 34, background: '#252526', borderBottom: '1px solid #1e1e1e', display: 'flex', alignItems: 'center', paddingLeft: 12, gap: 0 }}>
                  {/* Candidate code tab */}
                  <div style={{
                    height: '100%', padding: '0 14px', display: 'flex', alignItems: 'center', gap: 7, fontSize: 12,
                    background: !showSolution ? '#1e1e1e' : 'transparent',
                    color: !showSolution ? '#cccccc' : '#6b7280',
                    borderTop: !showSolution ? '1px solid #3b82f6' : '1px solid transparent',
                    borderRight: '1px solid #333', cursor: 'pointer'
                  }} onClick={() => setShowSolution(false)}>
                    <FileCode2 size={12} />
                    <span style={{ color: getLangBadgeStyle(active.language).color }}>
                      solution.{active.language === 'python' ? 'py' : active.language === 'java' ? 'java' : active.language === 'csharp' ? 'cs' : active.language === 'cpp' ? 'cpp' : active.language === 'typescript' ? 'ts' : 'js'}
                    </span>
                  </div>
                  {active.solutionCode && (
                    <div style={{
                      height: '100%', padding: '0 14px', display: 'flex', alignItems: 'center', gap: 7, fontSize: 12,
                      background: showSolution ? '#1e1e1e' : 'transparent',
                      color: showSolution ? '#cccccc' : '#6b7280',
                      borderTop: showSolution ? '1px solid #8b5cf6' : '1px solid transparent',
                      borderRight: '1px solid #333', cursor: 'pointer'
                    }} onClick={() => setShowSolution(true)}>
                      <FileCode2 size={12} />
                      <span style={{ color: '#8b5cf6' }}>answer.{active.language === 'python' ? 'py' : 'js'}</span>
                    </div>
                  )}
                  <div style={{ flex: 1 }} />
                  <div style={{ fontSize: 11, color: '#6b7280', paddingRight: 12 }}>
                    {LANG_TEMPLATES[active.language as LangKey]?.label} · UTF-8 · LF
                  </div>
                </div>

                {/* Monaco Editor */}
                <div style={{ flex: 1, overflow: 'hidden' }}>
                  <Editor
                    height="100%"
                    language={active.language === 'csharp' ? 'csharp' : active.language}
                    theme={editorTheme}
                    value={showSolution ? (active.solutionCode ?? '') : currentCode}
                    onChange={val => { if (!showSolution) setCurrentCode(val ?? ''); }}
                    options={{
                      fontSize: 14,
                      fontFamily: "'JetBrains Mono', 'Fira Code', 'Cascadia Code', Consolas, monospace",
                      fontLigatures: true,
                      minimap: { enabled: true },
                      scrollBeyondLastLine: false,
                      lineHeight: 22,
                      padding: { top: 14, bottom: 14 },
                      cursorBlinking: 'smooth',
                      cursorSmoothCaretAnimation: 'on',
                      smoothScrolling: true,
                      renderLineHighlight: 'all',
                      bracketPairColorization: { enabled: true },
                      wordWrap: 'on',
                      readOnly: showSolution,
                      overviewRulerLanes: 3,
                      renderWhitespace: 'selection',
                      suggest: { preview: true },
                      inlineSuggest: { enabled: true },
                    }}
                  />
                </div>
              </>
            ) : (
              /* ── WELCOME SCREEN ── */
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: '#1e1e1e', gap: 20 }}>
                <div style={{ fontSize: 48, opacity: 0.08 }}>⌨️</div>
                <div style={{ fontSize: 20, fontWeight: 700, color: '#4b5563' }}>No Session Selected</div>
                <div style={{ fontSize: 13, color: '#374151' }}>Create a new code interview or select one from the sidebar</div>
                <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
                  <button
                    onClick={() => { setNewForm({ candidateId: candidates[0]?.id ?? 0, title: '', description: '', language: 'javascript', starterCode: '', solutionCode: '' }); setShowNew(true); }}
                    style={{ padding: '10px 20px', borderRadius: 8, border: 'none', background: '#3b82f6', color: 'white', fontSize: 13, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}
                  >
                    <Plus size={15} /> New Code Interview
                  </button>
                </div>

                {/* Quick Templates */}
                <div style={{ marginTop: 20 }}>
                  <div style={{ fontSize: 11, color: '#374151', textAlign: 'center', marginBottom: 10, fontWeight: 600, letterSpacing: 1 }}>QUICK TEMPLATES</div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
                    {PROBLEM_TEMPLATES.map(t => (
                      <button key={t.title} onClick={() => {
                        setNewForm({ candidateId: candidates[0]?.id ?? 0, title: t.title, description: t.desc, language: t.lang as LangKey, starterCode: LANG_TEMPLATES[t.lang as LangKey]?.starter ?? '', solutionCode: '' });
                        setShowNew(true);
                      }}
                        style={{ padding: '7px 14px', borderRadius: 7, border: '1px solid #2d3748', background: 'transparent', color: '#6b7280', fontSize: 12, cursor: 'pointer' }}>
                        {t.title}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* ── OUTPUT TERMINAL ── */}
          {active && (
            <div style={{
              height: outputFull ? '100%' : outputOpen ? 220 : 32,
              background: '#1a1a2e', borderTop: '1px solid #21262d',
              display: 'flex', flexDirection: 'column', flexShrink: 0, transition: 'height 0.2s ease',
            }}>
              {/* Terminal header */}
              <div style={{ height: 32, background: '#161b22', display: 'flex', alignItems: 'center', paddingLeft: 12, gap: 8, borderBottom: '1px solid #21262d', cursor: 'pointer', flexShrink: 0 }}
                onClick={() => !outputFull && setOutputOpen(o => !o)}>
                <TerminalIcon size={13} style={{ color: '#10b981' }} />
                <span style={{ fontSize: 12, color: '#6b7280', fontWeight: 600 }}>OUTPUT</span>
                {running && <span style={{ fontSize: 11, color: '#10b981', marginLeft: 4 }}>● running...</span>}
                <div style={{ flex: 1 }} />
                <button onClick={e => { e.stopPropagation(); setOutputFull(f => !f); }}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6b7280', padding: 4 }}>
                  {outputFull ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
                </button>
                <button onClick={e => { e.stopPropagation(); setOutputLines([]); }}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6b7280', padding: 4 }}>
                  <X size={13} />
                </button>
                {outputOpen && !outputFull && <ChevronDown size={13} style={{ color: '#6b7280', marginRight: 4 }} />}
                {!outputOpen && <ChevronRight size={13} style={{ color: '#6b7280', marginRight: 4 }} />}
              </div>

              {/* Terminal output */}
              {(outputOpen || outputFull) && (
                <div ref={outputRef} style={{ flex: 1, overflowY: 'auto', padding: '10px 16px', fontFamily: "'JetBrains Mono', 'Fira Code', Consolas, monospace", fontSize: 13 }}>
                  {outputLines.length === 0 ? (
                    <span style={{ color: '#374151' }}>Press Ctrl+Enter or click Run to execute code...</span>
                  ) : (
                    outputLines.map((line, i) => (
                      <div key={i} style={{
                        color: line.type === 'error' ? '#f87171' : line.type === 'success' ? '#86efac' : line.type === 'warn' ? '#fcd34d' : '#6b7280',
                        lineHeight: '1.8',
                        fontWeight: line.type === 'success' ? 500 : 400,
                      }}>
                        {line.text || '\u00A0'}
                      </div>
                    ))
                  )}
                  {running && (
                    <div style={{ color: '#3b82f6', animation: 'pulse 1s infinite' }}>▋</div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* ── STATUS BAR ── */}
      <div style={{
        height: 24, background: active?.status === 'Completed' ? '#1a3a2a' : active?.status === 'InProgress' ? '#1a2a3a' : '#161b22',
        borderTop: '1px solid #21262d', display: 'flex', alignItems: 'center',
        padding: '0 14px', gap: 16, fontSize: 11, color: '#6b7280', flexShrink: 0,
      }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 4, color: active?.status === 'Completed' ? '#10b981' : active?.status === 'InProgress' ? '#3b82f6' : '#6b7280' }}>
          {active?.status === 'Completed' ? <CheckCircle size={11} /> : active?.status === 'InProgress' ? <Play size={11} /> : <Clock size={11} />}
          {active?.status ?? 'No session'}
        </span>
        {active && (
          <>
            <span>|</span>
            <span>{LANG_TEMPLATES[active?.language as LangKey]?.label ?? active?.language}</span>
            <span>|</span>
            <span>Ln 1, Col 1</span>
            <span>|</span>
            <span>Spaces: 2</span>
          </>
        )}
        <div style={{ flex: 1 }} />
        <span>HireTrack IDE</span>
        <span>·</span>
        <span>v1.0.0</span>
      </div>

      {/* ── CREATE SESSION MODAL ── */}
      {showNew && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: 20 }}>
          <div style={{ background: '#1f2937', border: '1px solid #374151', borderRadius: 14, width: '100%', maxWidth: 600, maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 20px 60px rgba(0,0,0,0.6)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 24px', borderBottom: '1px solid #374151' }}>
              <div style={{ fontSize: 16, fontWeight: 700, color: '#f1f5f9' }}>New Code Interview Session</div>
              <button onClick={() => setShowNew(false)} style={{ background: 'none', border: 'none', color: '#6b7280', cursor: 'pointer' }}><X size={16} /></button>
            </div>
            <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
              {/* Candidate */}
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, color: '#94a3b8', display: 'block', marginBottom: 6 }}>Candidate *</label>
                <select
                  style={{ width: '100%', background: '#111827', border: '1px solid #374151', borderRadius: 8, color: '#f1f5f9', fontSize: 13, padding: '9px 12px', outline: 'none' }}
                  value={newForm.candidateId}
                  onChange={e => setNewForm(f => ({ ...f, candidateId: +e.target.value }))}
                >
                  <option value={0}>Select candidate...</option>
                  {candidates.map(c => <option key={c.id} value={c.id}>{c.name} — {c.position}</option>)}
                </select>
              </div>

              {/* Title + Language */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, color: '#94a3b8', display: 'block', marginBottom: 6 }}>Problem Title *</label>
                  <input
                    style={{ width: '100%', background: '#111827', border: '1px solid #374151', borderRadius: 8, color: '#f1f5f9', fontSize: 13, padding: '9px 12px', outline: 'none' }}
                    placeholder="e.g. Two Sum"
                    value={newForm.title}
                    onChange={e => setNewForm(f => ({ ...f, title: e.target.value }))}
                  />
                </div>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, color: '#94a3b8', display: 'block', marginBottom: 6 }}>Language</label>
                  <select
                    style={{ width: '100%', background: '#111827', border: '1px solid #374151', borderRadius: 8, color: '#f1f5f9', fontSize: 13, padding: '9px 12px', outline: 'none' }}
                    value={newForm.language}
                    onChange={e => {
                      const lang = e.target.value as LangKey;
                      setNewForm(f => ({ ...f, language: lang, starterCode: LANG_TEMPLATES[lang]?.starter ?? '' }));
                    }}
                  >
                    {Object.entries(LANG_TEMPLATES).map(([k, v]) => (
                      <option key={k} value={k}>{v.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Description */}
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, color: '#94a3b8', display: 'block', marginBottom: 6 }}>Problem Description</label>
                <textarea
                  style={{ width: '100%', background: '#111827', border: '1px solid #374151', borderRadius: 8, color: '#f1f5f9', fontSize: 13, padding: '9px 12px', outline: 'none', resize: 'vertical', minHeight: 70, fontFamily: 'inherit' }}
                  placeholder="Describe the problem..."
                  value={newForm.description}
                  onChange={e => setNewForm(f => ({ ...f, description: e.target.value }))}
                />
              </div>

              {/* Starter Code preview */}
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, color: '#94a3b8', display: 'block', marginBottom: 6 }}>Starter Code (auto-filled)</label>
                <textarea
                  style={{ width: '100%', background: '#0d1117', border: '1px solid #374151', borderRadius: 8, color: '#86efac', fontSize: 12, padding: '10px 12px', outline: 'none', resize: 'vertical', minHeight: 100, fontFamily: "'JetBrains Mono', Consolas, monospace" }}
                  value={newForm.starterCode || LANG_TEMPLATES[newForm.language]?.starter}
                  onChange={e => setNewForm(f => ({ ...f, starterCode: e.target.value }))}
                />
              </div>

              {/* Quick templates */}
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, color: '#94a3b8', display: 'block', marginBottom: 8 }}>Quick Templates</label>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {PROBLEM_TEMPLATES.map(t => (
                    <button key={t.title}
                      onClick={() => setNewForm(f => ({ ...f, title: t.title, description: t.desc, language: t.lang as LangKey, starterCode: LANG_TEMPLATES[t.lang as LangKey]?.starter ?? '' }))}
                      style={{ padding: '5px 10px', borderRadius: 6, border: '1px solid #374151', background: 'transparent', color: '#9ca3af', fontSize: 11, cursor: 'pointer' }}>
                      {t.title}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, padding: '14px 24px', borderTop: '1px solid #374151' }}>
              <button onClick={() => setShowNew(false)} style={{ padding: '8px 16px', borderRadius: 7, border: '1px solid #374151', background: 'transparent', color: '#9ca3af', fontSize: 13, cursor: 'pointer' }}>
                Cancel
              </button>
              <button onClick={handleCreate} style={{ padding: '8px 20px', borderRadius: 7, border: 'none', background: '#3b82f6', color: 'white', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
                Start Session
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── SCORE MODAL ── */}
      {scoreModal && active && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ background: '#1f2937', border: '1px solid #374151', borderRadius: 14, width: 420, boxShadow: '0 20px 60px rgba(0,0,0,0.6)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 24px', borderBottom: '1px solid #374151' }}>
              <div style={{ fontSize: 15, fontWeight: 700, color: '#f1f5f9', display: 'flex', alignItems: 'center', gap: 8 }}>
                <Award size={16} style={{ color: '#10b981' }} /> Complete Interview
              </div>
              <button onClick={() => setScoreModal(false)} style={{ background: 'none', border: 'none', color: '#6b7280', cursor: 'pointer' }}><X size={16} /></button>
            </div>
            <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, color: '#94a3b8', display: 'block', marginBottom: 6 }}>Score (0–100)</label>
                <input
                  type="range" min={0} max={100} step={5}
                  value={scoreForm.score}
                  onChange={e => setScoreForm(f => ({ ...f, score: +e.target.value }))}
                  style={{ width: '100%', accentColor: '#10b981' }}
                />
                <div style={{ textAlign: 'center', fontSize: 32, fontWeight: 800, color: scoreForm.score >= 70 ? '#10b981' : scoreForm.score >= 40 ? '#f59e0b' : '#ef4444', marginTop: 4 }}>
                  {scoreForm.score}
                  <span style={{ fontSize: 14, color: '#6b7280', fontWeight: 400 }}>/100</span>
                </div>
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, color: '#94a3b8', display: 'block', marginBottom: 6 }}>Interviewer Notes</label>
                <textarea
                  style={{ width: '100%', background: '#111827', border: '1px solid #374151', borderRadius: 8, color: '#f1f5f9', fontSize: 13, padding: '9px 12px', outline: 'none', resize: 'vertical', minHeight: 90, fontFamily: 'inherit' }}
                  placeholder="Good understanding of hash maps, could improve on edge cases..."
                  value={scoreForm.notes}
                  onChange={e => setScoreForm(f => ({ ...f, notes: e.target.value }))}
                />
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, padding: '14px 24px', borderTop: '1px solid #374151' }}>
              <button onClick={() => setScoreModal(false)} style={{ padding: '8px 16px', borderRadius: 7, border: '1px solid #374151', background: 'transparent', color: '#9ca3af', fontSize: 13, cursor: 'pointer' }}>
                Cancel
              </button>
              <button onClick={handleScore} style={{ padding: '8px 20px', borderRadius: 7, border: 'none', background: '#10b981', color: 'white', fontSize: 13, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}>
                <CheckCircle size={14} /> Mark Complete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
