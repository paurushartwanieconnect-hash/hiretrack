import { useState } from 'react';
import { Outlet, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutGrid, TrendingUp, UsersRound, Columns3,
  CalendarRange, CalendarDays, UserRoundCog, BriefcaseBusiness,
  SquareTerminal, BellDot, Search, ChevronRight, X,
  LogOut, UserRound, CalendarCheck2, CalendarClock,
  UserPlus, MessageCircleWarning, Zap,
} from 'lucide-react';
import { getCandidates } from '../api/candidates';
import { getInterviews } from '../api/interviews';
import { useAuth } from '../context/AuthContext';
import type { Candidate, Interview } from '../types';

/* ── Nav config with individual accent colors ─────────────────── */
const navGroups = [
  {
    label: 'Main',
    items: [
      { path: '/admin/dashboard',      label: 'Dashboard',     icon: LayoutGrid,       color: '#3b82f6', bg: 'rgba(59,130,246,0.12)'  },
      { path: '/admin/analytics',      label: 'Analytics',     icon: TrendingUp,       color: '#f97316', bg: 'rgba(249,115,22,0.12)',  badge: 'NEW' },
    ]
  },
  {
    label: 'Candidates',
    items: [
      { path: '/admin/candidates',     label: 'Candidates',    icon: UsersRound,       color: '#8b5cf6', bg: 'rgba(139,92,246,0.12)' },
      { path: '/admin/kanban',         label: 'Kanban Board',  icon: Columns3,         color: '#ec4899', bg: 'rgba(236,72,153,0.12)',  badge: 'NEW' },
    ]
  },
  {
    label: 'Interviews',
    items: [
      { path: '/admin/interviews',     label: 'Interviews',    icon: CalendarRange,    color: '#10b981', bg: 'rgba(16,185,129,0.12)' },
      { path: '/admin/calendar',       label: 'Calendar',      icon: CalendarDays,     color: '#06b6d4', bg: 'rgba(6,182,212,0.12)',   badge: 'NEW' },
    ]
  },
  {
    label: 'Team',
    items: [
      { path: '/admin/interviewers',   label: 'Interviewers',  icon: UserRoundCog,     color: '#f59e0b', bg: 'rgba(245,158,11,0.12)' },
      { path: '/admin/jobs',           label: 'Job Positions', icon: BriefcaseBusiness,color: '#6366f1', bg: 'rgba(99,102,241,0.12)' },
    ]
  },
  {
    label: 'Coding',
    items: [
      { path: '/admin/code-interview', label: 'Code Interview',icon: SquareTerminal,   color: '#14b8a6', bg: 'rgba(20,184,166,0.12)',  badge: 'IDE' },
    ]
  },
];

type SearchResult = { type: 'candidate' | 'interview'; label: string; sub: string; path: string };

