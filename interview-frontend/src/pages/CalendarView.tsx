import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Video, MapPin, CalendarDays, UserRound } from 'lucide-react';
import { getInterviews } from '../api/interviews';
import type { Interview } from '../types';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isSameMonth, addMonths, subMonths, getDay, startOfWeek } from 'date-fns';

const TYPE_COLORS: Record<string, string> = {
  Technical: '#3b82f6',
  HR: '#06b6d4',
  Cultural: '#f97316',
  Final: '#f59e0b',
};

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function CalendarView() {
  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selected, setSelected] = useState<Date | null>(null);
  const [selectedInterviews, setSelectedInterviews] = useState<Interview[]>([]);

  useEffect(() => {
    getInterviews().then(r => setInterviews(r.data)).finally(() => setLoading(false));
  }, []);

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const calStart = startOfWeek(monthStart);
  const days = eachDayOfInterval({ start: calStart, end: monthEnd });

  // pad to full weeks
  const totalCells = Math.ceil(days.length / 7) * 7;
  while (days.length < totalCells) days.push(new Date(days[days.length - 1].getTime() + 86400000));

  const getInterviewsForDay = (day: Date) =>
    interviews.filter(iv => isSameDay(new Date(iv.scheduledAt), day));

  const handleDayClick = (day: Date) => {
    setSelected(day);
    setSelectedInterviews(getInterviewsForDay(day));
  };

  const today = new Date();

  if (loading) return <div className="loading-spinner"><div className="spinner" /></div>;

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <div className="page-heading">Interview Calendar</div>
          <div className="page-desc">Monthly view of all scheduled interviews</div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button className="btn btn-ghost btn-icon" onClick={() => setCurrentMonth(d => subMonths(d, 1))}><ChevronLeft size={16} /></button>
          <span style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)', minWidth: 140, textAlign: 'center' }}>
            {format(currentMonth, 'MMMM yyyy')}
          </span>
          <button className="btn btn-ghost btn-icon" onClick={() => setCurrentMonth(d => addMonths(d, 1))}><ChevronRight size={16} /></button>
          <button className="btn btn-ghost" onClick={() => setCurrentMonth(new Date())}>Today</button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: selected ? '1fr 320px' : '1fr', gap: 20 }}>
        {/* Calendar Grid */}
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          {/* Weekday headers */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', borderBottom: '1px solid var(--border)' }}>
            {WEEKDAYS.map(d => (
              <div key={d} style={{ padding: '10px 0', textAlign: 'center', fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', letterSpacing: 0.5 }}>
                {d}
              </div>
            ))}
          </div>

          {/* Days grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)' }}>
            {days.map((day, i) => {
              const dayInterviews = getInterviewsForDay(day);
              const isToday = isSameDay(day, today);
              const isCurrent = isSameMonth(day, currentMonth);
              const isSelected = selected && isSameDay(day, selected);

              return (
                <div
                  key={i}
                  onClick={() => handleDayClick(day)}
                  style={{
                    minHeight: 90, padding: '8px 8px', cursor: 'pointer',
                    borderRight: (i + 1) % 7 !== 0 ? '1px solid var(--border)' : 'none',
                    borderBottom: i < days.length - 7 ? '1px solid var(--border)' : 'none',
                    background: isSelected ? 'rgba(59,130,246,0.08)' : isToday ? 'rgba(59,130,246,0.04)' : 'transparent',
                    transition: 'background 0.15s',
                  }}
                  onMouseEnter={e => { if (!isSelected) e.currentTarget.style.background = 'rgba(255,255,255,0.02)'; }}
                  onMouseLeave={e => { if (!isSelected) e.currentTarget.style.background = isToday ? 'rgba(59,130,246,0.04)' : 'transparent'; }}
                >
                  <div style={{
                    width: 26, height: 26, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 12, fontWeight: isToday ? 700 : 500, marginBottom: 4,
                    background: isToday ? 'var(--accent)' : 'transparent',
                    color: isToday ? 'white' : isCurrent ? 'var(--text-primary)' : 'var(--text-muted)',
                  }}>
                    {format(day, 'd')}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    {dayInterviews.slice(0, 2).map(iv => (
                      <div key={iv.id} style={{
                        fontSize: 10, fontWeight: 600, padding: '2px 5px', borderRadius: 4,
                        background: `${TYPE_COLORS[iv.type] ?? '#3b82f6'}20`,
                        color: TYPE_COLORS[iv.type] ?? '#3b82f6',
                        overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                      }}>
                        {format(new Date(iv.scheduledAt), 'HH:mm')} {iv.candidateName.split(' ')[0]}
                      </div>
                    ))}
                    {dayInterviews.length > 2 && (
                      <div style={{ fontSize: 10, color: 'var(--text-muted)', paddingLeft: 4 }}>
                        +{dayInterviews.length - 2} more
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Day detail panel */}
        {selected && (
          <div className="card" style={{ padding: 0, overflow: 'hidden', alignSelf: 'start' }}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)' }}>
                  {format(selected, 'EEEE')}
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  {format(selected, 'dd MMMM yyyy')}
                </div>
              </div>
              <button className="close-btn" onClick={() => setSelected(null)}>✕</button>
            </div>
            <div style={{ padding: '12px 16px' }}>
              {selectedInterviews.length === 0 ? (
                <div className="empty-state" style={{ padding: '30px 20px' }}>
                  <CalendarDays size={32} style={{ opacity: 0.25, color: 'var(--text-muted)' }} />
                  <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>No interviews scheduled</div>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {selectedInterviews.map(iv => (
                    <div key={iv.id} style={{
                      padding: 12, background: 'var(--bg-surface)', borderRadius: 10,
                      border: `1px solid ${TYPE_COLORS[iv.type] ?? '#3b82f6'}30`,
                      borderLeft: `3px solid ${TYPE_COLORS[iv.type] ?? '#3b82f6'}`,
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                        <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)' }}>
                          {iv.candidateName}
                        </span>
                        <span style={{ fontSize: 11, color: TYPE_COLORS[iv.type] ?? '#3b82f6', fontWeight: 600 }}>
                          {format(new Date(iv.scheduledAt), 'hh:mm a')}
                        </span>
                      </div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 6 }}>
                        {iv.candidatePosition}
                      </div>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        <span style={{ fontSize: 10, fontWeight: 600, padding: '2px 6px', borderRadius: 10, background: `${TYPE_COLORS[iv.type]}20`, color: TYPE_COLORS[iv.type] }}>
                          {iv.type}
                        </span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: 3, fontSize: 10, color: 'var(--text-muted)' }}>
                          {iv.mode === 'Online' ? <Video size={10} /> : <MapPin size={10} />} {iv.mode}
                        </span>
                        <span className={`badge badge-${iv.status.toLowerCase().replace(' ', '-')}`} style={{ fontSize: 10 }}>
                          {iv.status}
                        </span>
                      </div>
                      {iv.interviewerName && (
                        <div style={{ marginTop: 6, fontSize: 11, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
                          <UserRound size={11} /> {iv.interviewerName}
                        </div>
                      )}
                      {iv.meetingLink && (
                        <a href={iv.meetingLink} target="_blank" rel="noreferrer"
                          style={{ display: 'inline-flex', alignItems: 'center', gap: 4, marginTop: 6, fontSize: 11, color: 'var(--accent)' }}>
                          <Video size={11} /> Join Meeting
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Legend */}
      <div style={{ display: 'flex', gap: 16, marginTop: 16, flexWrap: 'wrap' }}>
        {Object.entries(TYPE_COLORS).map(([type, color]) => (
          <div key={type} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--text-muted)' }}>
            <div style={{ width: 10, height: 10, borderRadius: 2, background: color }} />
            {type}
          </div>
        ))}
      </div>
    </div>
  );
}
