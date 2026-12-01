import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import {
  LayoutGrid, BarChart3, Columns3, CalendarRange, SquareTerminal,
  ClipboardList, CalendarCheck2, MessageSquareText, StarIcon,
  Radar, FileCheck2, Video, CodeXml, UsersRound,
  ArrowRight, Zap,
} from 'lucide-react';

const portals = [
  {
    role: 'Admin',
    title: 'HR Admin',
    subtitle: 'Complete hiring control center',
    Icon: LayoutGrid,
    iconGrad: 'linear-gradient(135deg, #3b82f6 0%, #6366f1 100%)',
    iconShadow: '0 6px 20px rgba(59,130,246,0.35)',
    btnGrad: 'linear-gradient(135deg, #3b82f6 0%, #6366f1 100%)',
    accentColor: '#3b82f6',
    accentBg: 'rgba(59,130,246,0.07)',
    accentBorder: 'rgba(59,130,246,0.18)',
    cardBorder: 'rgba(59,130,246,0.2)',
    cardHoverBorder: 'rgba(59,130,246,0.45)',
    path: '/login/admin',
    badge: 'Full Access',
    features: [
      { label: 'Candidate Pipeline', Icon: UsersRound },
      { label: 'Analytics & Reports', Icon: BarChart3 },
      { label: 'Kanban Board', Icon: Columns3 },
      { label: 'Code Interviews', Icon: SquareTerminal },
      { label: 'Calendar View', Icon: CalendarRange },
    ],
  },
  {
    role: 'Interviewer',
    title: 'Interviewer',
    subtitle: 'Conduct interviews & submit feedback',
    Icon: ClipboardList,
    iconGrad: 'linear-gradient(135deg, #8b5cf6 0%, #ec4899 100%)',
    iconShadow: '0 6px 20px rgba(139,92,246,0.35)',
    btnGrad: 'linear-gradient(135deg, #8b5cf6 0%, #ec4899 100%)',
    accentColor: '#8b5cf6',
    accentBg: 'rgba(139,92,246,0.07)',
    accentBorder: 'rgba(139,92,246,0.18)',
    cardBorder: 'rgba(139,92,246,0.2)',
    cardHoverBorder: 'rgba(139,92,246,0.45)',
    path: '/login/interviewer',
    badge: 'Panel Member',
    features: [
      { label: 'My Schedule', Icon: CalendarCheck2 },
      { label: 'Candidate Info', Icon: UsersRound },
      { label: 'Submit Ratings', Icon: StarIcon },
      { label: 'Feedback Notes', Icon: MessageSquareText },
    ],
  },
  {
    role: 'Candidate',
    title: 'Candidate',
    subtitle: 'Track your application journey',
    Icon: Radar,
    iconGrad: 'linear-gradient(135deg, #10b981 0%, #14b8a6 100%)',
    iconShadow: '0 6px 20px rgba(16,185,129,0.35)',
    btnGrad: 'linear-gradient(135deg, #10b981 0%, #14b8a6 100%)',
    accentColor: '#10b981',
    accentBg: 'rgba(16,185,129,0.07)',
    accentBorder: 'rgba(16,185,129,0.18)',
    cardBorder: 'rgba(16,185,129,0.2)',
    cardHoverBorder: 'rgba(16,185,129,0.45)',
    path: '/login/candidate',
    badge: 'Applicant',
    features: [
      { label: 'Application Status', Icon: FileCheck2 },
      { label: 'Interview Schedule', Icon: CalendarRange },
      { label: 'Join Meetings', Icon: Video },
      { label: 'Code Tests', Icon: CodeXml },
    ],
  },
];

