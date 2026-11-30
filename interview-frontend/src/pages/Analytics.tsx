import { useEffect, useState } from 'react';
import {
  AreaChart, Area, BarChart, Bar, FunnelChart, Funnel, LabelList,
  XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend, CartesianGrid
} from 'recharts';
import { TrendingUp, Clock, UsersRound, Crosshair, Trophy, BriefcaseBusiness } from 'lucide-react';
import {
  getHiringFunnel, getWeeklyApplications, getByDepartment,
  getInterviewOutcomes, getAvgTimeToHire, getTopPositions
} from '../api/analytics';

const FUNNEL_COLORS = ['#3b82f6', '#8b5cf6', '#06b6d4', '#f59e0b', '#10b981'];
const PIE_COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444'];

export default function Analytics() {
  const [funnel, setFunnel] = useState<{ stage: string; count: number }[]>([]);
  const [weekly, setWeekly] = useState<{ week: string; applications: number; hired: number }[]>([]);
  const [byDept, setByDept] = useState<{ department: string; openings: number; applications: number; hired: number }[]>([]);
  const [outcomes, setOutcomes] = useState<{ status: string; count: number }[]>([]);
  const [timeToHire, setTimeToHire] = useState<{ avgDays: number; totalHired: number }>({ avgDays: 0, totalHired: 0 });
  const [topPositions, setTopPositions] = useState<{ position: string; count: number }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      getHiringFunnel(), getWeeklyApplications(), getByDepartment(),
      getInterviewOutcomes(), getAvgTimeToHire(), getTopPositions()
    ]).then(([f, w, d, o, t, p]) => {
      setFunnel(f.data);
      setWeekly(w.data);
      setByDept(d.data);
      setOutcomes(o.data);
      setTimeToHire(t.data);
      setTopPositions(p.data);
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-spinner"><div className="spinner" /></div>;

  const totalApplicants = funnel.reduce((s, f) => s + f.count, 0);
  const hired = funnel.find(f => f.stage === 'Hired')?.count ?? 0;
  const conversionRate = totalApplicants > 0 ? ((hired / totalApplicants) * 100).toFixed(1) : '0';

  const funnelData = funnel.map((f, i) => ({
    ...f,
    fill: FUNNEL_COLORS[i % FUNNEL_COLORS.length],
    value: f.count,
    name: f.stage
  }));

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <div className="page-heading">Analytics & Reports</div>
          <div className="page-desc">Hiring insights and performance metrics</div>
        </div>
        <button className="btn btn-primary" onClick={() => window.open('http://localhost:5000/api/candidates/export', '_blank')}>
          ↓ Export CSV
        </button>
      </div>

      {/* KPI Cards */}
      <div className="stats-grid" style={{ marginBottom: 24 }}>
        {[
          { label: 'Total Applicants', value: totalApplicants, icon: UsersRound, color: 'blue', sub: 'All time' },
          { label: 'Conversion Rate', value: `${conversionRate}%`, icon: Crosshair, color: 'green', sub: 'Applied → Hired' },
          { label: 'Avg Time to Hire', value: `${timeToHire.avgDays}d`, icon: Clock, color: 'yellow', sub: 'From application' },
          { label: 'Total Hired', value: timeToHire.totalHired, icon: Trophy, color: 'purple', sub: 'Successfully placed' },
          { label: 'Open Positions', value: byDept.reduce((s, d) => s + d.openings, 0), icon: BriefcaseBusiness, color: 'cyan', sub: 'Across departments' },
          { label: 'Interviews Done', value: outcomes.reduce((s, o) => s + o.count, 0), icon: TrendingUp, color: 'orange', sub: 'All rounds' },
        ].map(({ label, value, icon: Icon, color, sub }) => (
          <div className="stat-card" key={label}>
            <div className={`stat-icon ${color}`}><Icon size={20} /></div>
            <div className="stat-info">
              <div className="stat-label">{label}</div>
              <div className="stat-value">{value}</div>
              <div className="stat-change">{sub}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Row 1: Weekly trend + Funnel */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 20, marginBottom: 20 }}>
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Weekly Application Trend</div>
              <div className="card-subtitle">Applications vs Hires over last 6 weeks</div>
            </div>
          </div>
          <div style={{ height: 240 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={weekly}>
                <defs>
                  <linearGradient id="appGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="hireGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e3a5f" />
                <XAxis dataKey="week" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #1e3a5f', borderRadius: 8, color: '#f1f5f9' }} />
                <Legend iconType="circle" iconSize={8} formatter={(v) => <span style={{ color: '#94a3b8', fontSize: 12 }}>{v}</span>} />
                <Area type="monotone" dataKey="applications" stroke="#3b82f6" fill="url(#appGrad)" strokeWidth={2} name="Applications" />
                <Area type="monotone" dataKey="hired" stroke="#10b981" fill="url(#hireGrad)" strokeWidth={2} name="Hired" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Hiring Funnel</div>
              <div className="card-subtitle">Pipeline conversion</div>
            </div>
          </div>
          <div style={{ height: 240, display: 'flex', flexDirection: 'column', gap: 8, justifyContent: 'center' }}>
            {funnelData.map((f, i) => {
              const max = funnelData[0]?.count || 1;
              const pct = Math.max(10, (f.count / max) * 100);
              return (
                <div key={f.stage} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ width: 72, fontSize: 11, color: '#94a3b8', textAlign: 'right', flexShrink: 0 }}>{f.stage}</div>
                  <div style={{ flex: 1, background: 'var(--border)', borderRadius: 4, height: 24, overflow: 'hidden' }}>
                    <div style={{ width: `${pct}%`, height: '100%', background: FUNNEL_COLORS[i], borderRadius: 4, display: 'flex', alignItems: 'center', paddingLeft: 8, transition: 'width 0.8s ease' }}>
                      <span style={{ fontSize: 11, color: 'white', fontWeight: 700 }}>{f.count}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Row 2: By Department + Interview Outcomes + Top Positions */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 20, marginBottom: 20 }}>
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">By Department</div>
              <div className="card-subtitle">Openings vs applications</div>
            </div>
          </div>
          <div style={{ height: 220 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={byDept} layout="vertical" barSize={16}>
                <XAxis type="number" tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis dataKey="department" type="category" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} width={70} />
                <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #1e3a5f', borderRadius: 8, color: '#f1f5f9' }} />
                <Bar dataKey="applications" fill="#3b82f6" radius={[0, 4, 4, 0]} name="Applications" />
                <Bar dataKey="hired" fill="#10b981" radius={[0, 4, 4, 0]} name="Hired" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Interview Outcomes</div>
              <div className="card-subtitle">Result breakdown</div>
            </div>
          </div>
          <div style={{ height: 220 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={outcomes} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="count" nameKey="status">
                  {outcomes.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #1e3a5f', borderRadius: 8, color: '#f1f5f9' }} />
                <Legend iconType="circle" iconSize={8} formatter={(v) => <span style={{ color: '#94a3b8', fontSize: 11 }}>{v}</span>} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Top Applied Positions</div>
              <div className="card-subtitle">Most popular roles</div>
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 8 }}>
            {topPositions.map((p, i) => {
              const max = topPositions[0]?.count || 1;
              return (
                <div key={p.position}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                    <span style={{ fontSize: 12, color: '#94a3b8' }}>{p.position}</span>
                    <span style={{ fontSize: 12, fontWeight: 700, color: '#f1f5f9' }}>{p.count}</span>
                  </div>
                  <div className="progress-bar">
                    <div className="progress-fill blue" style={{ width: `${(p.count / max) * 100}%`, background: FUNNEL_COLORS[i % FUNNEL_COLORS.length] }} />
                  </div>
                </div>
              );
            })}
            {topPositions.length === 0 && <div className="text-muted text-sm">No data yet</div>}
          </div>
        </div>
      </div>
    </div>
  );
}
