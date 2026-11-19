import { useNavigate } from 'react-router-dom';

export default function PortalSelect() {
  const navigate = useNavigate();

  const portals = [
    {
      role: 'Admin',
      title: 'HR Admin',
      subtitle: 'Manage entire hiring pipeline',
      icon: '🏢',
      features: ['Candidates', 'Interviews', 'Analytics', 'Job Posts', 'Code Interviews'],
      gradient: 'linear-gradient(135deg, #3b82f6 0%, #6366f1 100%)',
      border: 'rgba(99,102,241,0.4)',
      path: '/login/admin',
      badge: 'Full Access',
      badgeBg: 'rgba(99,102,241,0.2)',
      badgeColor: '#6366f1',
    },
    {
      role: 'Interviewer',
      title: 'Interviewer',
      subtitle: 'Conduct interviews & submit feedback',
      icon: '👨‍💼',
      features: ['My Schedule', 'Candidate Info', 'Submit Feedback', 'Rate Candidates'],
      gradient: 'linear-gradient(135deg, #8b5cf6 0%, #a855f7 100%)',
      border: 'rgba(139,92,246,0.4)',
      path: '/login/interviewer',
      badge: 'Panel Member',
      badgeBg: 'rgba(139,92,246,0.2)',
      badgeColor: '#8b5cf6',
    },
    {
      role: 'Candidate',
      title: 'Candidate',
      subtitle: 'Track your application journey',
      icon: '🎯',
      features: ['Application Status', 'Interview Schedule', 'Code Tests', 'Feedback'],
      gradient: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
      border: 'rgba(16,185,129,0.4)',
      path: '/login/candidate',
      badge: 'Applicant',
      badgeBg: 'rgba(16,185,129,0.2)',
      badgeColor: '#10b981',
    },
  ];

  return (
    <div style={{
      minHeight: '100vh', background: '#0a0f1e',
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      padding: '40px 20px',
    }}>
      {/* Background glow */}
      <div style={{ position: 'fixed', top: '20%', left: '50%', transform: 'translateX(-50%)', width: 600, height: 600, background: 'radial-gradient(circle, rgba(59,130,246,0.08) 0%, transparent 70%)', pointerEvents: 'none' }} />

      {/* Logo */}
      <div style={{ textAlign: 'center', marginBottom: 48 }}>
        <div style={{ width: 60, height: 60, borderRadius: 16, background: 'linear-gradient(135deg,#3b82f6,#8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26, fontWeight: 900, color: 'white', margin: '0 auto 16px', boxShadow: '0 8px 32px rgba(59,130,246,0.3)' }}>
          H
        </div>
        <h1 style={{ fontSize: 32, fontWeight: 800, color: '#f1f5f9', letterSpacing: -1, margin: 0 }}>
          HireTrack
        </h1>
        <p style={{ color: '#64748b', marginTop: 6, fontSize: 15 }}>
          Interview Management System
        </p>
      </div>

      <h2 style={{ fontSize: 18, fontWeight: 600, color: '#94a3b8', marginBottom: 32, textAlign: 'center' }}>
        Select your portal to continue
      </h2>

      {/* Portal cards */}
      <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap', justifyContent: 'center', maxWidth: 1000 }}>
        {portals.map(p => (
          <div
            key={p.role}
            onClick={() => navigate(p.path)}
            style={{
              width: 290, padding: 28, borderRadius: 20, cursor: 'pointer',
              background: '#0f172a',
              border: `1px solid ${p.border}`,
              transition: 'all 0.25s',
              position: 'relative', overflow: 'hidden',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.transform = 'translateY(-6px)';
              e.currentTarget.style.boxShadow = `0 20px 60px ${p.border}`;
              e.currentTarget.style.borderColor = p.border.replace('0.4', '0.7');
            }}
            onMouseLeave={e => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = 'none';
              e.currentTarget.style.borderColor = p.border;
            }}
          >
            {/* Gradient bg accent */}
            <div style={{ position: 'absolute', top: -40, right: -40, width: 120, height: 120, borderRadius: '50%', background: p.gradient, opacity: 0.08, pointerEvents: 'none' }} />

            {/* Icon */}
            <div style={{ fontSize: 44, marginBottom: 14, lineHeight: 1 }}>{p.icon}</div>

            {/* Badge */}
            <div style={{ display: 'inline-flex', padding: '3px 10px', borderRadius: 20, fontSize: 10, fontWeight: 700, background: p.badgeBg, color: p.badgeColor, border: `1px solid ${p.badgeColor}40`, marginBottom: 10 }}>
              {p.badge}
            </div>

            <h3 style={{ fontSize: 20, fontWeight: 800, color: '#f1f5f9', margin: '0 0 6px' }}>{p.title}</h3>
            <p style={{ fontSize: 13, color: '#64748b', marginBottom: 20, lineHeight: 1.5 }}>{p.subtitle}</p>

            <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 24px', display: 'flex', flexDirection: 'column', gap: 6 }}>
              {p.features.map(f => (
                <li key={f} style={{ fontSize: 12, color: '#94a3b8', display: 'flex', alignItems: 'center', gap: 7 }}>
                  <span style={{ width: 5, height: 5, borderRadius: '50%', background: p.badgeColor, flexShrink: 0 }} />
                  {f}
                </li>
              ))}
            </ul>

            <button style={{
              width: '100%', padding: '11px 0', borderRadius: 10, border: 'none', cursor: 'pointer',
              background: p.gradient, color: 'white', fontSize: 14, fontWeight: 700,
              transition: 'opacity 0.15s',
            }}
              onMouseEnter={e => e.currentTarget.style.opacity = '0.9'}
              onMouseLeave={e => e.currentTarget.style.opacity = '1'}
            >
              Enter {p.title} Portal →
            </button>
          </div>
        ))}
      </div>

      <p style={{ color: '#334155', fontSize: 12, marginTop: 40 }}>
        © 2026 HireTrack · Interview Management Suite
      </p>
    </div>
  );
}
