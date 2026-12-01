import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LogOut, Video, MapPin, MessageSquareText, CircleCheckBig,
  Timer, AlertTriangle, CalendarRange, CalendarClock, MessageCircleWarning,
  StarIcon, UsersRound,
} from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';

interface IVItem {
  id: number; scheduledAt: string; type: string; mode: string; status: string;
  rating?: number; feedback?: string; meetingLink?: string;
  candidateName: string; candidatePosition: string; candidateEmail: string; candidateId: number;
}

interface PortalData {
  interviewer: { id: number; name: string; email: string; department: string; designation: string };
  stats: { totalInterviews: number; todayCount: number; pendingCount: number; needFeedbackCount: number; avgRating: number };
  upcomingInterviews: IVItem[];
  recentInterviews: IVItem[];
  needFeedback: IVItem[];
  todayInterviews: IVItem[];
}

function initials(name: string) {
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
}

const avatarGrads = [
  'linear-gradient(135deg,#3b82f6,#6366f1)',
  'linear-gradient(135deg,#10b981,#059669)',
  'linear-gradient(135deg,#8b5cf6,#7c3aed)',
  'linear-gradient(135deg,#f97316,#ea580c)',
];

export default function InterviewerDashboard() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState<PortalData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'upcoming' | 'feedback' | 'recent'>('upcoming');
  const [feedbackModal, setFeedbackModal] = useState<IVItem | null>(null);
  const [feedbackForm, setFeedbackForm] = useState({ rating: 4, feedback: '' });
  const [submitting, setSubmitting] = useState(false);

  const load = () => {
    if (!user?.linkedId) { navigate('/'); return; }
    api.get(`/portal/interviewer/${user.linkedId}`)
      .then(r => setData(r.data))
      .catch(() => toast.error('Failed to load dashboard'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [user]);

  const handleFeedbackSubmit = async () => {
    if (!feedbackModal || !feedbackForm.feedback.trim()) { toast.error('Please write feedback'); return; }
    setSubmitting(true);
    try {
      await api.patch(`/portal/interviewer/${user!.linkedId}/interviews/${feedbackModal.id}/feedback`, feedbackForm);
      toast.success('Feedback submitted!');
      setFeedbackModal(null);
      load();
    } catch { toast.error('Failed to submit feedback'); }
    finally { setSubmitting(false); }
  };

  const handleLogout = () => { signOut(); navigate('/'); };

  if (loading) return (
    <div style={{ minHeight: '100vh', background: '#f0f2f7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ width: 40, height: 40, border: '3px solid #e4e8f0', borderTopColor: '#8b5cf6', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );

  if (!data) return null;
  const { interviewer, stats } = data;

  return (
    <div style={{ minHeight: '100vh', background: '#f0f2f7', color: '#0f172a' }}>
      {/* Nav */}
      <header style={{ background: 'white', borderBottom: '1px solid #e4e8f0', padding: '0 24px', height: 60, display: 'flex', alignItems: 'center', justifyContent: 'space-between', boxShadow: '0 1px 4px rgba(15,23,42,0.06)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 32, height: 32, borderRadius: 8, background: 'linear-gradient(135deg,#8b5cf6,#a855f7)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 800, color: 'white' }}>H</div>
          <span style={{ fontWeight: 700, fontSize: 15, color: '#0f172a' }}>HireTrack</span>
          <span style={{ fontSize: 11, color: '#8b5cf6', background: 'rgba(139,92,246,0.1)', padding: '2px 8px', borderRadius: 20, border: '1px solid rgba(139,92,246,0.2)', fontWeight: 700 }}>Interviewer Portal</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 34, height: 34, borderRadius: '50%', background: 'linear-gradient(135deg,#8b5cf6,#a855f7)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: 'white' }}>
            {initials(interviewer.name)}
          </div>
          <div>
            <div style={{ fontSize: 13, fontWeight: 600, color: '#0f172a' }}>{interviewer.name}</div>
            <div style={{ fontSize: 11, color: '#64748b' }}>{interviewer.designation} · {interviewer.department}</div>
          </div>
          <button onClick={handleLogout} style={{ background: 'none', border: '1px solid #e4e8f0', borderRadius: 8, color: '#64748b', cursor: 'pointer', padding: '6px 10px', display: 'flex', alignItems: 'center', gap: 5, fontSize: 12 }}>
            <LogOut size={13} /> Logout
          </button>
        </div>
      </header>

      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '28px 20px' }}>
        {/* Welcome */}
        <div style={{ background: 'linear-gradient(135deg, rgba(139,92,246,0.1), rgba(168,85,247,0.05))', border: '1px solid rgba(139,92,246,0.2)', borderRadius: 16, padding: '20px 24px', marginBottom: 24 }}>
          <div style={{ fontSize: 20, fontWeight: 800, color: '#0f172a' }}>Welcome, {interviewer.name.split(' ')[0]}! 👋</div>
          <div style={{ fontSize: 13, color: '#475569', marginTop: 4 }}>
            {interviewer.designation} · {interviewer.department} Department
          </div>
        </div>

        {/* Feedback needed alert */}
        {stats.needFeedbackCount > 0 && (
          <div style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.3)', borderRadius: 12, padding: '12px 18px', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 12 }}>
            <AlertTriangle size={18} style={{ color: '#f59e0b', flexShrink: 0 }} />
            <div>
              <span style={{ fontSize: 13, fontWeight: 700, color: '#0f172a' }}>{stats.needFeedbackCount} interview{stats.needFeedbackCount > 1 ? 's' : ''} need your feedback!</span>
              <span style={{ fontSize: 12, color: '#475569', marginLeft: 8 }}>Click the Feedback tab to submit.</span>
            </div>
            <button onClick={() => setActiveTab('feedback')}
              style={{ marginLeft: 'auto', padding: '5px 12px', borderRadius: 8, border: 'none', background: '#f59e0b', color: 'white', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>
              Go →
            </button>
          </div>
        )}

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))', gap: 14, marginBottom: 24 }}>
          {[
            { label: 'Total Interviews',  value: stats.totalInterviews,      Icon: CalendarRange,         color: '#8b5cf6' },
            { label: 'Today',             value: stats.todayCount,            Icon: CalendarClock,         color: '#4f8ef7' },
            { label: 'Upcoming',          value: stats.pendingCount,          Icon: Timer,                 color: '#22d3ee' },
            { label: 'Need Feedback',     value: stats.needFeedbackCount,     Icon: MessageCircleWarning,  color: '#fbbf24' },
            { label: 'Avg Rating Given',  value: stats.avgRating || '—',     Icon: StarIcon,              color: '#10b981' },
          ].map(s => (
            <div key={s.label} style={{ background: 'white', border: '1px solid #e4e8f0', borderRadius: 12, padding: '16px 18px' }}>
              <div style={{ marginBottom: 6 }}>
                <s.Icon size={20} style={{ color: s.color }} />
              </div>
              <div style={{ fontSize: 24, fontWeight: 800, color: s.color, lineHeight: 1 }}>{s.value}</div>
              <div style={{ fontSize: 11, color: '#64748b', marginTop: 4, fontWeight: 600 }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', borderBottom: '1px solid #e4e8f0', marginBottom: 20 }}>
          {[
            { key: 'upcoming', label: 'Upcoming', count: stats.pendingCount },
            { key: 'feedback', label: 'Need Feedback', count: stats.needFeedbackCount },
            { key: 'recent', label: 'Completed', count: null },
          ].map(t => (
            <button key={t.key} onClick={() => setActiveTab(t.key as typeof activeTab)}
              style={{ padding: '10px 18px', background: 'none', border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 600, color: activeTab === t.key ? '#8b5cf6' : '#64748b', borderBottom: activeTab === t.key ? '2px solid #8b5cf6' : '2px solid transparent', display: 'flex', alignItems: 'center', gap: 6 }}>
              {t.label}
              {t.count != null && t.count > 0 && (
                <span style={{ fontSize: 10, fontWeight: 700, padding: '1px 6px', borderRadius: 10, background: t.key === 'feedback' ? 'rgba(245,158,11,0.15)' : 'rgba(139,92,246,0.15)', color: t.key === 'feedback' ? '#f59e0b' : '#8b5cf6' }}>
                  {t.count}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Interview cards */}
        {(() => {
          const list = activeTab === 'upcoming' ? data.upcomingInterviews : activeTab === 'feedback' ? data.needFeedback : data.recentInterviews;
          if (list.length === 0) return (
            <div style={{ textAlign: 'center', padding: 40, color: '#64748b', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
              {activeTab === 'feedback'
                ? <><CircleCheckBig size={32} style={{ color: '#10b981', opacity: 0.6 }} /><span style={{ fontSize: 14, color: '#475569' }}>All feedback submitted!</span></>
                : <span>No interviews here.</span>
              }
            </div>
          );
          return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {list.map((iv, i) => (
                <div key={iv.id} style={{ background: 'white', border: '1px solid #e4e8f0', borderRadius: 14, padding: '16px 20px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 10 }}>
                    <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                      <div style={{ width: 38, height: 38, borderRadius: '50%', background: avatarGrads[i % avatarGrads.length], display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700, color: 'white', flexShrink: 0 }}>
                        {initials(iv.candidateName)}
                      </div>
                      <div>
                        <div style={{ fontSize: 14, fontWeight: 700, color: '#0f172a' }}>{iv.candidateName}</div>
                        <div style={{ fontSize: 12, color: '#64748b' }}>{iv.candidatePosition} · {iv.candidateEmail}</div>
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: 13, fontWeight: 600, color: '#0f172a' }}>{format(new Date(iv.scheduledAt), 'dd MMM yyyy')}</div>
                      <div style={{ fontSize: 11, color: '#64748b' }}>{format(new Date(iv.scheduledAt), 'hh:mm a')}</div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap', alignItems: 'center' }}>
                    <span style={{ fontSize: 11, fontWeight: 700, padding: '3px 9px', borderRadius: 20, background: 'rgba(139,92,246,0.15)', color: '#8b5cf6' }}>{iv.type}</span>
                    <span style={{ fontSize: 11, fontWeight: 700, padding: '3px 9px', borderRadius: 20, background: 'rgba(100,116,139,0.1)', color: '#475569', display: 'flex', alignItems: 'center', gap: 4 }}>
                      {iv.mode === 'Online' ? <Video size={10} /> : <MapPin size={10} />} {iv.mode}
                    </span>
                    {iv.rating && (
                      <span style={{ display: 'flex', gap: 2 }}>
                        {[1,2,3,4,5].map(s => (
                          <StarIcon key={s} size={13} style={{ color: s <= iv.rating! ? '#fbbf24' : '#d0d7e8' }} />
                        ))}
                      </span>
                    )}
                    {iv.meetingLink && iv.status === 'Scheduled' && (
                      <a href={iv.meetingLink} target="_blank" rel="noreferrer"
                        style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '4px 10px', borderRadius: 20, background: '#3b82f6', color: 'white', fontSize: 11, fontWeight: 700, textDecoration: 'none' }}>
                        <Video size={10} /> Join
                      </a>
                    )}
                    {activeTab === 'feedback' && (
                      <button onClick={() => { setFeedbackModal(iv); setFeedbackForm({ rating: 4, feedback: '' }); }}
                        style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '4px 12px', borderRadius: 20, border: '1px solid rgba(245,158,11,0.4)', background: 'rgba(245,158,11,0.1)', color: '#f59e0b', fontSize: 11, fontWeight: 700, cursor: 'pointer' }}>
                        <MessageSquareText size={11} /> Submit Feedback
                      </button>
                    )}
                  </div>

                  {iv.feedback && (
                    <div style={{ marginTop: 10, padding: '8px 12px', background: '#f7f8fc', borderRadius: 8, fontSize: 12, color: '#475569', fontStyle: 'italic' }}>
                      "{iv.feedback}"
                    </div>
                  )}
                </div>
              ))}
            </div>
          );
        })()}
      </div>

      {/* Feedback Modal */}
      {feedbackModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.4)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: 20 }}>
          <div style={{ background: 'white', border: '1px solid #d0d7e8', borderRadius: 16, width: '100%', maxWidth: 480, boxShadow: '0 20px 60px rgba(15,23,42,0.15)' }}>
            <div style={{ padding: '18px 24px', borderBottom: '1px solid #e4e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ fontSize: 16, fontWeight: 700, color: '#0f172a' }}>Submit Feedback</div>
              <button onClick={() => setFeedbackModal(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b', display: 'flex' }}><UsersRound size={0} /><span style={{fontSize:16, lineHeight:1}}>✕</span></button>
            </div>
            <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ padding: 12, background: 'rgba(139,92,246,0.08)', borderRadius: 8, fontSize: 13, color: '#475569' }}>
                <b style={{ color: '#0f172a' }}>{feedbackModal.candidateName}</b> · {feedbackModal.type} Interview
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, color: '#475569', display: 'block', marginBottom: 10 }}>Rating</label>
                <div style={{ display: 'flex', gap: 8 }}>
                  {[1, 2, 3, 4, 5].map(r => (
                    <button key={r} onClick={() => setFeedbackForm(f => ({ ...f, rating: r }))}
                      style={{ width: 40, height: 40, borderRadius: 10, border: `1px solid ${feedbackForm.rating >= r ? '#fbbf24' : '#e4e8f0'}`, background: feedbackForm.rating >= r ? 'rgba(251,191,36,0.12)' : 'white', cursor: 'pointer', transition: 'all 0.15s', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <StarIcon size={18} style={{ color: feedbackForm.rating >= r ? '#fbbf24' : '#94a3b8' }} />
                    </button>
                  ))}
                  <span style={{ fontSize: 20, fontWeight: 800, color: '#0f172a', marginLeft: 8, alignSelf: 'center' }}>{feedbackForm.rating}/5</span>
                </div>
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, color: '#475569', display: 'block', marginBottom: 6 }}>Feedback Notes *</label>
                <textarea
                  style={{ width: '100%', background: '#f7f8fc', border: '1px solid #e4e8f0', borderRadius: 10, color: '#0f172a', fontSize: 13, padding: '10px 12px', outline: 'none', resize: 'vertical', minHeight: 100, fontFamily: 'inherit', boxSizing: 'border-box' }}
                  placeholder="Share your assessment of the candidate..."
                  value={feedbackForm.feedback}
                  onChange={e => setFeedbackForm(f => ({ ...f, feedback: e.target.value }))}
                />
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, padding: '14px 24px', borderTop: '1px solid #e4e8f0' }}>
              <button onClick={() => setFeedbackModal(null)} style={{ padding: '9px 18px', borderRadius: 8, border: '1px solid #e4e8f0', background: 'white', color: '#64748b', fontSize: 13, cursor: 'pointer' }}>Cancel</button>
              <button onClick={handleFeedbackSubmit} disabled={submitting}
                style={{ padding: '9px 20px', borderRadius: 8, border: 'none', background: 'linear-gradient(135deg,#8b5cf6,#a855f7)', color: 'white', fontSize: 13, fontWeight: 700, cursor: submitting ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}>
                <CircleCheckBig size={14} /> {submitting ? 'Submitting...' : 'Submit Feedback'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
