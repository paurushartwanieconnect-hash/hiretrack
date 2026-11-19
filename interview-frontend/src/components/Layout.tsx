import { useState } from 'react';
import { Outlet, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Users, CalendarCheck, UserCheck, Briefcase,
  Bell, Search, ChevronRight, Code2, BarChart3, Kanban,
  Calendar, X, TrendingUp, Sun, Moon
} from 'lucide-react';
import { getCandidates } from '../api/candidates';
import { getInterviews } from '../api/interviews';
import { useAuth } from '../context/AuthContext';
import type { Candidate, Interview } from '../types';

const navGroups = [
  {
    label: 'Main',
    items: [
      { path: '/admin/dashboard',  label: 'Dashboard',   icon: LayoutDashboard },
      { path: '/admin/analytics',  label: 'Analytics',   icon: BarChart3,  badge: 'NEW' },
    ]
  },
  {
    label: 'Candidates',
    items: [
      { path: '/admin/candidates', label: 'Candidates',  icon: Users },
      { path: '/admin/kanban',     label: 'Kanban Board', icon: Kanban,     badge: 'NEW' },
    ]
  },
  {
    label: 'Interviews',
    items: [
      { path: '/admin/interviews', label: 'Interviews',  icon: CalendarCheck },
      { path: '/admin/calendar',   label: 'Calendar',    icon: Calendar,   badge: 'NEW' },
    ]
  },
  {
    label: 'Team',
    items: [
      { path: '/admin/interviewers', label: 'Interviewers', icon: UserCheck },
      { path: '/admin/jobs',         label: 'Job Positions', icon: Briefcase },
    ]
  },
  {
    label: 'Coding',
    items: [
      { path: '/admin/code-interview', label: 'Code Interview', icon: Code2, badge: 'IDE' },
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
    { title: 'Interview Scheduled', desc: 'Anjali Verma – Technical Round at 3 PM', time: '5m ago', color: '#3b82f6', dot: '🗓' },
    { title: 'New Application', desc: 'Rohit Gupta applied for Product Manager', time: '32m ago', color: '#10b981', dot: '👤' },
    { title: 'Feedback Pending', desc: '2 interviews completed without feedback', time: '2h ago', color: '#f59e0b', dot: '⚠️' },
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
                      <span style={{ fontSize: 16 }}>{r.type === 'candidate' ? '👤' : '🗓'}</span>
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
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </button>

            {/* Notifications */}
            <div style={{ position: 'relative' }}>
              <button className="icon-btn notif-btn" onClick={() => setNotifOpen(o => !o)}>
                <Bell size={18} />
                <span className="notif-badge">{notifications.length}</span>
              </button>
              {notifOpen && (
                <div style={{ position: 'absolute', right: 0, top: '110%', width: 320, background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 14, zIndex: 200, boxShadow: 'var(--shadow)', overflow: 'hidden' }}>
                  <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)' }}>Notifications</span>
                    <button onClick={() => setNotifOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}><X size={14} /></button>
                  </div>
                  {notifications.map((n, i) => (
                    <div key={i} style={{ padding: '12px 16px', borderBottom: i < notifications.length - 1 ? '1px solid var(--border)' : 'none', cursor: 'pointer' }}
                      onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-card-hover)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                      <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                        <span style={{ fontSize: 20, flexShrink: 0 }}>{n.dot}</span>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 2 }}>{n.title}</div>
                          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{n.desc}</div>
                          <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 4 }}>{n.time}</div>
                        </div>
                      </div>
                    </div>
                  ))}
                  <div style={{ padding: '10px 16px', textAlign: 'center' }}>
                    <button style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 12, color: 'var(--accent)', fontWeight: 600 }}>Mark all as read</button>
                  </div>
                </div>
              )}
            </div>

            <div className="topbar-avatar" title={user?.name ?? 'Admin'}>{user?.name?.split(' ').map(n => n[0]).join('').slice(0,2).toUpperCase() ?? 'PA'}</div>
            <button
              onClick={() => { signOut(); navigate('/'); }}
              style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '6px 12px', borderRadius: 8, border: '1px solid var(--border)', background: 'transparent', color: 'var(--text-muted)', cursor: 'pointer', fontSize: 12, fontWeight: 600 }}
              title="Logout"
            >
              ⎋ Logout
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
