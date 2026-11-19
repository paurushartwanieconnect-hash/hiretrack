import { Outlet, NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  CalendarCheck,
  UserCheck,
  Briefcase,
  Bell,
  Search,
  ChevronRight,
  Code2,
} from 'lucide-react';

const navItems = [
  { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/candidates', label: 'Candidates', icon: Users },
  { path: '/interviews', label: 'Interviews', icon: CalendarCheck },
  { path: '/interviewers', label: 'Interviewers', icon: UserCheck },
  { path: '/jobs', label: 'Job Positions', icon: Briefcase },
  { path: '/code-interview', label: 'Code Interview', icon: Code2 },
];

export default function Layout() {
  const location = useLocation();
  const current = navItems.find(n => location.pathname.startsWith(n.path));

  return (
    <div className="app-shell">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="brand-icon">
            <span>H</span>
          </div>
          <div className="brand-text">
            <span className="brand-name">HireTrack</span>
            <span className="brand-sub">Interview Suite</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          <span className="nav-section-label">Main Menu</span>
          {navItems.slice(0, 5).map(({ path, label, icon: Icon }) => (
            <NavLink key={path} to={path} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
              <span className="nav-icon"><Icon size={18} /></span>
              <span className="nav-label">{label}</span>
              <ChevronRight size={14} className="nav-arrow" />
            </NavLink>
          ))}
          <span className="nav-section-label" style={{ marginTop: 8 }}>Coding</span>
          <NavLink to="/code-interview" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
            <span className="nav-icon"><Code2 size={18} /></span>
            <span className="nav-label">Code Interview</span>
            <span style={{ fontSize: 9, fontWeight: 700, padding: '2px 5px', borderRadius: 4, background: 'rgba(139,92,246,0.2)', color: '#8b5cf6', border: '1px solid rgba(139,92,246,0.3)', letterSpacing: 0.5 }}>IDE</span>
          </NavLink>
        </nav>

        <div className="sidebar-footer">
          <div className="user-card">
            <div className="user-avatar">PA</div>
            <div className="user-info">
              <span className="user-name">Paurush Artwani</span>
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
              <span>Home</span>
              <ChevronRight size={12} />
              <span>{current?.label}</span>
            </div>
          </div>
          <div className="topbar-right">
            <div className="search-box">
              <Search size={16} className="search-icon" />
              <input placeholder="Quick search..." className="search-input" />
            </div>
            <button className="icon-btn notif-btn">
              <Bell size={18} />
              <span className="notif-badge">3</span>
            </button>
            <div className="topbar-avatar">PA</div>
          </div>
        </header>

        {/* Page Content */}
        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