export default function Layout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const allItems = navGroups.flatMap(g => g.items);
  const current = allItems.find(n => location.pathname.startsWith(n.path));

  const [searchOpen, setSearchOpen]   = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [notifOpen, setNotifOpen]     = useState(false);

  const notifications = [
    { title: 'Interview Scheduled', desc: 'Anjali Verma – Technical Round at 3 PM',  time: '5m ago',  icon: CalendarClock,       color: '#3b82f6', bg: 'rgba(59,130,246,0.1)'  },
    { title: 'New Application',     desc: 'Rohit Gupta applied for Product Manager', time: '32m ago', icon: UserPlus,            color: '#10b981', bg: 'rgba(16,185,129,0.1)'  },
    { title: 'Feedback Pending',    desc: '2 interviews need your feedback',          time: '2h ago',  icon: MessageCircleWarning,color: '#f59e0b', bg: 'rgba(245,158,11,0.1)'  },
  ];

  const handleSearch = async (q: string) => {
    setSearchQuery(q);
    if (q.length < 2) { setSearchResults([]); return; }
    try {
      const [cands, ivs] = await Promise.all([getCandidates(undefined, q), getInterviews()]);
      setSearchResults([
        ...cands.data.slice(0, 4).map((c: Candidate) => ({
          type: 'candidate' as const, label: c.name, sub: `${c.position} · ${c.status}`, path: '/admin/candidates'
        })),
        ...ivs.data.filter((iv: Interview) => iv.candidateName.toLowerCase().includes(q.toLowerCase())).slice(0, 3).map((iv: Interview) => ({
          type: 'interview' as const, label: iv.candidateName, sub: `${iv.type} · ${iv.status}`, path: '/admin/interviews'
        })),
      ]);
    } catch { /* ignore */ }
  };

  const initials = (name?: string) => name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() ?? 'PA';

  return (
    <div className="app-shell">

      {/* ═══ SIDEBAR ═══════════════════════════════════════════════ */}
      <aside style={{
        width: 'var(--sidebar-width)', minWidth: 'var(--sidebar-width)',
        background: 'linear-gradient(180deg, #1e1b4b 0%, #312e81 40%, #1e3a5f 100%)',
        display: 'flex', flexDirection: 'column', overflow: 'hidden',
        boxShadow: '4px 0 24px rgba(30,27,75,0.25)',
        position: 'relative',
      }}>
        {/* BG pattern */}
        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(rgba(255,255,255,0.03) 1px, transparent 1px)', backgroundSize: '20px 20px', pointerEvents: 'none' }} />
        {/* Top glow */}
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 160, background: 'radial-gradient(ellipse at 50% 0%, rgba(139,92,246,0.25) 0%, transparent 70%)', pointerEvents: 'none' }} />

        {/* Brand */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '20px 20px 18px', borderBottom: '1px solid rgba(255,255,255,0.08)', position: 'relative', zIndex: 1 }}>
          <div style={{
            width: 38, height: 38, borderRadius: 11,
            background: 'linear-gradient(135deg, #818cf8, #c084fc)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 4px 16px rgba(129,140,248,0.5), inset 0 1px 0 rgba(255,255,255,0.2)',
          }}>
            <Zap size={20} color="white" strokeWidth={2.5} />
          </div>
          <div>
            <div style={{ fontSize: 15, fontWeight: 800, color: 'white', letterSpacing: -0.4 }}>HireTrack</div>
            <div style={{ fontSize: 10.5, color: 'rgba(255,255,255,0.4)', letterSpacing: 0.3 }}>Interview Suite</div>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: '10px 10px', overflowY: 'auto', position: 'relative', zIndex: 1 }}>
          <style>{`
            .snav-item { display:flex; align-items:center; gap:10px; padding:9px 10px; border-radius:10px; color:rgba(255,255,255,0.65); text-decoration:none; transition:all 0.18s ease; position:relative; border:1px solid transparent; margin-bottom:2px; }
            .snav-item:hover { background:rgba(255,255,255,0.08); color:white; border-color:rgba(255,255,255,0.1); }
            .snav-item.active { background:rgba(255,255,255,0.12); color:white; border-color:rgba(255,255,255,0.15); box-shadow:0 2px 12px rgba(0,0,0,0.15); }
            .snav-label { flex:1; font-size:13px; font-weight:500; letter-spacing:-0.1px; }
            .snav-arrow { opacity:0; transition:opacity 0.15s; }
            .snav-item:hover .snav-arrow, .snav-item.active .snav-arrow { opacity:1; }
            .snav-section { font-size:9px; font-weight:700; letter-spacing:1.5px; text-transform:uppercase; color:rgba(255,255,255,0.3); padding:12px 10px 6px; }
          `}</style>

          {navGroups.map(group => (
            <div key={group.label}>
              <div className="snav-section">{group.label}</div>
              {group.items.map(({ path, label, icon: Icon, color, bg, badge }) => (
                <NavLink key={path} to={path} className={({ isActive }) => `snav-item ${isActive ? 'active' : ''}`}>
                  {/* Colored icon box */}
                  <div style={{
                    width: 30, height: 30, borderRadius: 8, flexShrink: 0,
                    background: bg,
                    border: `1px solid ${color}30`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    transition: 'all 0.18s',
                  }}>
                    <Icon size={15} color={color} strokeWidth={2} />
                  </div>
                  <span className="snav-label">{label}</span>
                  {badge ? (
                    <span style={{
                      fontSize: 9, fontWeight: 800, padding: '2px 6px', borderRadius: 6, letterSpacing: 0.5,
                      background: badge === 'IDE' ? 'rgba(20,184,166,0.25)' : badge === 'NEW' ? 'rgba(16,185,129,0.25)' : 'rgba(139,92,246,0.25)',
                      color: badge === 'IDE' ? '#5eead4' : badge === 'NEW' ? '#6ee7b7' : '#c4b5fd',
                      border: `1px solid ${badge === 'IDE' ? 'rgba(20,184,166,0.3)' : 'rgba(16,185,129,0.3)'}`,
                    }}>{badge}</span>
                  ) : (
                    <ChevronRight size={12} className="snav-arrow" style={{ color: 'rgba(255,255,255,0.4)' }} />
                  )}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        {/* User card */}
        <div style={{ padding: '12px', borderTop: '1px solid rgba(255,255,255,0.08)', position: 'relative', zIndex: 1 }}>
          <div style={{
            display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px',
            borderRadius: 12, background: 'rgba(255,255,255,0.07)',
            border: '1px solid rgba(255,255,255,0.1)', cursor: 'pointer',
            transition: 'background 0.15s',
          }}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.12)'}
            onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.07)'}
          >
            <div style={{
              width: 32, height: 32, borderRadius: '50%', flexShrink: 0,
              background: 'linear-gradient(135deg, #818cf8, #c084fc)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 11, fontWeight: 700, color: 'white',
              boxShadow: '0 0 0 2px rgba(129,140,248,0.4)',
            }}>
              {initials(user?.name)}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 12.5, fontWeight: 600, color: 'white', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.name ?? 'HR Admin'}</div>
              <div style={{ fontSize: 10.5, color: 'rgba(255,255,255,0.4)' }}>HR Admin</div>
            </div>
            <button
              onClick={() => { signOut(); navigate('/'); }}
              title="Logout"
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.4)', display: 'flex', padding: 4, borderRadius: 6, transition: 'color 0.15s' }}
              onMouseEnter={e => e.currentTarget.style.color = '#f87171'}
              onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.4)'}
            >
              <LogOut size={14} />
            </button>
          </div>
        </div>
      </aside>

      {/* ═══ MAIN AREA ══════════════════════════════════════════════ */}
      <div className="main-area">

        {/* Topbar */}
        <header style={{
          height: 'var(--topbar-height)',
          background: 'white',
          borderBottom: '1px solid var(--border)',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '0 24px', flexShrink: 0,
          boxShadow: '0 1px 8px rgba(15,23,42,0.06)',
        }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              {current && (
                <div style={{
                  width: 28, height: 28, borderRadius: 8, flexShrink: 0,
                  background: (allItems.find(i => i.path === current.path) as any)?.bg ?? 'var(--blue-bg)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  {current.icon && <current.icon size={14} color={(allItems.find(i => i.path === current.path) as any)?.color ?? 'var(--blue)'} strokeWidth={2} />}
                </div>
              )}
              <h1 style={{ fontSize: 17, fontWeight: 700, color: 'var(--text-primary)', letterSpacing: -0.4 }}>
                {current?.label ?? 'HireTrack'}
              </h1>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11.5, color: 'var(--text-muted)', paddingLeft: 36 }}>
              <span>Home</span><ChevronRight size={11} /><span style={{ color: 'var(--blue)', fontWeight: 500 }}>{current?.label}</span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {/* Search */}
            <div style={{ position: 'relative' }}>
              <div className="search-box" onClick={() => setSearchOpen(true)}
                style={{ background: '#f7f8fc', border: '1.5px solid var(--border)', borderRadius: 10, display: 'flex', alignItems: 'center', gap: 8, padding: '7px 14px', transition: 'all 0.2s' }}>
                <Search size={15} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
                <input placeholder="Search..." className="search-input" value={searchQuery}
                  onChange={e => handleSearch(e.target.value)} onFocus={() => setSearchOpen(true)}
                  style={{ background: 'none', border: 'none', outline: 'none', color: 'var(--text-primary)', fontSize: 13, width: 180, fontFamily: 'inherit' }}
                />
                {searchQuery && <button onClick={() => { setSearchQuery(''); setSearchResults([]); }} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', display: 'flex' }}><X size={13} /></button>}
              </div>
              {searchOpen && searchResults.length > 0 && (
                <div style={{ position: 'absolute', top: '110%', left: 0, minWidth: 320, background: 'white', border: '1px solid var(--border)', borderRadius: 12, zIndex: 200, boxShadow: 'var(--shadow-lg)', overflow: 'hidden' }}>
                  {searchResults.map((r, i) => (
                    <div key={i} onClick={() => { navigate(r.path); setSearchOpen(false); setSearchQuery(''); setSearchResults([]); }}
                      style={{ padding: '10px 14px', cursor: 'pointer', borderBottom: i < searchResults.length - 1 ? '1px solid var(--border)' : 'none', display: 'flex', alignItems: 'center', gap: 10, transition: 'background 0.12s' }}
                      onMouseEnter={e => e.currentTarget.style.background = '#f7f8fc'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                      <div style={{ width: 30, height: 30, borderRadius: 8, background: r.type === 'candidate' ? 'rgba(139,92,246,0.1)' : 'rgba(16,185,129,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        {r.type === 'candidate' ? <UserRound size={15} style={{ color: '#8b5cf6' }} /> : <CalendarCheck2 size={15} style={{ color: '#10b981' }} />}
                      </div>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>{r.label}</div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{r.sub}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Notifications */}
            <div style={{ position: 'relative' }}>
              <button style={{
                width: 36, height: 36, borderRadius: 10,
                background: 'linear-gradient(135deg, #f0f4ff, #e8ecf8)',
                border: '1.5px solid var(--border)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                cursor: 'pointer', color: '#6366f1', position: 'relative',
                transition: 'all 0.15s', boxShadow: '0 1px 4px rgba(99,102,241,0.12)',
              }}
                onClick={() => setNotifOpen(o => !o)}
                onMouseEnter={e => { e.currentTarget.style.background = 'linear-gradient(135deg, #e8ecf8, #dde2f4)'; e.currentTarget.style.boxShadow = '0 4px 12px rgba(99,102,241,0.2)'; }}
                onMouseLeave={e => { e.currentTarget.style.background = 'linear-gradient(135deg, #f0f4ff, #e8ecf8)'; e.currentTarget.style.boxShadow = '0 1px 4px rgba(99,102,241,0.12)'; }}
              >
                <BellDot size={17} />
                <span style={{ position: 'absolute', top: -3, right: -3, width: 15, height: 15, borderRadius: '50%', background: 'linear-gradient(135deg, #f97316, #ef4444)', color: 'white', fontSize: 8, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '2px solid white' }}>
                  {notifications.length}
                </span>
              </button>

              {notifOpen && (
                <div style={{ position: 'absolute', right: 0, top: '110%', width: 340, background: 'white', border: '1px solid var(--border)', borderRadius: 16, zIndex: 200, boxShadow: '0 12px 48px rgba(15,23,42,0.14)', overflow: 'hidden' }}>
                  <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f7f8fc' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)' }}>Notifications</span>
                      <span style={{ fontSize: 11, fontWeight: 700, padding: '1px 7px', borderRadius: 10, background: 'rgba(59,130,246,0.1)', color: '#3b82f6', border: '1px solid rgba(59,130,246,0.15)' }}>{notifications.length} new</span>
                    </div>
                    <button onClick={() => setNotifOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', display: 'flex', padding: 4, borderRadius: 6 }}><X size={14} /></button>
                  </div>
                  {notifications.map((n, i) => {
                    const Icon = n.icon;
                    return (
                      <div key={i} style={{ padding: '13px 18px', borderBottom: i < notifications.length - 1 ? '1px solid var(--border)' : 'none', cursor: 'pointer', transition: 'background 0.12s' }}
                        onMouseEnter={e => e.currentTarget.style.background = '#f7f8fc'}
                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                        <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                          <div style={{ width: 36, height: 36, borderRadius: 10, background: n.bg, border: `1px solid ${n.color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                            <Icon size={17} style={{ color: n.color }} />
                          </div>
                          <div style={{ flex: 1 }}>
                            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 2 }}>{n.title}</div>
                            <div style={{ fontSize: 11.5, color: 'var(--text-secondary)', lineHeight: 1.4 }}>{n.desc}</div>
                            <div style={{ fontSize: 10.5, color: 'var(--text-muted)', marginTop: 4 }}>{n.time}</div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  <div style={{ padding: '11px 18px', textAlign: 'center', borderTop: '1px solid var(--border)', background: '#f7f8fc' }}>
                    <button style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 12, color: '#3b82f6', fontWeight: 600, fontFamily: 'inherit' }}>Mark all as read</button>
                  </div>
                </div>
              )}
            </div>

            {/* Avatar */}
            <div style={{
              width: 36, height: 36, borderRadius: '50%',
              background: 'linear-gradient(135deg, #818cf8, #c084fc)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 12, fontWeight: 700, color: 'white', cursor: 'pointer',
              boxShadow: '0 2px 8px rgba(129,140,248,0.4)',
            }} title={user?.name}>
              {initials(user?.name)}
            </div>
          </div>
        </header>

        {/* Overlay */}
        {(searchOpen && searchResults.length > 0 || notifOpen) && (
          <div style={{ position: 'fixed', inset: 0, zIndex: 100 }}
            onClick={() => { setSearchOpen(false); setNotifOpen(false); setSearchResults([]); }} />
        )}

        <main className="page-content"><Outlet /></main>
      </div>
    </div>
  );
}