export default function PortalSelect() {
  const navigate = useNavigate();
  const [visible, setVisible] = useState(false);
  useEffect(() => { setTimeout(() => setVisible(true), 60); }, []);

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(145deg, #f0f4ff 0%, #e8ecf8 50%, #f0f7ff 100%)',
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      padding: '40px 20px', position: 'relative', overflow: 'hidden',
    }}>

      {/* Soft BG blobs */}
      <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: '-5%', left: '15%', width: 500, height: 500, borderRadius: '50%', background: 'radial-gradient(circle, rgba(59,130,246,0.08) 0%, transparent 70%)' }} />
        <div style={{ position: 'absolute', bottom: '0%', right: '10%', width: 400, height: 400, borderRadius: '50%', background: 'radial-gradient(circle, rgba(139,92,246,0.07) 0%, transparent 70%)' }} />
        <div style={{ position: 'absolute', top: '40%', left: '-5%', width: 300, height: 300, borderRadius: '50%', background: 'radial-gradient(circle, rgba(16,185,129,0.06) 0%, transparent 70%)' }} />
        {/* Dot grid */}
        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(rgba(59,130,246,0.12) 1px, transparent 1px)', backgroundSize: '36px 36px' }} />
      </div>

      <style>{`
        @keyframes fadeUp { from{opacity:0;transform:translateY(22px)} to{opacity:1;transform:translateY(0)} }
        @keyframes pulseGlow { 0%,100%{opacity:1} 50%{opacity:0.5} }
        .pcard { transition: transform 0.25s cubic-bezier(0.34,1.4,0.64,1), box-shadow 0.22s ease, border-color 0.2s; }
        .pcard:hover { transform: translateY(-8px) scale(1.01) !important; }
      `}</style>

      {/* Header */}
      <div style={{
        textAlign: 'center', marginBottom: 48,
        opacity: visible ? 1 : 0, transform: visible ? 'none' : 'translateY(18px)',
        transition: 'all 0.55s cubic-bezier(0.4,0,0.2,1)', position: 'relative', zIndex: 1,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, marginBottom: 14 }}>
          <div style={{
            width: 52, height: 52, borderRadius: 14,
            background: 'linear-gradient(135deg, #3b82f6, #6366f1)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 8px 24px rgba(59,130,246,0.35)',
          }}>
            <Zap size={26} color="white" strokeWidth={2.5} />
          </div>
          <div style={{ textAlign: 'left' }}>
            <div style={{ fontSize: 30, fontWeight: 900, letterSpacing: -1.2, color: '#0f172a' }}>
              HireTrack
            </div>
            <div style={{ fontSize: 12, color: '#94a3b8', letterSpacing: 0.5, marginTop: -2 }}>
              Interview Management Suite
            </div>
          </div>
        </div>
        <p style={{ fontSize: 15, color: '#64748b', letterSpacing: 0.1 }}>
          Choose your portal to continue
        </p>
      </div>

      {/* Cards */}
      <div style={{ display: 'flex', gap: 22, flexWrap: 'wrap', justifyContent: 'center', maxWidth: 1080, position: 'relative', zIndex: 1 }}>
        {portals.map((p, idx) => {
          const PortalIcon = p.Icon;
          return (
            <div
              key={p.role}
              className="pcard"
              onClick={() => navigate(p.path)}
              style={{
                width: 308,
                background: 'white',
                border: `1px solid ${p.cardBorder}`,
                borderRadius: 20,
                padding: '28px 24px 24px',
                cursor: 'pointer',
                opacity: visible ? 1 : 0,
                transform: visible ? 'translateY(0)' : 'translateY(28px)',
                transition: `opacity 0.5s ease ${idx * 0.1}s, transform 0.5s ease ${idx * 0.1}s`,
                boxShadow: `0 2px 20px ${p.accentBg}, 0 1px 4px rgba(15,23,42,0.06)`,
                position: 'relative', overflow: 'hidden',
              }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = p.cardHoverBorder; e.currentTarget.style.boxShadow = `0 16px 48px ${p.accentBg}, 0 4px 12px rgba(15,23,42,0.08)`; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = p.cardBorder; e.currentTarget.style.boxShadow = `0 2px 20px ${p.accentBg}, 0 1px 4px rgba(15,23,42,0.06)`; }}
            >
              {/* Top accent line */}
              <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: p.iconGrad, borderRadius: '20px 20px 0 0' }} />

              <div style={{ position: 'relative', zIndex: 1, paddingTop: 8 }}>
                {/* Icon */}
                <div style={{
                  width: 54, height: 54, borderRadius: 14,
                  background: p.iconGrad,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  marginBottom: 16, boxShadow: p.iconShadow,
                }}>
                  <PortalIcon size={26} color="white" strokeWidth={1.75} />
                </div>

                {/* Badge */}
                <div style={{
                  display: 'inline-flex', alignItems: 'center', gap: 5,
                  padding: '3px 10px', borderRadius: 20, marginBottom: 10,
                  fontSize: 10.5, fontWeight: 700, letterSpacing: 0.4,
                  background: p.accentBg, color: p.accentColor,
                  border: `1px solid ${p.accentBorder}`,
                }}>
                  <div style={{ width: 5, height: 5, borderRadius: '50%', background: p.accentColor, animation: 'pulseGlow 2s infinite' }} />
                  {p.badge}
                </div>

                <h3 style={{ fontSize: 20, fontWeight: 800, color: '#0f172a', margin: '0 0 6px', letterSpacing: -0.5 }}>
                  {p.title}
                </h3>
                <p style={{ fontSize: 13, color: '#64748b', marginBottom: 20, lineHeight: 1.55 }}>
                  {p.subtitle}
                </p>

                {/* Features */}
                <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 22px', display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {p.features.map(({ label, Icon: FIcon }) => (
                    <li key={label} style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                      <div style={{
                        width: 26, height: 26, borderRadius: 7, flexShrink: 0,
                        background: p.accentBg, border: `1px solid ${p.accentBorder}`,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                      }}>
                        <FIcon size={13} color={p.accentColor} strokeWidth={2} />
                      </div>
                      <span style={{ fontSize: 12.5, color: '#475569', fontWeight: 500 }}>{label}</span>
                    </li>
                  ))}
                </ul>

                {/* CTA */}
                <button style={{
                  width: '100%', padding: '12px 0', borderRadius: 12, border: 'none',
                  cursor: 'pointer', background: p.btnGrad, color: 'white',
                  fontSize: 13.5, fontWeight: 700, letterSpacing: -0.1,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7,
                  boxShadow: `0 4px 16px ${p.accentBg.replace('0.07', '0.4')}, inset 0 1px 0 rgba(255,255,255,0.15)`,
                  transition: 'all 0.2s', fontFamily: 'inherit',
                }}
                  onMouseEnter={e => { e.currentTarget.style.transform = 'scale(1.02)'; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = 'scale(1)'; }}
                >
                  Enter {p.title} Portal <ArrowRight size={15} strokeWidth={2.5} />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <p style={{ color: '#cbd5e1', fontSize: 12, marginTop: 48, position: 'relative', zIndex: 1 }}>
        © 2026 HireTrack · Interview Management Suite
      </p>
    </div>
  );
}
