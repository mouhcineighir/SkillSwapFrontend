import { useEffect, useState } from 'react';
import api from '../../api/axios';

function StatCard({ label, value, color, bg, border, icon }) {
  return (
    <div style={{ background: bg, border: `1px solid ${border}`, borderRadius: 16, padding: '22px 24px', transition: 'transform .2s, box-shadow .2s' }}
      onMouseEnter={e => { e.currentTarget.style.transform='translateY(-3px)'; e.currentTarget.style.boxShadow='0 16px 40px rgba(0,0,0,.35)'; }}
      onMouseLeave={e => { e.currentTarget.style.transform=''; e.currentTarget.style.boxShadow=''; }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
        <span style={{ fontSize: '.78rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', letterSpacing: '.06em' }}>{label}</span>
        <div style={{ width: 34, height: 34, borderRadius: 9, background: `${color}18`, color, display: 'flex', alignItems: 'center', justifyContent: 'center', border: `1px solid ${color}30` }}>{icon}</div>
      </div>
      <div style={{ fontSize: '2.1rem', fontWeight: 800, color: '#f1f5f9', letterSpacing: '-1px', lineHeight: 1 }}>{value ?? '—'}</div>
    </div>
  );
}

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    document.title = 'Admin — Dashboard';
    api.get('/api/admin/stats')
      .then(res => setStats(res.data))
      .catch(() => setError('Could not load stats. Make sure Laravel is running and CORS is configured.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh', flexDirection: 'column', gap: 14 }}>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
      <div style={{ width: 32, height: 32, border: '2.5px solid #1e2d4a', borderTopColor: '#3b82f6', borderRadius: '50%', animation: 'spin .8s linear infinite' }} />
      <p style={{ color: '#475569', fontSize: '.85rem', margin: 0 }}>Loading stats…</p>
    </div>
  );

  if (error) return (
    <div style={{ background: 'rgba(248,113,113,.08)', border: '1px solid rgba(248,113,113,.2)', borderRadius: 14, padding: '20px 24px', color: '#fca5a5', fontSize: '.875rem', lineHeight: 1.7 }}>
      ⚠️ {error}
    </div>
  );

  const cards = [
    { label: 'Total Users',       value: stats.total_users,          color: '#3b82f6', bg: 'rgba(59,130,246,.05)',  border: 'rgba(59,130,246,.15)',  icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg> },
    { label: 'New This Month',    value: stats.new_users_this_month,  color: '#34d399', bg: 'rgba(52,211,153,.05)',  border: 'rgba(52,211,153,.15)',  icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg> },
    { label: 'Total Skills',      value: stats.total_skills,          color: '#a78bfa', bg: 'rgba(139,92,246,.05)', border: 'rgba(139,92,246,.15)',  icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg> },
    { label: 'Total Exchanges',   value: stats.total_exchanges,       color: '#fbbf24', bg: 'rgba(245,158,11,.05)',  border: 'rgba(245,158,11,.15)',  icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg> },
    { label: 'Pending',           value: stats.pending_exchanges,     color: '#fb923c', bg: 'rgba(251,146,60,.05)',  border: 'rgba(251,146,60,.15)',  icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg> },
    { label: 'Accepted',          value: stats.accepted_exchanges,    color: '#34d399', bg: 'rgba(52,211,153,.05)',  border: 'rgba(52,211,153,.15)',  icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg> },
    { label: 'Total Ratings',     value: stats.total_ratings,         color: '#fb923c', bg: 'rgba(251,146,60,.05)',  border: 'rgba(251,146,60,.15)',  icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg> },
    { label: 'Avg Rating',        value: stats.average_rating,        color: '#fbbf24', bg: 'rgba(245,158,11,.05)',  border: 'rgba(245,158,11,.15)',  icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg> },
    { label: 'Total Messages',    value: stats.total_messages,        color: '#60a5fa', bg: 'rgba(96,165,250,.05)',  border: 'rgba(96,165,250,.15)',  icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg> },
  ];

  return (
    <div className="admin-fade">
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#f1f5f9', margin: '0 0 6px', letterSpacing: '-.5px' }}>Dashboard</h1>
        <p style={{ color: '#475569', fontSize: '.9rem', margin: 0 }}>Overview of your SkillSwap platform.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 32 }}>
        {cards.map(c => <StatCard key={c.label} {...c} />)}
      </div>

      <div style={{ background: 'rgba(255,255,255,.025)', border: '1px solid rgba(255,255,255,.06)', borderRadius: 16, padding: '24px' }}>
        <h2 style={{ fontSize: '.95rem', fontWeight: 700, color: '#f1f5f9', margin: '0 0 16px' }}>Quick actions</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
          {[
            { label: 'Manage Users',      to: '/admin/users',     color: '#a78bfa', bg: 'rgba(139,92,246,.08)', border: 'rgba(139,92,246,.18)' },
            { label: 'Manage Skills',     to: '/admin/skills',    color: '#34d399', bg: 'rgba(52,211,153,.08)', border: 'rgba(52,211,153,.18)' },
            { label: 'View Exchanges',    to: '/admin/exchanges', color: '#fbbf24', bg: 'rgba(245,158,11,.08)', border: 'rgba(245,158,11,.18)' },
            { label: 'Review Ratings',    to: '/admin/ratings',   color: '#fb923c', bg: 'rgba(251,146,60,.08)',  border: 'rgba(251,146,60,.18)'  },
            { label: 'Moderate Messages', to: '/admin/messages',  color: '#60a5fa', bg: 'rgba(96,165,250,.08)', border: 'rgba(96,165,250,.18)' },
          ].map(a => (
            <a key={a.label} href={a.to} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '12px 16px', borderRadius: 10, textDecoration: 'none', background: a.bg, border: `1px solid ${a.border}`, color: a.color, fontSize: '.82rem', fontWeight: 600, transition: 'opacity .15s' }}
              onMouseEnter={e => e.currentTarget.style.opacity='.75'}
              onMouseLeave={e => e.currentTarget.style.opacity='1'}>
              {a.label}
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}