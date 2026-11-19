import { useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { Eye, EyeOff, ArrowLeft, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { login, registerCandidate } from '../../api/auth';
import { useAuth } from '../../context/AuthContext';

type PortalType = 'admin' | 'interviewer' | 'candidate';

const PORTAL_CONFIG = {
  admin: {
    title: 'HR Admin Portal',
    subtitle: 'Manage your entire hiring pipeline',
    icon: '🏢',
    color: '#6366f1',
    gradient: 'linear-gradient(135deg, #3b82f6, #6366f1)',
    defaultEmail: 'admin@hiretrack.com',
    hint: 'admin@hiretrack.com / admin123',
    canRegister: false,
  },
  interviewer: {
    title: 'Interviewer Portal',
    subtitle: 'View your schedule & submit feedback',
    icon: '👨‍💼',
    color: '#8b5cf6',
    gradient: 'linear-gradient(135deg, #8b5cf6, #a855f7)',
    defaultEmail: 'rahul@company.com',
    hint: 'rahul@company.com / rahul123',
    canRegister: false,
  },
  candidate: {
    title: 'Candidate Portal',
    subtitle: 'Track your application journey',
    icon: '🎯',
    color: '#10b981',
    gradient: 'linear-gradient(135deg, #10b981, #059669)',
    defaultEmail: 'anjali@gmail.com',
    hint: 'anjali@gmail.com / anjali123',
    canRegister: true,
  },
};

export default function LoginPage() {
  const { portalType } = useParams<{ portalType: string }>();
  const portal = (portalType as PortalType) ?? 'admin';
  const config = PORTAL_CONFIG[portal] ?? PORTAL_CONFIG.admin;

  const navigate = useNavigate();
  const { signIn } = useAuth();

  const [isRegister, setIsRegister] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    name: '', email: '', password: '', phone: '', position: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.email || !form.password) { toast.error('Email and password required'); return; }
    if (isRegister && !form.name) { toast.error('Name is required'); return; }

    setLoading(true);
    try {
      let res;
      if (isRegister) {
        res = await registerCandidate({ name: form.name, email: form.email, password: form.password, phone: form.phone, position: form.position });
      } else {
        res = await login(form.email, form.password);
      }

      signIn(res.data);
      toast.success(`Welcome back, ${res.data.name}!`);

      // Route based on role
      const role = res.data.role;
      if (role === 'Admin') navigate('/admin/dashboard');
      else if (role === 'Interviewer') navigate('/portal/interviewer');
      else navigate('/portal/candidate');
    } catch (err: unknown) {
      toast.error((err as Error).message ?? 'Login failed. Check credentials.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = () => setForm(f => ({ ...f, email: config.defaultEmail, password: portal === 'admin' ? 'admin123' : portal === 'interviewer' ? 'rahul123' : 'anjali123' }));

  return (
    <div style={{ minHeight: '100vh', background: '#0a0f1e', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      {/* Background */}
      <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: '10%', left: '5%', width: 400, height: 400, borderRadius: '50%', background: `radial-gradient(circle, ${config.color}15, transparent 70%)` }} />
        <div style={{ position: 'absolute', bottom: '10%', right: '5%', width: 300, height: 300, borderRadius: '50%', background: `radial-gradient(circle, ${config.color}10, transparent 70%)` }} />
      </div>

      <div style={{ width: '100%', maxWidth: 440, position: 'relative' }}>
        {/* Back button */}
        <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#64748b', textDecoration: 'none', fontSize: 13, marginBottom: 24, transition: 'color 0.15s' }}
          onMouseEnter={e => e.currentTarget.style.color = config.color}
          onMouseLeave={e => e.currentTarget.style.color = '#64748b'}>
          <ArrowLeft size={15} /> Back to Portal Select
        </Link>

        {/* Card */}
        <div style={{ background: '#0f172a', border: `1px solid ${config.color}30`, borderRadius: 20, padding: 36, boxShadow: `0 20px 60px ${config.color}15` }}>
          {/* Header */}
          <div style={{ textAlign: 'center', marginBottom: 28 }}>
            <div style={{ fontSize: 44, marginBottom: 12, lineHeight: 1 }}>{config.icon}</div>
            <h1 style={{ fontSize: 22, fontWeight: 800, color: '#f1f5f9', margin: '0 0 6px', letterSpacing: -0.5 }}>
              {isRegister ? 'Create Account' : config.title}
            </h1>
            <p style={{ color: '#64748b', fontSize: 13, margin: 0 }}>{config.subtitle}</p>
          </div>

          {/* Demo hint */}
          <div style={{ padding: '10px 14px', background: `${config.color}12`, border: `1px solid ${config.color}25`, borderRadius: 10, marginBottom: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: 10, color: config.color, fontWeight: 700, marginBottom: 2 }}>DEMO CREDENTIALS</div>
              <div style={{ fontSize: 12, color: '#94a3b8', fontFamily: 'monospace' }}>{config.hint}</div>
            </div>
            <button onClick={fillDemo}
              style={{ padding: '5px 12px', borderRadius: 8, border: `1px solid ${config.color}40`, background: `${config.color}20`, color: config.color, fontSize: 11, fontWeight: 700, cursor: 'pointer' }}>
              Fill
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {isRegister && (
              <>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, color: '#94a3b8', display: 'block', marginBottom: 6 }}>Full Name *</label>
                  <input
                    style={{ width: '100%', background: '#1e293b', border: '1px solid #1e3a5f', borderRadius: 10, color: '#f1f5f9', fontSize: 14, padding: '11px 14px', outline: 'none', boxSizing: 'border-box', transition: 'border-color 0.15s' }}
                    placeholder="Your full name"
                    value={form.name}
                    onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                    onFocus={e => e.target.style.borderColor = config.color}
                    onBlur={e => e.target.style.borderColor = '#1e3a5f'}
                  />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 600, color: '#94a3b8', display: 'block', marginBottom: 6 }}>Phone</label>
                    <input
                      style={{ width: '100%', background: '#1e293b', border: '1px solid #1e3a5f', borderRadius: 10, color: '#f1f5f9', fontSize: 14, padding: '11px 14px', outline: 'none', boxSizing: 'border-box' }}
                      placeholder="9876543210"
                      value={form.phone}
                      onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 600, color: '#94a3b8', display: 'block', marginBottom: 6 }}>Applying For</label>
                    <input
                      style={{ width: '100%', background: '#1e293b', border: '1px solid #1e3a5f', borderRadius: 10, color: '#f1f5f9', fontSize: 14, padding: '11px 14px', outline: 'none', boxSizing: 'border-box' }}
                      placeholder="Software Engineer"
                      value={form.position}
                      onChange={e => setForm(f => ({ ...f, position: e.target.value }))}
                    />
                  </div>
                </div>
              </>
            )}

            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: '#94a3b8', display: 'block', marginBottom: 6 }}>Email Address *</label>
              <input
                type="email"
                style={{ width: '100%', background: '#1e293b', border: '1px solid #1e3a5f', borderRadius: 10, color: '#f1f5f9', fontSize: 14, padding: '11px 14px', outline: 'none', boxSizing: 'border-box', transition: 'border-color 0.15s' }}
                placeholder="you@example.com"
                value={form.email}
                onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                onFocus={e => e.target.style.borderColor = config.color}
                onBlur={e => e.target.style.borderColor = '#1e3a5f'}
              />
            </div>

            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: '#94a3b8', display: 'block', marginBottom: 6 }}>Password *</label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPass ? 'text' : 'password'}
                  style={{ width: '100%', background: '#1e293b', border: '1px solid #1e3a5f', borderRadius: 10, color: '#f1f5f9', fontSize: 14, padding: '11px 44px 11px 14px', outline: 'none', boxSizing: 'border-box', transition: 'border-color 0.15s' }}
                  placeholder="••••••••"
                  value={form.password}
                  onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                  onFocus={e => e.target.style.borderColor = config.color}
                  onBlur={e => e.target.style.borderColor = '#1e3a5f'}
                />
                <button type="button" onClick={() => setShowPass(s => !s)}
                  style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}>
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{ marginTop: 4, padding: '13px', borderRadius: 10, border: 'none', cursor: loading ? 'not-allowed' : 'pointer', background: loading ? '#1e293b' : config.gradient, color: 'white', fontSize: 15, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, transition: 'opacity 0.15s' }}
            >
              {loading ? <><Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> Signing in...</> : (isRegister ? 'Create Account' : `Sign in to ${portal.charAt(0).toUpperCase() + portal.slice(1)} Portal`)}
            </button>
          </form>

          {/* Register toggle for candidates */}
          {config.canRegister && (
            <div style={{ textAlign: 'center', marginTop: 20 }}>
              <span style={{ fontSize: 13, color: '#64748b' }}>
                {isRegister ? 'Already registered? ' : "Don't have an account? "}
              </span>
              <button onClick={() => setIsRegister(r => !r)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 700, color: config.color }}>
                {isRegister ? 'Sign in' : 'Register here'}
              </button>
            </div>
          )}
        </div>
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
