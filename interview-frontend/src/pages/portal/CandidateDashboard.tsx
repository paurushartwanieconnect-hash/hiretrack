import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CalendarRange, Timer, CodeXml, BriefcaseBusiness,
  LogOut, Video, MapPin, ChevronRight, CircleCheckBig,
  AlertCircle, CalendarCheck2, UsersRound, Radar,
} from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';

interface PortalData {
  candidate: {
    id: number; name: string; email: string; phone: string;
    position: string; status: string; appliedDate: string;
  };
  stats: {
    totalInterviews: number; completedInterviews: number;
    upcomingInterviews: number; avgRating: number; codeTests: number;
  };
  interviews: {
    id: number; scheduledAt: string; type: string; mode: string; status: string;
    rating?: number; feedback?: string; meetingLink?: string;
    interviewerName: string; interviewerDesignation: string;
  }[];
  codeInterviews: {
    id: number; title: string; description: string; language: string;
    status: string; score?: number; createdAt: string;
  }[];
  nextInterview: {
    scheduledAt: string; type: string; mode: string; meetingLink?: string; interviewerName: string;
  } | null;
}

const STATUS_COLOR: Record<string, { bg: string; color: string }> = {
  New:        { bg: 'rgba(100,116,139,0.15)', color: '#94a3b8' },
  Screening:  { bg: 'rgba(6,182,212,0.15)',   color: '#06b6d4' },
  Interview:  { bg: 'rgba(59,130,246,0.15)',  color: '#3b82f6' },
  Offer:      { bg: 'rgba(245,158,11,0.15)',  color: '#f59e0b' },
  Hired:      { bg: 'rgba(16,185,129,0.15)',  color: '#10b981' },
  Rejected:   { bg: 'rgba(239,68,68,0.15)',   color: '#ef4444' },
};

function initials(name: string) {
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
}

