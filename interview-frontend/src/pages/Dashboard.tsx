import { useEffect, useState } from 'react';
import {
  UsersRound, CalendarRange, Timer, TrendingUp,
  BriefcaseBusiness, AlertCircle, UserRound, CalendarDays, CircleCheckBig
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';
import { getDashboardStats } from '../api/dashboard';
import type { DashboardStats } from '../types';
import { format } from 'date-fns';

const STATUS_COLORS: Record<string, string> = {
  New:       '#7a90b8',
  Screening: '#22d3ee',
  Interview: '#4f8ef7',
  Offer:     '#fbbf24',
  Hired:     '#10b981',
  Rejected:  '#f43f5e',
};

const avatarColors = ['avatar-blue', 'avatar-green', 'avatar-purple', 'avatar-orange', 'avatar-cyan'];

function initials(name: string) {
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
}

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDashboardStats()
      .then(r => setStats(r.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-spinner"><div className="spinner" /></div>;
  if (!stats) return <div className="empty-state"><p>Failed to load dashboard.</p></div>;

  const pieData = Object.entries(stats.candidatesByStatus).map(([name, value]) => ({ name, value }));
  const barData = Object.entries(stats.interviewsByType).map(([name, value]) => ({ name, value }));

  const statCards = [
    { label: 'Total Candidates', value: stats.totalCandidates, icon: UsersRound,       color: 'blue',   change: '+12% this month' },
    { label: 'Total Interviews', value: stats.totalInterviews, icon: CalendarRange,     color: 'indigo', change: '+8% this month'  },
    { label: 'Scheduled Today',  value: stats.scheduledToday,  icon: Timer,             color: 'yellow', change: 'Upcoming'        },
    { label: 'Hired This Month', value: stats.hiredThisMonth,  icon: TrendingUp,        color: 'green',  change: 'Great progress!' },
    { label: 'Open Positions',   value: stats.openPositions,   icon: BriefcaseBusiness, color: 'cyan',   change: 'Actively hiring' },
    { label: 'Pending Feedback', value: stats.pendingFeedback, icon: AlertCircle,       color: 'orange', change: 'Needs attention' },
  ];

  return (
    <div className="fade-in">
      {/* Stats */}
      <div className="stats-grid">
        {statCards.map(({ label, value, icon: Icon, color, change }) => (
          <div className="stat-card" key={label}>
            <div className={`stat-icon ${color}`}><Icon size={20} /></div>
            <div className="stat-info">
              <div className="stat-label">{label}</div>
              <div className="stat-value">{value}</div>
              <div className="stat-change">{change}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="dashboard-grid mb-4">
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Candidates by Status</div>
              <div className="card-subtitle">Current pipeline distribution</div>
            </div>
          </div>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={3} dataKey="value">
                  {pieData.map((entry) => (
                    <Cell key={entry.name} fill={STATUS_COLORS[entry.name] ?? '#64748b'} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: '#0d1526', border: '1px solid rgba(99,130,190,0.2)', borderRadius: 10, color: '#f0f4ff', boxShadow: '0 8px 32px rgba(0,0,0,0.5)' }} />
                <Legend iconType="circle" iconSize={8}
                  formatter={(val) => <span style={{ color: '#8fa4c8', fontSize: 12 }}>{val}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Interviews by Type</div>
              <div className="card-subtitle">Volume breakdown</div>
            </div>
          </div>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} barSize={28}>
                <defs>
                  <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#4f8ef7" />
                    <stop offset="100%" stopColor="#6366f1" />
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" tick={{ fill: '#4a5d80', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#4a5d80', fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: '#0d1526', border: '1px solid rgba(99,130,190,0.2)', borderRadius: 10, color: '#f0f4ff', boxShadow: '0 8px 32px rgba(0,0,0,0.5)' }} cursor={{ fill: 'rgba(79,142,247,0.06)' }} />
                <Bar dataKey="value" fill="url(#barGrad)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Upcoming + Activity */}
      <div className="dashboard-grid-3">
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Upcoming Interviews</div>
              <div className="card-subtitle">Next scheduled sessions</div>
            </div>
            <span className="badge badge-scheduled">{stats.upcomingInterviews.length} pending</span>
          </div>
          {stats.upcomingInterviews.length === 0 ? (
            <div className="empty-state">
              <Calendar size={36} style={{ opacity: 0.3 }} />
              <div className="empty-state-title">No upcoming interviews</div>
            </div>
          ) : (
            <div>
              {stats.upcomingInterviews.map((item, i) => {
                const d = new Date(item.scheduledAt);
                return (
                  <div className="upcoming-item" key={item.id}>
                    <div className="upcoming-time-block">
                      <div className="upcoming-time-day">{format(d, 'dd')}</div>
                      <div className="upcoming-time-mon">{format(d, 'MMM')}</div>
                    </div>
                    <div className={`avatar ${avatarColors[i % avatarColors.length]}`}>
                      {initials(item.candidateName)}
                    </div>
                    <div className="upcoming-info">
                      <div className="upcoming-name">{item.candidateName}</div>
                      <div className="upcoming-meta">
                        {item.position} · {item.type} · {format(d, 'hh:mm a')}
                      </div>
                    </div>
                    <span className={`badge badge-${item.mode.toLowerCase().replace(' ', '-')}`}>
                      {item.mode}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Recent Activity</div>
              <div className="card-subtitle">Latest updates</div>
            </div>
          </div>
          <div className="activity-list">
            {stats.recentActivities.map((act, i) => {
              const IconMap: Record<string, React.FC<{ size: number }>> = {
                user: UserRound,
                calendar: CalendarDays,
                check: CircleCheckBig,
              };
              const Icon = IconMap[act.icon] ?? User;
              const colorMap: Record<string, string> = {
                blue: 'rgba(59,130,246,0.15)',
                green: 'rgba(16,185,129,0.12)',
                purple: 'rgba(139,92,246,0.12)',
              };
              const iconColorMap: Record<string, string> = {
                blue: '#3b82f6',
                green: '#10b981',
                purple: '#8b5cf6',
              };
              return (
                <div className="activity-item" key={i}>
                  <div className="activity-dot"
                    style={{ background: colorMap[act.color], color: iconColorMap[act.color] }}>
                    <Icon size={15} />
                  </div>
                  <div className="activity-info">
                    <div className="activity-title">{act.title}</div>
                    <div className="activity-desc">{act.description}</div>
                  </div>
                  <div className="activity-time">
                    {format(new Date(act.time), 'hh:mm a')}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
