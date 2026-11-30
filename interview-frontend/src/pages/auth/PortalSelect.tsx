import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';

const portals = [
  {
    role: 'Admin',
    title: 'HR Admin',
    subtitle: 'Complete hiring control center',
    emoji: '🏢',
    grad: 'linear-gradient(135deg, #4f8ef7 0%, #6366f1 100%)',
    glow: 'rgba(79,142,247,0.25)',
    border: 'rgba(79,142,247,0.3)',
    hoverBorder: 'rgba(79,142,247,0.6)',
    path: '/login/admin',
    badge: 'Full Access',
    badgeColor: '#4f8ef7',
    badgeBg: 'rgba(79,142,247,0.12)',
    features: ['Candidate Pipeline', 'Analytics & Reports', 'Kanban Board', 'Code Interviews', 'Calendar View'],
  },
  {
    role: 'Interviewer',
    title: 'Interviewer',
    subtitle: 'Conduct interviews & submit feedback',
    emoji: '👨‍💼',
    grad: 'linear-gradient(135deg, #8b5cf6 0%, #ec4899 100%)',
    glow: 'rgba(139,92,246,0.25)',
    border: 'rgba(139,92,246,0.3)',
    hoverBorder: 'rgba(139,92,246,0.6)',
    path: '/login/interviewer',
    badge: 'Panel Member',
    badgeColor: '#8b5cf6',
    badgeBg: 'rgba(139,92,246,0.12)',
    features: ['My Schedule', 'Candidate Info', 'Submit Ratings', 'Feedback Notes'],
  },
  {
    role: 'Candidate',
    title: 'Candidate',
    subtitle: 'Track your application journey',
    emoji: '🎯',
    grad: 'linear-gradient(135deg, #10b981 0%, #14b8a6 100%)',
    glow: 'rgba(16,185,129,0.25)',
    border: 'rgba(16,185,129,0.3)',
    hoverBorder: 'rgba(16,185,129,0.6)',
    path: '/login/candidate',
    badge: 'Applicant',
    badgeColor: '#10b981',
    badgeBg: 'rgba(16,185,129,0.12)',
    features: ['Application Status', 'Interview Schedule', 'Join Meeting Links', 'Code Tests'],
  },
];

