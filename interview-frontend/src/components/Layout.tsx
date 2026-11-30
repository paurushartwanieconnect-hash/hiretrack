import { useState } from 'react';
import { Outlet, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  // Sidebar nav
  LayoutGrid,          // Dashboard
  TrendingUp,          // Analytics
  UsersRound,          // Candidates
  Columns3,            // Kanban
  CalendarRange,       // Interviews
  CalendarDays,        // Calendar
  UserRoundCog,        // Interviewers
  BriefcaseBusiness,   // Job Positions
  SquareTerminal,      // Code Interview
  // Topbar
  BellDot,
  Search,
  ChevronRight,
  X,
  SunMedium,
  MoonStar,
  LogOut,
  // Search results
  UserRound,
  CalendarCheck2,
  // Notifications
  CalendarClock,
  UserPlus,
  MessageCircleWarning,
} from 'lucide-react';
import { getCandidates } from '../api/candidates';
import { getInterviews } from '../api/interviews';
import { useAuth } from '../context/AuthContext';
import type { Candidate, Interview } from '../types';

const navGroups = [
  {
    label: 'Main',
    items: [
      { path: '/admin/dashboard',  label: 'Dashboard',    icon: LayoutGrid },
      { path: '/admin/analytics',  label: 'Analytics',    icon: TrendingUp,       badge: 'NEW' },
    ]
  },
  {
    label: 'Candidates',
    items: [
      { path: '/admin/candidates', label: 'Candidates',   icon: UsersRound },
      { path: '/admin/kanban',     label: 'Kanban Board', icon: Columns3,         badge: 'NEW' },
    ]
  },
  {
    label: 'Interviews',
    items: [
      { path: '/admin/interviews', label: 'Interviews',   icon: CalendarRange },
      { path: '/admin/calendar',   label: 'Calendar',     icon: CalendarDays,     badge: 'NEW' },
    ]
  },
  {
    label: 'Team',
    items: [
      { path: '/admin/interviewers', label: 'Interviewers',  icon: UserRoundCog },
      { path: '/admin/jobs',         label: 'Job Positions', icon: BriefcaseBusiness },
    ]
  },
  {
    label: 'Coding',
    items: [
      { path: '/admin/code-interview', label: 'Code Interview', icon: SquareTerminal, badge: 'IDE' },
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

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  const notifications = [
    { title: 'Interview Scheduled', desc: 'Anjali Verma – Technical Round at 3 PM', time: '5m ago', icon: CalendarClock, color: '#4f8ef7', bg: 'rgba(79,142,247,0.12)' },
    { title: 'New Application',     desc: 'Rohit Gupta applied for Product Manager', time: '32m ago', icon: UserPlus, color: '#10b981', bg: 'rgba(16,185,129,0.12)' },
    { title: 'Feedback Pending',    desc: '2 interviews need your feedback',          time: '2h ago',  icon: MessageCircleWarning, color: '#fbbf24', bg: 'rgba(251,191,36,0.12)' },
  ];

  const handleSearch = async (q: string) => {
    setSearchQuery(q);
    if (q.length < 2) { setSearchResults([]); return; }
    setSearching(true);
    try {
      const [cands, ivs] = await Promise.all([getCandidates(undefined, q), getInterviews()]);
      const results: SearchResult[] = [
        ...cands.data.slice(0, 4).map((c: Candidate) => ({
          type: 'candidate' as const, label: c.name, sub: `${c.position} · ${c.status}`, path: '/admin/candidates'
        })),
        ...ivs.data.filter((iv: Interview) => iv.candidateName.toLowerCase().includes(q.toLowerCase())).slice(0, 3).map((iv: Interview) => ({
          type: 'interview' as const, label: iv.candidateName, sub: `${iv.type} Interview · ${iv.status}`, path: '/admin/interviews'
        })),
      ];
      setSearchResults(results);
    } finally { setSearching(false); }
  };

  return (
    <div className="app-shell">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="brand-icon"><span>H</span></div>
          <div className="brand-text">
            <span className="brand-name">HireTrack</span>
            <span className="brand-sub">Interview Suite</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          {navGroups.map(group => (
            <div key={group.label}>
              <span className="nav-section-label">{group.label}</span>
              {group.items.map(({ path, label, icon: Icon, badge }) => (
                <NavLink key={path} to={path} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
                  <span className="nav-icon"><Icon size={17} /></span>
                  <span className="nav-label">{label}</span>
                  {badge && (
                    <span style={{
                      fontSize: 9, fontWeight: 700, padding: '2px 5px', borderRadius: 4, letterSpacing: 0.5,
                      background: badge === 'IDE' ? 'rgba(139,92,246,0.2)' : 'rgba(16,185,129,0.2)',
                      color: badge === 'IDE' ? '#8b5cf6' : '#10b981',
                      border: `1px solid ${badge === 'IDE' ? 'rgba(139,92,246,0.3)' : 'rgba(16,185,129,0.3)'}`,
                    }}>{badge}</span>
                  )}
                  {!badge && <ChevronRight size={13} className="nav-arrow" />}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="user-card">
            <div className="user-avatar">{user?.name?.split(' ').map(n => n[0]).join('').slice(0,2).toUpperCase() ?? 'PA'}</div>
            <div className="user-info">
              <span className="user-name">{user?.name ?? 'HR Admin'}</span>
              <span className="user-role">HR Admin</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main */}
      <div className="main-area">
        {/* Topbar */}
        <header className="topbar">
          <div className="topbar-left">
            <h1 className="page-title">{current?.label ?? 'HireTrack'}</h1>
            <div className="breadcrumb">
              <span>Home</span><ChevronRight size={12} /><span>{current?.label}</span>
            </div>
          </div>
          <div className="topbar-right">
            {/* Global Search */}
            <div style={{ position: 'relative' }}>
              <div className="search-box" onClick={() => setSearchOpen(true)}>
                <Search size={15} className="search-icon" />
                <input
                  placeholder="Search everything... (Ctrl+K)"
                  className="search-input"
                  value={searchQuery}
                  onChange={e => handleSearch(e.target.value)}
                  onFocus={() => setSearchOpen(true)}
                />
                {searchQuery && (
                  <button onClick={() => { setSearchQuery(''); setSearchResults([]); }} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: 2 }}>
                    <X size={13} />
                  </button>
                )}
              </div>
              {searchOpen && searchResults.length > 0 && (
                <div style={{ position: 'absolute', top: '110%', left: 0, width: '100%', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 10, zIndex: 200, boxShadow: 'var(--shadow)', overflow: 'hidden', minWidth: 320 }}>
                  {searchResults.map((r, i) => (
                    <div key={i}
                      onClick={() => { navigate(r.path); setSearchOpen(false); setSearchQuery(''); setSearchResults([]); }}
                      style={{ padding: '10px 14px', cursor: 'pointer', borderBottom: i < searchResults.length - 1 ? '1px solid var(--border)' : 'none', display: 'flex', alignItems: 'center', gap: 10 }}
                      onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-card-hover)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                    >
                      <span style={{ fontSize: 16 }}>{r.type === 'candidate' ? <UserRound size={16} style={{color:'var(--blue)'}} /> : <CalendarCheck2 size={16} style={{color:'var(--green)'}} />}</span>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>{r.label}</div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{r.sub}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Theme toggle */}
            <button className="icon-btn" onClick={() => setTheme(t => t === 'dark' ? 'light' : 'dark')} title="Toggle theme">
              {theme === 'dark' ? <SunMedium size={16} /> : <MoonStar size={16} />}
            </button>

            {/* Notifications */}
            <div style={{ position: 'relative' }}>
              <button className="icon-btn notif-btn" onClick={() => setNotifOpen(o => !o)}>
                <BellDot size={17} />
                <span className="notif-badge">{notifications.length}</span>
              </button>
              {notifOpen && (
                <div style={{ position: 'absolute', right: 0, top: '110%', width: 328, background: 'var(--bg-card)', border: '1px solid var(--border-md)', borderRadius: 16, zIndex: 200, boxShadow: 'var(--shadow-lg)', overflow: 'hidden' }}>
                  <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)' }}>Notifications</span>
                      <span style={{ marginLeft: 8, fontSize: 11, fontWeight: 700, padding: '1px 7px', borderRadius: 10, background: 'var(--blue-bg)', color: 'var(--blue)' }}>{notifications.length} new</span>
                    </div>
                    <button onClick={() => setNotifOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', display: 'flex' }}><X size={15} /></button>
                  </div>
                  {notifications.map((n, i) => {
                    const Icon = n.icon;
                    return (
                      <div key={i} style={{ padding: '13px 18px', borderBottom: i < notifications.length - 1 ? '1px solid var(--border)' : 'none', cursor: 'pointer', transition: 'background 0.15s' }}
                        onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.03)'}
                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                        <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                          <div style={{ width: 34, height: 34, borderRadius: 9, background: n.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                            <Icon size={16} style={{ color: n.color }} />
                          </div>
                          <div style={{ flex: 1 }}>
                            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 2 }}>{n.title}</div>
                            <div style={{ fontSize: 11.5, color: 'var(--text-muted)', lineHeight: 1.4 }}>{n.desc}</div>
                            <div style={{ fontSize: 10.5, color: 'var(--text-dim)', marginTop: 5 }}>{n.time}</div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  <div style={{ padding: '11px 18px', textAlign: 'center', borderTop: '1px solid var(--border)', background: 'rgba(0,0,0,0.1)' }}>
                    <button style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 12, color: 'var(--blue)', fontWeight: 600, fontFamily: 'inherit' }}>Mark all as read</button>
                  </div>
                </div>
              )}
            </div>

            <div className="topbar-avatar" title={user?.name ?? 'Admin'}>{user?.name?.split(' ').map(n => n[0]).join('').slice(0,2).toUpperCase() ?? 'PA'}</div>
            <button
              onClick={() => { signOut(); navigate('/'); }}
              style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '6px 12px', borderRadius: 8, border: '1px solid var(--border)', background: 'transparent', color: 'var(--text-muted)', cursor: 'pointer', fontSize: 12, fontWeight: 600, fontFamily: 'inherit', transition: 'all 0.15s' }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--border-md)'; e.currentTarget.style.color = 'var(--text-primary)'; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text-muted)'; }}
            >
              <LogOut size={13} /> Logout
            </button>
          </div>
        </header>

        {/* Overlay to close dropdowns */}
        {(searchOpen && searchResults.length > 0 || notifOpen) && (
          <div style={{ position: 'fixed', inset: 0, zIndex: 100 }}
            onClick={() => { setSearchOpen(false); setNotifOpen(false); setSearchResults([]); }} />
        )}

        <main className="page-content"><Outlet /></main>
      </div>
    </div>
  );
}
