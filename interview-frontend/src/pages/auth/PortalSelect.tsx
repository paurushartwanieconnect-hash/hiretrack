import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import {
  LayoutGrid, UsersRound, BarChart3, Columns3, CalendarRange,
  SquareTerminal, UserRoundCog, BriefcaseBusiness, CalendarDays,
  // Interviewer portal icons
  ClipboardList, Star, MessageSquareText, CalendarCheck2,
  // Candidate portal icons
  Radar, Video, CodeXml, FileCheck2,
  // Feature check icon
  CircleCheck,
  // Arrow
  ArrowRight,
  // Brand icon fallback
  Zap,
} from 'lucide-react';

// ── Portal icon sets ─────────────────────────────────────────────
const ADMIN_ICON  = LayoutGrid;
const IVIEW_ICON  = ClipboardList;
const CAND_ICON   = Radar;

const portals = [
  {
    role: 'Admin',
    title: 'HR Admin',
    subtitle: 'Complete hiring control center',
    Icon: ADMIN_ICON,
    iconBg: 'linear-gradient(135deg, #4f8ef7 0%, #6366f1 100%)',
    iconShadow: '0 8px 24px rgba(79,142,247,0.45)',
    grad: 'linear-gradient(135deg, #4f8ef7 0%, #6366f1 100%)',
    glow: 'rgba(79,142,247,0.22)',
    border: 'rgba(79,142,247,0.28)',
    hoverBorder: 'rgba(79,142,247,0.6)',
    path: '/login/admin',
    badge: 'Full Access',
    badgeColor: '#4f8ef7',
    badgeBg: 'rgba(79,142,247,0.1)',
    features: [
      { label: 'Candidate Pipeline', Icon: UsersRound },
      { label: 'Analytics & Reports', Icon: BarChart3 },
      { label: 'Kanban Board', Icon: Columns3 },
      { label: 'Code Interviews', Icon: SquareTerminal },
      { label: 'Calendar View', Icon: CalendarDays },
    ],
  },
  {
    role: 'Interviewer',
    title: 'Interviewer',
    subtitle: 'Conduct interviews & submit feedback',
    Icon: IVIEW_ICON,
    iconBg: 'linear-gradient(135deg, #8b5cf6 0%, #ec4899 100%)',
    iconShadow: '0 8px 24px rgba(139,92,246,0.45)',
    grad: 'linear-gradient(135deg, #8b5cf6 0%, #ec4899 100%)',
    glow: 'rgba(139,92,246,0.22)',
    border: 'rgba(139,92,246,0.28)',
    hoverBorder: 'rgba(139,92,246,0.6)',
    path: '/login/interviewer',
    badge: 'Panel Member',
    badgeColor: '#a78bfa',
    badgeBg: 'rgba(139,92,246,0.1)',
    features: [
      { label: 'My Schedule', Icon: CalendarCheck2 },
      { label: 'Candidate Info', Icon: UsersRound },
      { label: 'Submit Ratings', Icon: Star },
      { label: 'Feedback Notes', Icon: MessageSquareText },
    ],
  },
  {
    role: 'Candidate',
    title: 'Candidate',
    subtitle: 'Track your application journey',
    Icon: CAND_ICON,
    iconBg: 'linear-gradient(135deg, #10b981 0%, #14b8a6 100%)',
    iconShadow: '0 8px 24px rgba(16,185,129,0.45)',
    grad: 'linear-gradient(135deg, #10b981 0%, #14b8a6 100%)',
    glow: 'rgba(16,185,129,0.22)',
    border: 'rgba(16,185,129,0.28)',
    hoverBorder: 'rgba(16,185,129,0.6)',
    path: '/login/candidate',
    badge: 'Applicant',
    badgeColor: '#34d399',
    badgeBg: 'rgba(16,185,129,0.1)',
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
      minHeight: '100vh', background: '#040812',
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      padding: '40px 20px', position: 'relative', overflow: 'hidden',
    }}>

      {/* ── Background ── */}
      <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: '-5%', left: '15%', width: 560, height: 560, borderRadius: '50%', background: 'radial-gradient(circle, rgba(79,142,247,0.055) 0%, transparent 70%)', animation: 'fl1 9s ease-in-out infinite' }} />
        <div style={{ position: 'absolute', bottom: '0%', right: '10%', width: 440, height: 440, borderRadius: '50%', background: 'radial-gradient(circle, rgba(139,92,246,0.045) 0%, transparent 70%)', animation: 'fl2 11s ease-in-out infinite' }} />
        <div style={{ position: 'absolute', top: '45%', left: '-3%', width: 320, height: 320, borderRadius: '50%', background: 'radial-gradient(circle, rgba(16,185,129,0.04) 0%, transparent 70%)', animation: 'fl3 8s ease-in-out infinite' }} />
        {/* dot-grid */}
        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(rgba(79,142,247,0.09) 1px, transparent 1px)', backgroundSize: '36px 36px' }} />
      </div>

      <style>{`
        @keyframes fl1  { 0%,100%{transform:translate(0,0)}    50%{transform:translate(28px,-18px)} }
        @keyframes fl2  { 0%,100%{transform:translate(0,0)}    50%{transform:translate(-18px,26px)} }
        @keyframes fl3  { 0%,100%{transform:translate(0,0)}    50%{transform:translate(18px,18px)}  }
        @keyframes fadeUp { from{opacity:0;transform:translateY(22px)} to{opacity:1;transform:translateY(0)} }
        .pcard { transition: transform 0.26s cubic-bezier(0.34,1.56,0.64,1), box-shadow 0.22s ease, border-color 0.22s ease; cursor: pointer; }
        .pcard:hover { transform: translateY(-10px) scale(1.015) !important; }
        .pcard:active { transform: translateY(-4px) scale(1.005) !important; }
        @keyframes pulseGlow { 0%,100%{opacity:1} 50%{opacity:0.55} }
      `}</style>

      {/* ── Logo / Header ── */}
      <div style={{
        textAlign: 'center', marginBottom: 52,
        opacity: visible ? 1 : 0,
        transform: visible ? 'none' : 'translateY(18px)',
        transition: 'all 0.55s cubic-bezier(0.4,0,0.2,1)',
        position: 'relative', zIndex: 1,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, marginBottom: 14 }}>
          {/* Brand icon — proper SVG icon */}
          <div style={{
            width: 54, height: 54, borderRadius: 15,
            background: 'linear-gradient(135deg, #4f8ef7, #6366f1)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 0 36px rgba(79,142,247,0.45), inset 0 1px 0 rgba(255,255,255,0.2)',
          }}>
            <Zap size={26} color="white" strokeWidth={2.5} />
          </div>
          <div style={{ textAlign: 'left' }}>
            <div style={{ fontSize: 30, fontWeight: 900, letterSpacing: -1.2, background: 'linear-gradient(135deg, #f0f4ff 0%, #7a9fd4 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
              HireTrack
            </div>
            <div style={{ fontSize: 12, color: '#3a4f70', letterSpacing: 0.6, marginTop: -1 }}>
              Interview Management Suite
            </div>
          </div>
        </div>
        <p style={{ fontSize: 15, color: '#3a4f70', letterSpacing: 0.1, margin: 0 }}>
          Choose your portal to continue
        </p>
      </div>

      {/* ── Portal Cards ── */}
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
                background: 'linear-gradient(145deg, rgba(12,20,38,0.96) 0%, rgba(6,12,24,0.98) 100%)',
                border: `1px solid ${p.border}`,
                borderRadius: 22,
                padding: '28px 24px 24px',
                opacity: visible ? 1 : 0,
                transform: visible ? 'translateY(0)' : 'translateY(28px)',
                transition: `opacity 0.5s ease ${idx * 0.12}s, transform 0.5s ease ${idx * 0.12}s`,
                boxShadow: `0 4px 48px ${p.glow}, inset 0 1px 0 rgba(255,255,255,0.03)`,
                position: 'relative', overflow: 'hidden',
              }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = p.hoverBorder; e.currentTarget.style.boxShadow = `0 24px 72px ${p.glow}, 0 0 0 1px ${p.border}`; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = p.border; e.currentTarget.style.boxShadow = `0 4px 48px ${p.glow}, inset 0 1px 0 rgba(255,255,255,0.03)`; }}
            >
              {/* BG accent glow */}
              <div style={{ position: 'absolute', top: -50, right: -50, width: 160, height: 160, borderRadius: '50%', background: `radial-gradient(circle, ${p.glow} 0%, transparent 70%)`, pointerEvents: 'none' }} />
              {/* Top shimmer line */}
              <div style={{ position: 'absolute', top: 0, left: '15%', right: '15%', height: 1, background: `linear-gradient(90deg, transparent, ${p.badgeColor}60, transparent)`, pointerEvents: 'none' }} />

              <div style={{ position: 'relative', zIndex: 1 }}>

                {/* ── Portal Icon ── */}
                <div style={{
                  width: 56, height: 56, borderRadius: 15,
                  background: p.iconBg,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  marginBottom: 18,
                  boxShadow: p.iconShadow,
                }}>
                  <PortalIcon size={26} color="white" strokeWidth={1.75} />
                </div>

                {/* Badge */}
                <div style={{
                  display: 'inline-flex', alignItems: 'center', gap: 6,
                  padding: '4px 11px', borderRadius: 20,
                  fontSize: 10.5, fontWeight: 700, letterSpacing: 0.5,
                  background: p.badgeBg, color: p.badgeColor,
                  border: `1px solid ${p.badgeColor}35`,
                  marginBottom: 12,
                }}>
                  <div style={{ width: 5, height: 5, borderRadius: '50%', background: p.badgeColor, animation: 'pulseGlow 2.2s ease-in-out infinite' }} />
                  {p.badge}
                </div>

                <h3 style={{ fontSize: 21, fontWeight: 800, color: '#eef2ff', margin: '0 0 6px', letterSpacing: -0.6 }}>
                  {p.title}
                </h3>
                <p style={{ fontSize: 13, color: '#3a4f70', marginBottom: 22, lineHeight: 1.55 }}>
                  {p.subtitle}
                </p>

                {/* Feature list with icons */}
                <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 24px', display: 'flex', flexDirection: 'column', gap: 9 }}>
                  {p.features.map(({ label, Icon: FIcon }) => (
                    <li key={label} style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                      <div style={{
                        width: 26, height: 26, borderRadius: 7, flexShrink: 0,
                        background: p.badgeBg,
                        border: `1px solid ${p.badgeColor}25`,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                      }}>
                        <FIcon size={13} color={p.badgeColor} strokeWidth={2} />
                      </div>
                      <span style={{ fontSize: 12.5, color: '#7a9abf', fontWeight: 500 }}>{label}</span>
                    </li>
                  ))}
                </ul>

                {/* CTA Button */}
                <button
                  style={{
                    width: '100%', padding: '12px 0', borderRadius: 12, border: 'none',
                    cursor: 'pointer', background: p.grad, color: 'white',
                    fontSize: 13.5, fontWeight: 700, letterSpacing: -0.1,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7,
                    boxShadow: `0 4px 20px ${p.glow}, inset 0 1px 0 rgba(255,255,255,0.18)`,
                    transition: 'all 0.2s', fontFamily: 'inherit',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.transform = 'scale(1.03)'; e.currentTarget.style.boxShadow = `0 8px 28px ${p.glow}, inset 0 1px 0 rgba(255,255,255,0.18)`; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = 'scale(1)'; e.currentTarget.style.boxShadow = `0 4px 20px ${p.glow}, inset 0 1px 0 rgba(255,255,255,0.18)`; }}
                >
                  Enter {p.title} Portal
                  <ArrowRight size={15} strokeWidth={2.5} />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <p style={{ color: '#1a2540', fontSize: 12, marginTop: 48, position: 'relative', zIndex: 1, letterSpacing: 0.3 }}>
        © 2026 HireTrack · Interview Management Suite
      </p>
    </div>
  );
}
