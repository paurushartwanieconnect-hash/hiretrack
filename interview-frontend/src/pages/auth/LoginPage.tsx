import { useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { Eye, EyeOff, ArrowLeft, Loader2, LayoutGrid, ClipboardList, Radar, Zap } from 'lucide-react';
import toast from 'react-hot-toast';
import { login, registerCandidate } from '../../api/auth';
import { useAuth } from '../../context/AuthContext';

type PortalType = 'admin' | 'interviewer' | 'candidate';

const ICON_MAP = {
  admin:       LayoutGrid,
  interviewer: ClipboardList,
  candidate:   Radar,
} as const;

const CONFIGS: Record<PortalType, {
  title: string; subtitle: string; grad: string; glow: string;
  color: string; border: string; demoEmail: string; demoPass: string; canRegister: boolean;
}> = {
  admin: {
    title: 'HR Admin',
    subtitle: 'Complete hiring pipeline at your fingertips',
    grad: 'linear-gradient(135deg, #4f8ef7 0%, #6366f1 100%)',
    glow: 'rgba(79,142,247,0.3)',
    color: '#4f8ef7',
    border: 'rgba(79,142,247,0.25)',
    demoEmail: 'admin@hiretrack.com',
    demoPass: 'admin123',
    canRegister: false,
  },
  interviewer: {
    title: 'Interviewer',
    subtitle: 'View schedule, conduct interviews, submit feedback',
    grad: 'linear-gradient(135deg, #8b5cf6 0%, #ec4899 100%)',
    glow: 'rgba(139,92,246,0.3)',
    color: '#8b5cf6',
    border: 'rgba(139,92,246,0.25)',
    demoEmail: 'rahul@company.com',
    demoPass: 'rahul123',
    canRegister: false,
  },
  candidate: {
    title: 'Candidate',
    subtitle: 'Track your application and interview journey',
    grad: 'linear-gradient(135deg, #10b981 0%, #14b8a6 100%)',
    glow: 'rgba(16,185,129,0.3)',
    color: '#10b981',
    border: 'rgba(16,185,129,0.25)',
    demoEmail: 'anjali@gmail.com',
    demoPass: 'anjali123',
    canRegister: true,
  },
};

export default function LoginPage() {
  const { portalType } = useParams<{ portalType: string }>();
  const portal = (portalType as PortalType) ?? 'admin';
  const cfg = CONFIGS[portal] ?? CONFIGS.admin;
  const PortalIcon = ICON_MAP[portal] ?? LayoutGrid;

  const navigate = useNavigate();
  const { signIn } = useAuth();

  const [isRegister, setIsRegister] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', position: '' });

  const inp = (field: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm(f => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.email || !form.password) { toast.error('Email and password required'); return; }
    if (isRegister && !form.name) { toast.error('Name is required'); return; }
    setLoading(true);
    try {
      const res = isRegister
        ? await registerCandidate({ name: form.name, email: form.email, password: form.password, phone: form.phone, position: form.position })
        : await login(form.email, form.password);
      signIn(res.data);
      toast.success(`Welcome, ${res.data.name}!`);
      if (res.data.role === 'Admin') navigate('/admin/dashboard');
      else if (res.data.role === 'Interviewer') navigate('/portal/interviewer');
      else navigate('/portal/candidate');
    } catch (err: unknown) {
      toast.error((err as Error).message ?? 'Login failed');
    } finally { setLoading(false); }
  };

  const fillDemo = () => setForm(f => ({ ...f, email: cfg.demoEmail, password: cfg.demoPass }));

  const inputStyle: React.CSSProperties = {
    width: '100%',
    background: 'rgba(255,255,255,0.04)',
    border: '1px solid rgba(99,130,190,0.15)',
    borderRadius: 11,
    color: '#f0f4ff',
    fontSize: 14,
    padding: '12px 14px',
    outline: 'none',
    boxSizing: 'border-box',
    fontFamily: 'inherit',
    transition: 'all 0.2s',
  };

  const labelStyle: React.CSSProperties = {
    fontSize: 11.5,
    fontWeight: 600,
    color: '#8fa4c8',
    display: 'block',
    marginBottom: 6,
    letterSpacing: 0.2,
  };

  return (
    <div style={{ minHeight: '100vh', background: '#040812', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20, position: 'relative', overflow: 'hidden' }}>

      {/* BG */}
      <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none' }}>
        <div style={{ position: 'absolute', top: '15%', left: '10%', width: 400, height: 400, borderRadius: '50%', background: `radial-gradient(circle, ${cfg.glow.replace('0.3','0.07')} 0%, transparent 70%)` }} />
        <div style={{ position: 'absolute', bottom: '15%', right: '10%', width: 300, height: 300, borderRadius: '50%', background: `radial-gradient(circle, ${cfg.glow.replace('0.3','0.05')} 0%, transparent 70%)` }} />
        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'linear-gradient(rgba(79,142,247,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(79,142,247,0.025) 1px, transparent 1px)', backgroundSize: '48px 48px' }} />
      </div>

      <div style={{ width: '100%', maxWidth: 420, position: 'relative', zIndex: 1 }}>
        <style>{`
          @keyframes fadeUp { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
          @keyframes spin   { to { transform: rotate(360deg); } }
          .l-card { animation: fadeUp 0.4s ease; }
          .login-input:focus { border-color: ${cfg.color} !important; background: ${cfg.glow.replace('0.3','0.06')} !important; box-shadow: 0 0 0 3px ${cfg.glow.replace('0.3','0.14')} !important; }
          .login-input:hover:not(:focus) { border-color: rgba(99,130,190,0.3) !important; }
        `}</style>

        {/* Back link */}
        <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#4a5d80', textDecoration: 'none', fontSize: 13, marginBottom: 24, transition: 'color 0.15s' }}
          onMouseEnter={e => e.currentTarget.style.color = cfg.color}
          onMouseLeave={e => e.currentTarget.style.color = '#4a5d80'}>
          <ArrowLeft size={14} /> Back to portal select
        </Link>

        {/* Card */}
        <div className="l-card" style={{ background: 'linear-gradient(135deg, rgba(13,21,38,0.95) 0%, rgba(7,13,26,0.98) 100%)', border: `1px solid ${cfg.border}`, borderRadius: 22, padding: 36, boxShadow: `0 24px 80px rgba(0,0,0,0.6), 0 0 60px ${cfg.glow.replace('0.3','0.1')}` }}>

          {/* Header */}
          <div style={{ textAlign: 'center', marginBottom: 28 }}>
            <div style={{ width: 60, height: 60, borderRadius: 16, margin: '0 auto 16px', background: cfg.grad, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 8px 28px ${cfg.glow}, inset 0 1px 0 rgba(255,255,255,0.18)` }}>
              <PortalIcon size={28} color="white" strokeWidth={1.75} />
            </div>
            <h1 style={{ fontSize: 22, fontWeight: 800, color: '#f0f4ff', margin: '0 0 6px', letterSpacing: -0.6 }}>
              {isRegister ? 'Create Account' : `${cfg.title} Portal`}
            </h1>
            <p style={{ color: '#3a4f70', fontSize: 13, margin: 0, lineHeight: 1.5 }}>{cfg.subtitle}</p>
          </div>

          {/* Demo pill */}
          <div style={{ padding: '10px 14px', background: cfg.glow.replace('0.3','0.08'), border: `1px solid ${cfg.border}`, borderRadius: 12, marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: 10, color: cfg.color, fontWeight: 700, letterSpacing: 0.6, marginBottom: 3 }}>DEMO CREDENTIALS</div>
              <div style={{ fontSize: 12, color: '#8fa4c8', fontFamily: 'monospace' }}>{cfg.demoEmail} / {cfg.demoPass}</div>
            </div>
            <button onClick={fillDemo}
              style={{ padding: '5px 12px', borderRadius: 8, border: `1px solid ${cfg.border}`, background: cfg.glow.replace('0.3','0.12'), color: cfg.color, fontSize: 11, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', display: 'flex', alignItems: 'center', gap: 4, transition: 'all 0.15s' }}
              onMouseEnter={e => e.currentTarget.style.background = cfg.glow.replace('0.3','0.22')}
              onMouseLeave={e => e.currentTarget.style.background = cfg.glow.replace('0.3','0.12')}>
              <Zap size={11} /> Fill
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>

            {isRegister && (
              <>
                <div>
                  <label style={labelStyle}>Full Name *</label>
                  <input className="login-input" style={inputStyle} placeholder="Your full name" value={form.name} onChange={inp('name')} />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div>
                    <label style={labelStyle}>Phone</label>
                    <input className="login-input" style={inputStyle} placeholder="9876543210" value={form.phone} onChange={inp('phone')} />
                  </div>
                  <div>
                    <label style={labelStyle}>Applying For</label>
                    <input className="login-input" style={inputStyle} placeholder="Software Engineer" value={form.position} onChange={inp('position')} />
                  </div>
                </div>
              </>
            )}

            <div>
              <label style={labelStyle}>Email Address *</label>
              <input className="login-input" style={inputStyle} type="email" placeholder="you@example.com" value={form.email} onChange={inp('email')} />
            </div>

            <div>
              <label style={labelStyle}>Password *</label>
              <div style={{ position: 'relative' }}>
                <input className="login-input" style={{ ...inputStyle, paddingRight: 44 }} type={showPass ? 'text' : 'password'} placeholder="••••••••" value={form.password} onChange={inp('password')} />
                <button type="button" onClick={() => setShowPass(s => !s)}
                  style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#4a5d80', display: 'flex', transition: 'color 0.15s' }}
                  onMouseEnter={e => e.currentTarget.style.color = cfg.color}
                  onMouseLeave={e => e.currentTarget.style.color = '#4a5d80'}>
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading}
              style={{ marginTop: 6, padding: '13px', borderRadius: 12, border: 'none', cursor: loading ? 'not-allowed' : 'pointer', background: loading ? 'rgba(255,255,255,0.06)' : cfg.grad, color: 'white', fontSize: 14, fontWeight: 700, letterSpacing: -0.1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, transition: 'all 0.2s', fontFamily: 'inherit', boxShadow: loading ? 'none' : `0 4px 20px ${cfg.glow}, inset 0 1px 0 rgba(255,255,255,0.15)` }}
              onMouseEnter={e => { if (!loading) { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = `0 8px 28px ${cfg.glow}, inset 0 1px 0 rgba(255,255,255,0.15)`; } }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = loading ? 'none' : `0 4px 20px ${cfg.glow}, inset 0 1px 0 rgba(255,255,255,0.15)`; }}>
              {loading
                ? <><Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> Signing in...</>
                : isRegister ? 'Create Account' : `Sign in to ${cfg.title}`}
            </button>
          </form>

          {cfg.canRegister && (
            <div style={{ textAlign: 'center', marginTop: 20 }}>
              <span style={{ fontSize: 13, color: '#4a5d80' }}>
                {isRegister ? 'Already registered? ' : "Don't have an account? "}
              </span>
              <button onClick={() => setIsRegister(r => !r)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 700, color: cfg.color, fontFamily: 'inherit' }}>
                {isRegister ? 'Sign in' : 'Register here'}
              </button>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