export default function PortalSelect() {
  const navigate = useNavigate();
  const [visible, setVisible] = useState(false);

  useEffect(() => { setTimeout(() => setVisible(true), 50); }, []);

  return (
    <div style={{
      minHeight: '100vh',
      background: '#040812',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '40px 20px',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Animated background orbs */}
      <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: '-10%', left: '20%', width: 500, height: 500, borderRadius: '50%', background: 'radial-gradient(circle, rgba(79,142,247,0.06) 0%, transparent 70%)', animation: 'float1 8s ease-in-out infinite' }} />
        <div style={{ position: 'absolute', bottom: '-5%', right: '15%', width: 400, height: 400, borderRadius: '50%', background: 'radial-gradient(circle, rgba(139,92,246,0.05) 0%, transparent 70%)', animation: 'float2 10s ease-in-out infinite' }} />
        <div style={{ position: 'absolute', top: '40%', left: '-5%', width: 300, height: 300, borderRadius: '50%', background: 'radial-gradient(circle, rgba(16,185,129,0.04) 0%, transparent 70%)', animation: 'float3 7s ease-in-out infinite' }} />
        {/* Grid pattern */}
        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'linear-gradient(rgba(79,142,247,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(79,142,247,0.03) 1px, transparent 1px)', backgroundSize: '48px 48px' }} />
      </div>

      <style>{`
        @keyframes float1 { 0%,100%{transform:translate(0,0)} 50%{transform:translate(30px,-20px)} }
        @keyframes float2 { 0%,100%{transform:translate(0,0)} 50%{transform:translate(-20px,30px)} }
        @keyframes float3 { 0%,100%{transform:translate(0,0)} 50%{transform:translate(20px,20px)} }
        @keyframes fadeUp { from{opacity:0;transform:translateY(24px)} to{opacity:1;transform:translateY(0)} }
        .portal-card-inner { transition: transform 0.25s cubic-bezier(0.4,0,0.2,1), box-shadow 0.25s cubic-bezier(0.4,0,0.2,1), border-color 0.25s; }
        .portal-card-inner:hover { transform: translateY(-8px) scale(1.01); }
      `}</style>

      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: 48, opacity: visible ? 1 : 0, transform: visible ? 'none' : 'translateY(20px)', transition: 'all 0.6s cubic-bezier(0.4,0,0.2,1)', position: 'relative', zIndex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, marginBottom: 16 }}>
          <div style={{
            width: 52, height: 52, borderRadius: 14,
            background: 'linear-gradient(135deg, #4f8ef7, #6366f1)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 22, fontWeight: 900, color: 'white',
            boxShadow: '0 0 32px rgba(79,142,247,0.4), inset 0 1px 0 rgba(255,255,255,0.2)',
          }}>H</div>
          <div style={{ textAlign: 'left' }}>
            <div style={{ fontSize: 28, fontWeight: 900, letterSpacing: -1, background: 'linear-gradient(135deg, #f0f4ff 0%, #8fa4c8 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
              HireTrack
            </div>
            <div style={{ fontSize: 12, color: '#4a5d80', letterSpacing: 0.5, marginTop: -2 }}>Interview Management Suite</div>
          </div>
        </div>
        <div style={{ fontSize: 15, color: '#4a5d80', letterSpacing: 0.2 }}>
          Choose your portal to continue
        </div>
      </div>

      {/* Portal Cards */}
      <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap', justifyContent: 'center', maxWidth: 1050, position: 'relative', zIndex: 1 }}>
        {portals.map((p, idx) => (
          <div
            key={p.role}
            onClick={() => navigate(p.path)}
            className="portal-card-inner"
            style={{
              width: 300,
              background: 'linear-gradient(135deg, rgba(13,21,38,0.9) 0%, rgba(7,13,26,0.95) 100%)',
              border: `1px solid ${p.border}`,
              borderRadius: 20,
              padding: '28px 24px',
              cursor: 'pointer',
              opacity: visible ? 1 : 0,
              transform: visible ? 'none' : 'translateY(30px)',
              transition: `opacity 0.5s ease ${idx * 0.1}s, transform 0.5s ease ${idx * 0.1}s`,
              boxShadow: `0 0 40px ${p.glow}`,
              position: 'relative',
              overflow: 'hidden',
            }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = p.hoverBorder; e.currentTarget.style.boxShadow = `0 20px 60px ${p.glow}, 0 0 0 1px ${p.border}`; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = p.border; e.currentTarget.style.boxShadow = `0 0 40px ${p.glow}`; }}
          >
            {/* BG glow */}
            <div style={{ position: 'absolute', top: -60, right: -60, width: 150, height: 150, borderRadius: '50%', background: `radial-gradient(circle, ${p.glow} 0%, transparent 70%)`, pointerEvents: 'none' }} />
            {/* Grid texture */}
            <div style={{ position: 'absolute', inset: 0, backgroundImage: `linear-gradient(${p.border} 1px, transparent 1px), linear-gradient(90deg, ${p.border} 1px, transparent 1px)`, backgroundSize: '30px 30px', opacity: 0.15, pointerEvents: 'none' }} />

            <div style={{ position: 'relative', zIndex: 1 }}>
              {/* Emoji */}
              <div style={{ fontSize: 40, marginBottom: 14, lineHeight: 1 }}>{p.emoji}</div>

              {/* Badge */}
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '3px 10px', borderRadius: 20, fontSize: 10, fontWeight: 700, background: p.badgeBg, color: p.badgeColor, border: `1px solid ${p.badgeColor}30`, marginBottom: 10, letterSpacing: 0.4 }}>
                <div style={{ width: 5, height: 5, borderRadius: '50%', background: p.badgeColor, animation: 'pulse-soft 2s infinite' }} />
                {p.badge}
              </div>

              <h3 style={{ fontSize: 20, fontWeight: 800, color: '#f0f4ff', margin: '0 0 6px', letterSpacing: -0.5 }}>{p.title}</h3>
              <p style={{ fontSize: 13, color: '#4a5d80', marginBottom: 20, lineHeight: 1.5 }}>{p.subtitle}</p>

              {/* Features */}
              <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 22px', display: 'flex', flexDirection: 'column', gap: 7 }}>
                {p.features.map(f => (
                  <li key={f} style={{ fontSize: 12, color: '#8fa4c8', display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ width: 4, height: 4, borderRadius: '50%', background: p.badgeColor, flexShrink: 0, boxShadow: `0 0 6px ${p.badgeColor}` }} />
                    {f}
                  </li>
                ))}
              </ul>

              {/* CTA */}
              <button
                style={{ width: '100%', padding: '11px 0', borderRadius: 11, border: 'none', cursor: 'pointer', background: p.grad, color: 'white', fontSize: 13.5, fontWeight: 700, letterSpacing: -0.1, boxShadow: `0 4px 16px ${p.glow}, inset 0 1px 0 rgba(255,255,255,0.15)`, transition: 'all 0.2s', fontFamily: 'inherit' }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'scale(1.02)'; e.currentTarget.style.boxShadow = `0 8px 24px ${p.glow}, inset 0 1px 0 rgba(255,255,255,0.15)`; }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'scale(1)'; e.currentTarget.style.boxShadow = `0 4px 16px ${p.glow}, inset 0 1px 0 rgba(255,255,255,0.15)`; }}
              >
                Enter Portal →
              </button>
            </div>
          </div>
        ))}
      </div>

      <p style={{ color: '#1a2540', fontSize: 12, marginTop: 44, position: 'relative', zIndex: 1 }}>
        © 2026 HireTrack · Interview Management Suite
      </p>
    </div>
  );
}