export default function CandidateDashboard() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState<PortalData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'interviews' | 'code' | 'jobs'>('overview');
  const [jobs, setJobs] = useState<{ id: number; title: string; department: string; location: string; type: string; openings: number }[]>([]);

  useEffect(() => {
    if (!user?.linkedId) { navigate('/'); return; }
    api.get(`/portal/candidate/${user.linkedId}`)
      .then(r => setData(r.data))
      .catch(() => toast.error('Failed to load dashboard'))
      .finally(() => setLoading(false));

    api.get('/portal/candidate/jobs').then(r => setJobs(r.data));
  }, [user]);

  const handleLogout = () => { signOut(); navigate('/'); };

  if (loading) return (
    <div style={{ minHeight: '100vh', background: '#f0f2f7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ width: 40, height: 40, border: '3px solid #e4e8f0', borderTopColor: '#10b981', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );

  if (!data) return null;
  const { candidate, stats, interviews, codeInterviews, nextInterview } = data;
  const sc = STATUS_COLOR[candidate.status] ?? STATUS_COLOR.New;

  return (
    <div style={{ minHeight: '100vh', background: '#f0f2f7', color: '#0f172a' }}>
      {/* Top Nav */}
      <header style={{ background: 'white', borderBottom: '1px solid #e4e8f0', padding: '0 24px', height: 60, display: 'flex', alignItems: 'center', justifyContent: 'space-between', boxShadow: '0 1px 4px rgba(15,23,42,0.06)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 32, height: 32, borderRadius: 8, background: 'linear-gradient(135deg,#10b981,#059669)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 800, color: 'white' }}>H</div>
          <span style={{ fontWeight: 700, fontSize: 15, color: '#0f172a' }}>HireTrack</span>
          <span style={{ fontSize: 11, color: '#10b981', background: 'rgba(16,185,129,0.1)', padding: '2px 8px', borderRadius: 20, border: '1px solid rgba(16,185,129,0.2)', fontWeight: 700 }}>Candidate Portal</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 34, height: 34, borderRadius: '50%', background: 'linear-gradient(135deg,#10b981,#059669)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: 'white' }}>
            {initials(candidate.name)}
          </div>
          <div>
            <div style={{ fontSize: 13, fontWeight: 600, color: '#0f172a' }}>{candidate.name}</div>
            <div style={{ fontSize: 11, color: '#94a3b8' }}>{candidate.email}</div>
          </div>
          <button onClick={handleLogout} style={{ background: 'none', border: '1px solid #e4e8f0', borderRadius: 8, color: '#94a3b8', cursor: 'pointer', padding: '6px 10px', display: 'flex', alignItems: 'center', gap: 5, fontSize: 12 }}>
            <LogOut size={13} /> Logout
          </button>
        </div>
      </header>

      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '28px 20px' }}>
        {/* Welcome banner */}
        <div style={{ background: 'linear-gradient(135deg, rgba(16,185,129,0.12) 0%, rgba(5,150,105,0.06) 100%)', border: '1px solid rgba(16,185,129,0.2)', borderRadius: 16, padding: '20px 24px', marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14 }}>
          <div>
            <div style={{ fontSize: 20, fontWeight: 800, color: '#0f172a' }}>Welcome back, {candidate.name.split(' ')[0]}! 👋</div>
            <div style={{ fontSize: 13, color: '#94a3b8', marginTop: 4 }}>Applying for <b style={{ color: '#0f172a' }}>{candidate.position || 'Open Position'}</b></div>
          </div>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: 11, color: '#94a3b8', marginBottom: 4 }}>APPLICATION STATUS</div>
              <span style={{ fontSize: 14, fontWeight: 800, padding: '5px 14px', borderRadius: 20, background: sc.bg, color: sc.color, border: `1px solid ${sc.color}40` }}>
                {candidate.status}
              </span>
            </div>
          </div>
        </div>

        {/* Next Interview Alert */}
        {nextInterview && (
          <div style={{ background: 'rgba(59,130,246,0.1)', border: '1px solid rgba(59,130,246,0.3)', borderRadius: 12, padding: '14px 18px', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 14 }}>
            <AlertCircle size={20} style={{ color: '#3b82f6', flexShrink: 0 }} />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#0f172a' }}>Upcoming Interview</div>
              <div style={{ fontSize: 12, color: '#94a3b8' }}>
                {nextInterview.type} Round with {nextInterview.interviewerName} · {format(new Date(nextInterview.scheduledAt), 'dd MMM yyyy, hh:mm a')} · {nextInterview.mode}
              </div>
            </div>
            {nextInterview.meetingLink && (
              <a href={nextInterview.meetingLink} target="_blank" rel="noreferrer"
                style={{ padding: '7px 14px', borderRadius: 8, background: '#3b82f6', color: 'white', textDecoration: 'none', fontSize: 12, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 5 }}>
                <Video size={13} /> Join
              </a>
            )}
          </div>
        )}

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))', gap: 14, marginBottom: 24 }}>
          {[
            { label: 'Total Interviews',    value: stats.totalInterviews,     Icon: CalendarRange,   color: '#4f8ef7' },
            { label: 'Completed',           value: stats.completedInterviews, Icon: CircleCheckBig,  color: '#10b981' },
            { label: 'Upcoming',            value: stats.upcomingInterviews,  Icon: Timer,           color: '#fbbf24' },
            { label: 'Avg Rating',          value: stats.avgRating || '—',    Icon: CalendarCheck2,  color: '#fbbf24' },
            { label: 'Code Tests',          value: stats.codeTests,           Icon: CodeXml,         color: '#8b5cf6' },
          ].map(s => (
            <div key={s.label} style={{ background: 'white', border: '1px solid #e4e8f0', borderRadius: 12, padding: '16px 18px' }}>
              <div style={{ marginBottom: 6 }}>
                <s.Icon size={20} style={{ color: s.color }} />
              </div>
              <div style={{ fontSize: 24, fontWeight: 800, color: s.color, lineHeight: 1 }}>{s.value}</div>
              <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 4, fontWeight: 600 }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 0, borderBottom: '1px solid #e4e8f0', marginBottom: 20 }}>
          {(['overview', 'interviews', 'code', 'jobs'] as const).map(t => (
            <button key={t} onClick={() => setActiveTab(t)}
              style={{ padding: '10px 18px', background: 'none', border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 600, color: activeTab === t ? '#10b981' : '#94a3b8', borderBottom: activeTab === t ? '2px solid #10b981' : '2px solid transparent', textTransform: 'capitalize' }}>
              {t === 'code' ? 'Code Tests' : t === 'jobs' ? 'Open Jobs' : t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>

        {/* Overview */}
        {activeTab === 'overview' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
            <div style={{ background: 'white', border: '1px solid #e4e8f0', borderRadius: 14, padding: 20 }}>
              <div style={{ fontSize: 14, fontWeight: 700, color: '#0f172a', marginBottom: 16 }}>My Profile</div>
              {[
                { label: 'Full Name', value: candidate.name },
                { label: 'Email', value: candidate.email },
                { label: 'Phone', value: candidate.phone || '—' },
                { label: 'Position', value: candidate.position || '—' },
                { label: 'Applied On', value: format(new Date(candidate.appliedDate), 'dd MMM yyyy') },
              ].map(({ label, value }) => (
                <div key={label} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #e4e8f0' }}>
                  <span style={{ fontSize: 12, color: '#94a3b8' }}>{label}</span>
                  <span style={{ fontSize: 12, fontWeight: 600, color: '#0f172a' }}>{value}</span>
                </div>
              ))}
            </div>
            <div style={{ background: 'white', border: '1px solid #e4e8f0', borderRadius: 14, padding: 20 }}>
              <div style={{ fontSize: 14, fontWeight: 700, color: '#0f172a', marginBottom: 16 }}>Application Timeline</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
                {['New', 'Screening', 'Interview', 'Offer', 'Hired'].map((stage, i) => {
                  const stages = ['New', 'Screening', 'Interview', 'Offer', 'Hired'];
                  const currentIdx = stages.indexOf(candidate.status);
                  const done = i <= currentIdx;
                  const active = stage === candidate.status;
                  return (
                    <div key={stage} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0' }}>
                      <div style={{ width: 28, height: 28, borderRadius: '50%', border: `2px solid ${active ? STATUS_COLOR[stage]?.color : done ? '#10b981' : '#e4e8f0'}`, background: done ? (active ? STATUS_COLOR[stage]?.color : 'rgba(16,185,129,0.2)') : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        {done && !active && <CheckCircle size={14} style={{ color: '#10b981' }} />}
                        {active && <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'white' }} />}
                      </div>
                      <span style={{ fontSize: 13, fontWeight: active ? 700 : 500, color: active ? STATUS_COLOR[stage]?.color : done ? '#94a3b8' : '#94a3b8' }}>
                        {stage}
                      </span>
                      {active && <span style={{ fontSize: 10, fontWeight: 700, padding: '2px 7px', borderRadius: 10, background: `${STATUS_COLOR[stage]?.color}20`, color: STATUS_COLOR[stage]?.color }}>Current</span>}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Interviews */}
        {activeTab === 'interviews' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {interviews.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>No interviews scheduled yet.</div>
            ) : interviews.map(iv => (
              <div key={iv.id} style={{ background: 'white', border: '1px solid #e4e8f0', borderRadius: 14, padding: '16px 20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 10 }}>
                  <div>
                    <div style={{ fontSize: 15, fontWeight: 700, color: '#0f172a', marginBottom: 4 }}>
                      {iv.type} Interview
                    </div>
                    <div style={{ fontSize: 12, color: '#94a3b8' }}>
                      with {iv.interviewerName} · {iv.interviewerDesignation}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: '#0f172a' }}>{format(new Date(iv.scheduledAt), 'dd MMM yyyy')}</div>
                    <div style={{ fontSize: 11, color: '#94a3b8' }}>{format(new Date(iv.scheduledAt), 'hh:mm a')}</div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
                  <span style={{ fontSize: 11, fontWeight: 700, padding: '3px 9px', borderRadius: 20, background: 'rgba(59,130,246,0.15)', color: '#3b82f6' }}>{iv.type}</span>
                  <span style={{ fontSize: 11, fontWeight: 700, padding: '3px 9px', borderRadius: 20, background: 'rgba(100,116,139,0.15)', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: 4 }}>
                    {iv.mode === 'Online' ? <Video size={10} /> : <MapPin size={10} />} {iv.mode}
                  </span>
                  <span style={{ fontSize: 11, fontWeight: 700, padding: '3px 9px', borderRadius: 20, background: iv.status === 'Completed' ? 'rgba(16,185,129,0.15)' : 'rgba(59,130,246,0.15)', color: iv.status === 'Completed' ? '#10b981' : '#3b82f6' }}>{iv.status}</span>
                  {iv.rating && (
                    <span style={{ display: 'flex', gap: 2 }}>
                      {[1,2,3,4,5].map(s => <span key={s} style={{ color: s <= iv.rating! ? '#f59e0b' : '#d0d7e8', fontSize: 13 }}>★</span>)}
                    </span>
                  )}
                  {iv.meetingLink && iv.status === 'Scheduled' && (
                    <a href={iv.meetingLink} target="_blank" rel="noreferrer"
                      style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '3px 9px', borderRadius: 20, background: '#3b82f6', color: 'white', fontSize: 11, fontWeight: 700, textDecoration: 'none' }}>
                      <Video size={10} /> Join Meeting
                    </a>
                  )}
                </div>
                {iv.feedback && (
                  <div style={{ marginTop: 10, padding: '10px 12px', background: '#f7f8fc', borderRadius: 8, fontSize: 13, color: '#475569', fontStyle: 'italic' }}>
                    "{iv.feedback}"
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Code tests */}
        {activeTab === 'code' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {codeInterviews.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>No code tests assigned yet.</div>
            ) : codeInterviews.map(ci => (
              <div key={ci.id} style={{ background: 'white', border: '1px solid #e4e8f0', borderRadius: 14, padding: '16px 20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontSize: 15, fontWeight: 700, color: '#0f172a' }}>{ci.title}</div>
                    <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 3 }}>{ci.description}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span style={{ fontSize: 11, fontWeight: 700, padding: '3px 9px', borderRadius: 20, background: ci.status === 'Completed' ? 'rgba(16,185,129,0.15)' : 'rgba(245,158,11,0.15)', color: ci.status === 'Completed' ? '#10b981' : '#f59e0b' }}>
                      {ci.status}
                    </span>
                    {ci.score != null && (
                      <div style={{ fontSize: 20, fontWeight: 800, color: ci.score >= 70 ? '#10b981' : '#f59e0b', marginTop: 4 }}>{ci.score}/100</div>
                    )}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                  <span style={{ fontSize: 11, padding: '3px 9px', borderRadius: 20, background: 'rgba(139,92,246,0.15)', color: '#8b5cf6', fontWeight: 700 }}>
                    {ci.language.toUpperCase()}
                  </span>
                  <span style={{ fontSize: 11, color: '#94a3b8' }}>{format(new Date(ci.createdAt), 'dd MMM yyyy')}</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Jobs */}
        {activeTab === 'jobs' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 14 }}>
            {jobs.map(j => (
              <div key={j.id} style={{ background: 'white', border: '1px solid #e4e8f0', borderRadius: 14, padding: 20 }}>
                <div style={{ fontSize: 15, fontWeight: 700, color: '#0f172a', marginBottom: 4 }}>{j.title}</div>
                <div style={{ fontSize: 12, color: '#94a3b8', marginBottom: 12 }}>{j.department}</div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <span style={{ fontSize: 11, padding: '3px 9px', borderRadius: 20, background: 'rgba(16,185,129,0.15)', color: '#10b981', fontWeight: 700 }}>{j.type}</span>
                  <span style={{ fontSize: 11, color: '#94a3b8', display: 'flex', alignItems: 'center', gap: 4 }}><MapPin size={10} /> {j.location}</span>
                  <span style={{ fontSize: 11, color: '#94a3b8' }}>{j.openings} opening{j.openings !== 1 ? 's' : ''}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
