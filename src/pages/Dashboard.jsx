import { useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import { Check, Circle } from "lucide-react";

// ─── Empty state ──────────────────────────────────────────────────────────────
function EmptyMatchesState() {
  return (
    <div style={{ textAlign: 'center', padding: '48px 24px' }}>
      <div style={{
        width: 56, height: 56, borderRadius: '50%',
        background: 'rgba(59,130,246,.08)', border: '1px solid rgba(59,130,246,.15)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        margin: '0 auto 16px',
      }}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
        </svg>
      </div>
      <p style={{ color: '#64748b', fontSize: '0.9rem', margin: '0 0 4px', fontWeight: 500 }}>No matches yet</p>
      <p style={{ color: '#3f5068', fontSize: '0.8rem', margin: '0 0 20px' }}>Add skills to start getting matched</p>
      <Link to="/profile/me" style={{
        display: 'inline-flex', alignItems: 'center', gap: 6,
        padding: '8px 18px', borderRadius: 8,
        background: 'rgba(59,130,246,.1)', border: '1px solid rgba(59,130,246,.2)',
        color: '#60a5fa', fontSize: '0.82rem', fontWeight: 600, textDecoration: 'none',
      }}>Add skills →</Link>
    </div>
  );
}

// ─── Animated number ──────────────────────────────────────────────────────────
function AnimatedNumber({ value, duration = 900 }) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    if (!value) { setDisplay(0); return; }
    const end = parseInt(value);
    const inc = end / (duration / 16);
    let cur = 0;
    const t = setInterval(() => {
      cur += inc;
      if (cur >= end) { setDisplay(end); clearInterval(t); }
      else setDisplay(Math.floor(cur));
    }, 16);
    return () => clearInterval(t);
  }, [value]);
  return <span>{display}</span>;
}

// ─── Avatar ───────────────────────────────────────────────────────────────────
function Avatar({ photo, name, size = 40, color = '#3b82f6', bg = 'rgba(59,130,246,.15)', fontSize = 15 }) {
  const [err, setErr] = useState(false);
  return photo && !err ? (
    <img src={photo} alt={name} onError={() => setErr(true)}
      style={{ width: size, height: size, borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }} />
  ) : (
    <div style={{
      width: size, height: size, borderRadius: '50%',
      background: bg, color, fontWeight: 700, fontSize,
      display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
    }}>{name?.[0]?.toUpperCase()}</div>
  );
}

// ─── Skill pill ───────────────────────────────────────────────────────────────
const CAT_COLORS = {
  Programming: { c: '#60a5fa', bg: 'rgba(59,130,246,.1)', b: 'rgba(59,130,246,.2)' },
  Design:      { c: '#a78bfa', bg: 'rgba(139,92,246,.1)', b: 'rgba(139,92,246,.2)' },
  Data:        { c: '#34d399', bg: 'rgba(52,211,153,.1)', b: 'rgba(52,211,153,.2)' },
  Languages:   { c: '#fbbf24', bg: 'rgba(245,158,11,.1)', b: 'rgba(245,158,11,.2)' },
};
const SKILL_CAT = {
  HTML:'Programming',CSS:'Programming',JavaScript:'Programming',React:'Programming',
  Laravel:'Programming',PHP:'Programming',Bootstrap:'Programming',Tailwind:'Programming',
  Python:'Programming','Git / GitHub':'Programming','Node.js':'Programming','Vue.js':'Programming',
  TypeScript:'Programming','UI/UX Design':'Design',Figma:'Design',Canva:'Design',
  'Adobe XD':'Design',Photoshop:'Design',MySQL:'Data',MongoDB:'Data',SQL:'Data',
  Excel:'Data','Power BI':'Data',Pandas:'Data',
  English:'Languages',French:'Languages',Arabic:'Languages',Spanish:'Languages',German:'Languages',
};
// Resolve skill name — API returns UserSkill with nested skill relation
// Shape: { id, user_id, skill_id, type, skill: { id, name, category } }
function getSkillName(s) {
  if (typeof s === 'string') return s;
  if (typeof s?.skill?.name === 'string') return s.skill.name;
  if (typeof s?.name === 'string') return s.name;
  if (typeof s?.skill_name === 'string') return s.skill_name;
  return '';
}

function getSkillCategory(s) {
  return s?.skill?.category || s?.category || null;
}

// skill can be a plain string (from match cards) or a UserSkill object
function SkillPill({ name, category }) {
  const str = typeof name === 'string' ? name : getSkillName(name);
  if (!str) return null;
  const cat = category || SKILL_CAT[str.trim()] || 'Programming';
  const { c, bg, b } = CAT_COLORS[cat] || CAT_COLORS.Programming;
  return (
    <span style={{ fontSize: '.7rem', fontWeight: 500, padding: '3px 9px', borderRadius: 6, background: bg, color: c, border: `1px solid ${b}` }}>
      {str}
    </span>
  );
}

// ─── Score color ──────────────────────────────────────────────────────────────
const scoreColor = s => s >= 80 ? '#34d399' : s >= 60 ? '#60a5fa' : s >= 40 ? '#fbbf24' : '#94a3b8';

const ACOL = [
  { c: '#60a5fa', bg: 'rgba(59,130,246,.15)' },
  { c: '#a78bfa', bg: 'rgba(139,92,246,.15)' },
  { c: '#34d399', bg: 'rgba(52,211,153,.15)' },
  { c: '#fbbf24', bg: 'rgba(245,158,11,.15)' },
  { c: '#f87171', bg: 'rgba(239,68,68,.15)' },
];

// ─────────────────────────────────────────────────────────────────────────────
export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [matches, setMatches]   = useState([]);
  const [mySkills, setMySkills] = useState([]);
  const [sentReqs, setSentReqs] = useState([]);
  const [recvReqs, setRecvReqs] = useState([]);
  const [profile, setProfile]   = useState(null);
  const [loading, setLoading]   = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const [requestSent, setRequestSent]     = useState({});
  const [matchPage, setMatchPage] = useState(0);
  const PER_PAGE = 3;

  useEffect(() => {
    document.title = 'Dashboard — SkillSwap';
    (async () => {
      try {
        const [profileR, skillsR, sentR, recvR] = await Promise.all([
          api.get('/api/profile'),
          api.get('/api/my-skills'),
          api.get('/api/exchange-requests/sent'),
          api.get('/api/exchange-requests/received'),
        ]);
        setProfile(profileR.data.user);
        setMySkills(skillsR.data || []);
        setSentReqs(sentR.data || []);
        setRecvReqs(recvR.data || []);
        try { const r = await api.get('/api/matches'); setMatches(r.data || []); } catch {}
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    })();
  }, []);

  const handleLogout = async () => { try { await api.post('/api/logout'); } catch {} finally { logout(); navigate('/'); } };
  const handleAccept = async (id) => { setActionLoading(id); try { await api.put(`/api/exchange-requests/${id}/accept`); setRecvReqs(p => p.map(r => r.id === id ? { ...r, status: 'accepted' } : r)); } catch {} finally { setActionLoading(null); } };
  const handleReject = async (id) => { setActionLoading(id); try { await api.put(`/api/exchange-requests/${id}/reject`); setRecvReqs(p => p.map(r => r.id === id ? { ...r, status: 'rejected' } : r)); } catch {} finally { setActionLoading(null); } };
  const handleRequest = async (uid) => { try { await api.post('/api/exchange-requests', { receiver_id: uid }); setRequestSent(p => ({ ...p, [uid]: true })); } catch {} };

  const offeredCount  = mySkills.filter(s => s.type === 'offer' || s.type === 'offre').length;
  const wantedCount   = mySkills.filter(s => s.type === 'want').length;
  const pendingCount  = recvReqs.filter(r => r.status === 'pending').length;
  const acceptedCount = sentReqs.filter(r => r.status === 'accepted').length + recvReqs.filter(r => r.status === 'accepted').length;
  const firstName     = profile?.name?.split(' ')[0] || user?.name?.split(' ')[0] || 'there';
  const hour          = new Date().getHours();
  const greeting      = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  const completionItems = [
    { label: 'Photo added',    done: Boolean(profile?.avatar_url) },
    { label: 'Bio added',      done: Boolean(profile?.bio) },
    { label: 'GitHub link',    done: Boolean(profile?.github_link) },
    { label: 'LinkedIn link',  done: Boolean(profile?.linkedin_link) },
    { label: 'Skills offered', done: offeredCount > 0 },
    { label: 'Skills wanted',  done: wantedCount > 0 },
  ];
const completionPct = Math.round((completionItems.filter(i => i.done).length / completionItems.length) * 100);  const totalPages = Math.ceil(matches.length / PER_PAGE);
  const pageMatches = matches.slice(matchPage * PER_PAGE, matchPage * PER_PAGE + PER_PAGE);

  if (loading) return (
    <div style={{ minHeight: '100vh', background: '#060c1a', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 14 }}>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
      <div style={{ width: 36, height: 36, border: '2.5px solid #1e2d4a', borderTopColor: '#3b82f6', borderRadius: '50%', animation: 'spin .8s linear infinite' }} />
      <p style={{ color: '#475569', fontSize: '.85rem', margin: 0 }}>Loading dashboard…</p>
    </div>
  );

  return (
    <div style={{ minHeight: '100vh', background: '#060c1a', color: '#e2e8f0', fontFamily: '"DM Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif' }}>
      <Navbar />

      <style>{`
        @keyframes fadeUp { from { opacity:0; transform:translateY(14px); } to { opacity:1; transform:translateY(0); } }
        @keyframes shimmer { 0%{background-position:200% 0} 100%{background-position:-200% 0} }
        @keyframes pulse { 0%,100%{opacity:.6} 50%{opacity:1} }
        .fade-1 { animation: fadeUp .5s ease both; }
        .fade-2 { animation: fadeUp .5s .08s ease both; }
        .fade-3 { animation: fadeUp .5s .16s ease both; }
        .fade-4 { animation: fadeUp .5s .24s ease both; }
        .fade-5 { animation: fadeUp .5s .32s ease both; }
        .hover-card { transition: transform .2s ease, border-color .2s ease, box-shadow .2s ease; }
        .hover-card:hover { transform: translateY(-3px); border-color: rgba(59,130,246,.25) !important; box-shadow: 0 16px 40px rgba(0,0,0,.35) !important; }
        .match-card { transition: transform .22s ease, border-color .22s, box-shadow .22s; }
        .match-card:hover { transform: translateY(-4px); border-color: rgba(59,130,246,.3) !important; box-shadow: 0 20px 48px rgba(0,0,0,.4) !important; }
        .action-btn { border: none; cursor: pointer; display: flex; align-items: center; gap: 5px; font-weight: 600; font-size: .75rem; padding: 7px 13px; border-radius: 7px; transition: background .15s; }
        .btn-accept { background: rgba(52,211,153,.1); border: 1px solid rgba(52,211,153,.2) !important; color: #34d399; }
        .btn-accept:hover { background: rgba(52,211,153,.18) !important; }
        .btn-reject { background: rgba(239,68,68,.1); border: 1px solid rgba(239,68,68,.2) !important; color: #f87171; }
        .btn-reject:hover { background: rgba(239,68,68,.18) !important; }
        .qa-link { display: flex; align-items: center; gap: 10px; padding: 13px 14px; border-radius: 10px; text-decoration: none; background: rgba(255,255,255,.03); border: 1px solid rgba(255,255,255,.06); transition: background .15s, border-color .15s; }
        .qa-link:hover { background: rgba(255,255,255,.06); border-color: rgba(255,255,255,.1); }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #1e2d4a; border-radius: 2px; }
      `}</style>

      <div style={{ maxWidth: 1220, margin: '0 auto', padding: '32px 20px 60px' }}>

        {/* ══════════════════════════════════════════════════════
            HERO BANNER
        ══════════════════════════════════════════════════════ */}
        <div className="fade-1" style={{
          position: 'relative', overflow: 'hidden',
          background: 'linear-gradient(135deg, #0d1b3e 0%, #0b1530 50%, #100d2e 100%)',
          border: '1px solid rgba(59,130,246,.14)',
          borderRadius: 20, padding: '36px 40px', marginBottom: 28,
        }}>
          {/* Orbs */}
          <div style={{ position: 'absolute', top: -100, right: -80, width: 340, height: 340, borderRadius: '50%', background: 'radial-gradient(circle, rgba(59,130,246,.12) 0%, transparent 65%)', pointerEvents: 'none' }} />
          <div style={{ position: 'absolute', bottom: -80, left: '30%', width: 260, height: 260, borderRadius: '50%', background: 'radial-gradient(circle, rgba(139,92,246,.08) 0%, transparent 65%)', pointerEvents: 'none' }} />

          <div style={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 32, flexWrap: 'wrap' }}>

            {/* Left */}
            <div style={{ flex: '1 1 320px', minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#34d399', boxShadow: '0 0 8px #34d399', animation: 'pulse 2s infinite', display: 'inline-block' }} />
                <span style={{ fontSize: '.73rem', fontWeight: 600, color: '#34d399', letterSpacing: '.06em', textTransform: 'uppercase' }}>Online</span>
                <span style={{ color: '#1e2d4a' }}> · </span>
                <span style={{ fontSize: '.73rem', color: '#475569' }}>{greeting}</span>
              </div>

              <h1 style={{ fontSize: 'clamp(1.6rem, 3vw, 2.1rem)', fontWeight: 700, color: '#f1f5f9', margin: '0 0 10px', letterSpacing: '-.5px', lineHeight: 1.2 }}>
                Welcome back, {firstName}
              </h1>

              <p style={{ color: '#64748b', fontSize: '.92rem', margin: '0 0 24px', lineHeight: 1.65, maxWidth: 440 }}>
                {matches.length > 0
                  ? `You have ${matches.length} skill match${matches.length > 1 ? 'es' : ''} waiting. Start an exchange today.`
                  : 'Add skills to your profile to get matched with the right people.'}
              </p>

              {/* Progress */}
              <div style={{ marginBottom: 26 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 7 }}>
                  <span style={{ fontSize: '.75rem', color: '#64748b', fontWeight: 500 }}>
                    Profile strength
                    <span style={{ color: completionPct >= 80 ? '#34d399' : completionPct >= 60 ? '#60a5fa' : '#fbbf24', marginLeft: 6, fontWeight: 700 }}>
                      · {completionPct >= 100 ? 'Complete' : completionPct >= 80 ? 'Excellent' : completionPct >= 60 ? 'Strong' : completionPct >= 40 ? 'Building' : 'Getting started'}
                    </span>
                  </span>
                  <span style={{ fontSize: '.75rem', fontWeight: 700, color: completionPct >= 80 ? '#34d399' : '#fbbf24' }}>{completionPct}%</span>
                </div>
                <div style={{ height: 5, background: 'rgba(255,255,255,.06)', borderRadius: 3, overflow: 'hidden' }}>
                  <div style={{
                    height: '100%', width: `${completionPct}%`, borderRadius: 3,
                    background: completionPct >= 80 ? 'linear-gradient(90deg,#059669,#34d399)' : completionPct >= 60 ? 'linear-gradient(90deg,#2563eb,#60a5fa)' : 'linear-gradient(90deg,#d97706,#fbbf24)',
                    transition: 'width 1.2s cubic-bezier(.4,0,.2,1)',
                    boxShadow: `0 0 12px ${completionPct >= 80 ? 'rgba(52,211,153,.4)' : 'rgba(59,130,246,.4)'}`,
                  }} />
                </div>
                {completionPct < 100 && (
                  <p style={{ fontSize: '.7rem', color: '#3f5068', margin: '5px 0 0' }}>
                    Missing: {completionItems.filter(i => !i.done).map(i => i.label).join(' · ')}
                  </p>
                )}
              </div>

              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <Link to="/browse" style={{
                  background: 'linear-gradient(135deg,#3b82f6,#2563eb)', color: '#fff',
                  borderRadius: 10, padding: '10px 22px', fontSize: '.875rem', fontWeight: 600,
                  textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 7,
                  boxShadow: '0 0 24px rgba(59,130,246,.3)', transition: 'box-shadow .2s, transform .2s',
                }}
                onMouseEnter={e => { e.currentTarget.style.boxShadow='0 0 40px rgba(59,130,246,.5)'; e.currentTarget.style.transform='translateY(-1px)'; }}
                onMouseLeave={e => { e.currentTarget.style.boxShadow='0 0 24px rgba(59,130,246,.3)'; e.currentTarget.style.transform=''; }}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
                  Browse members
                </Link>
                <Link to="/profile/me" style={{
                  background: 'rgba(255,255,255,.06)', color: '#94a3b8', border: '1px solid rgba(255,255,255,.1)',
                  borderRadius: 10, padding: '10px 22px', fontSize: '.875rem', fontWeight: 500, textDecoration: 'none',
                  transition: 'background .15s, color .15s',
                }}
                onMouseEnter={e => { e.currentTarget.style.background='rgba(255,255,255,.1)'; e.currentTarget.style.color='#f1f5f9'; }}
                onMouseLeave={e => { e.currentTarget.style.background='rgba(255,255,255,.06)'; e.currentTarget.style.color='#94a3b8'; }}>
                  Edit profile
                </Link>
              </div>
            </div>

            {/* Right — stat grid */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, flex: '0 0 auto' }}>
              {[
                { label: 'Skills offered', value: offeredCount, color: '#60a5fa', bg: 'rgba(59,130,246,.15)',
                  icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg> },
                { label: 'Skills wanted', value: wantedCount, color: '#a78bfa', bg: 'rgba(139,92,246,.15)',
                  icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg> },
                { label: 'Pending', value: pendingCount, color: '#fbbf24', bg: 'rgba(245,158,11,.15)',
                  icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg> },
                { label: 'Exchanges', value: acceptedCount, color: '#34d399', bg: 'rgba(52,211,153,.15)',
                  icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg> },
              ].map(s => (
                <div key={s.label} style={{
                  background: 'rgba(255,255,255,.04)', border: '1px solid rgba(255,255,255,.07)',
                  borderRadius: 14, padding: '16px 18px', minWidth: 140, transition: 'all .2s',
                }}
                onMouseEnter={e => { e.currentTarget.style.background='rgba(255,255,255,.07)'; e.currentTarget.style.borderColor=`${s.color}33`; }}
                onMouseLeave={e => { e.currentTarget.style.background='rgba(255,255,255,.04)'; e.currentTarget.style.borderColor='rgba(255,255,255,.07)'; }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                    <div style={{ width: 30, height: 30, borderRadius: 9, background: s.bg, color: s.color, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      {s.icon}
                    </div>
                    <div style={{ fontSize: '1.65rem', fontWeight: 800, color: '#f1f5f9', lineHeight: 1 }}>
                      <AnimatedNumber value={s.value} />
                    </div>
                  </div>
                  <div style={{ fontSize: '.72rem', color: '#64748b', fontWeight: 500 }}>{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ══════════════════════════════════════════════════════
            MAIN GRID
        ══════════════════════════════════════════════════════ */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 24, alignItems: 'start' }}>

          {/* ── LEFT COLUMN ── */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>

            {/* SUGGESTED MATCHES */}
            <div className="fade-2" style={{
              background: 'rgba(255,255,255,.025)', border: '1px solid rgba(255,255,255,.06)',
              borderRadius: 18, padding: '24px 24px 28px',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
                <div>
                  <h2 style={{ margin: 0, fontSize: '1rem', fontWeight: 700, color: '#f1f5f9' }}>Suggested matches</h2>
                  <p style={{ margin: '3px 0 0', fontSize: '.78rem', color: '#475569' }}>People whose skills complement yours</p>
                </div>
                <Link to="/browse" style={{ fontSize: '.82rem', fontWeight: 600, color: '#60a5fa', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 4 }}>
                  See all →
                </Link>
              </div>

              {matches.length === 0 ? <EmptyMatchesState /> : (
                <>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 14 }}>
                    {pageMatches.map((match, i) => {
                      const u = match.user;
                      const { c, bg } = ACOL[(matchPage * PER_PAGE + i) % ACOL.length];
                      const offers = match.offered_skills || [];
                      const wants  = match.wanted_skills  || [];
                      const score  = match.score ?? 0;
                      const sc = scoreColor(score);
                      const sent = requestSent[u.id] || sentReqs.some(r => r.receiver?.id === u.id);

                      return (
                        <div key={u.id} className="match-card" style={{
                          position: 'relative',
                          background: 'rgba(255,255,255,.03)', border: '1px solid rgba(255,255,255,.07)',
                          borderRadius: 14, padding: '18px 16px 16px', overflow: 'hidden',
                        }}>
                          {/* Score badge */}
                          <div style={{
                            position: 'absolute', top: 12, right: 12,
                            background: `${sc}18`, border: `1px solid ${sc}44`,
                            color: sc, fontSize: '.68rem', fontWeight: 700,
                            padding: '2px 8px', borderRadius: 999,
                            display: 'flex', alignItems: 'center', gap: 4,
                          }}>
                            <span style={{ width: 5, height: 5, borderRadius: '50%', background: sc }} />
                            {score}%
                          </div>

                          {/* User */}
                          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', marginBottom: 14, marginTop: 2 }}>
                            <Avatar photo={u.photo_url} name={u.name} size={52} color={c} bg={bg} fontSize={18} />
                            <div style={{ fontSize: '.92rem', fontWeight: 700, color: '#f1f5f9', marginTop: 10 }}>{u.name}</div>
                            {(u.role || u.title) && <div style={{ fontSize: '.73rem', color: '#94a3b8', marginTop: 2 }}>{u.role || u.title}</div>}
                            {u.location && <div style={{ fontSize: '.7rem', color: '#4a6080', marginTop: 2 }}>{u.location}</div>}
                          </div>

                          {offers.length > 0 && (
                            <div style={{ marginBottom: 10 }}>
                              <div style={{ fontSize: '.65rem', color: '#475569', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.05em', marginBottom: 5 }}>Offers</div>
                              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                                {offers.slice(0, 3).map(s => <SkillPill key={s} name={s} />)}
                              </div>
                            </div>
                          )}

                          {wants.length > 0 && (
                            <div style={{ marginBottom: 14 }}>
                              <div style={{ fontSize: '.65rem', color: '#475569', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.05em', marginBottom: 5 }}>Wants</div>
                              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                                {wants.slice(0, 3).map(s => <SkillPill key={s} name={s} />)}
                              </div>
                            </div>
                          )}

                          <div style={{ display: 'flex', gap: 7 }}>
                            <Link to={`/profile/${u.id}`} style={{
                              flex: 1, padding: '8px', textAlign: 'center', borderRadius: 8,
                              background: 'rgba(255,255,255,.05)', border: '1px solid rgba(255,255,255,.09)',
                              color: '#94a3b8', fontSize: '.73rem', fontWeight: 600, textDecoration: 'none',
                              transition: 'background .15s, color .15s',
                            }}
                            onMouseEnter={e => { e.currentTarget.style.background='rgba(255,255,255,.09)'; e.currentTarget.style.color='#f1f5f9'; }}
                            onMouseLeave={e => { e.currentTarget.style.background='rgba(255,255,255,.05)'; e.currentTarget.style.color='#94a3b8'; }}>
                              View profile
                            </Link>
                            <button onClick={() => !sent && handleRequest(u.id)} disabled={sent} style={{
                              flex: 1, padding: '8px', borderRadius: 8, fontSize: '.73rem', fontWeight: 600,
                              border: 'none', cursor: sent ? 'default' : 'pointer',
                              background: sent ? 'rgba(52,211,153,.1)' : 'linear-gradient(135deg,#3b82f6,#2563eb)',
                              color: sent ? '#34d399' : '#fff', border: sent ? '1px solid rgba(52,211,153,.25)' : 'none',
                              boxShadow: sent ? 'none' : '0 4px 14px rgba(59,130,246,.3)',
                              transition: 'all .15s',
                            }}>
                              {sent ? '✓ Sent' : 'Send request'}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Pagination */}
                  {totalPages > 1 && (
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, marginTop: 20 }}>
                      <button onClick={() => setMatchPage(p => Math.max(0, p - 1))} disabled={matchPage === 0}
                        style={{ width: 30, height: 30, borderRadius: '50%', border: '1px solid rgba(255,255,255,.1)', background: 'rgba(255,255,255,.04)', color: matchPage === 0 ? '#2d3f5e' : '#94a3b8', cursor: matchPage === 0 ? 'not-allowed' : 'pointer', fontSize: '.9rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>‹</button>
                      {Array.from({ length: totalPages }).map((_, i) => (
                        <button key={i} onClick={() => setMatchPage(i)} style={{ width: matchPage === i ? 20 : 6, height: 6, borderRadius: 3, border: 'none', cursor: 'pointer', background: matchPage === i ? '#3b82f6' : 'rgba(255,255,255,.15)', transition: 'all .2s' }} />
                      ))}
                      <button onClick={() => setMatchPage(p => Math.min(totalPages - 1, p + 1))} disabled={matchPage >= totalPages - 1}
                        style={{ width: 30, height: 30, borderRadius: '50%', border: '1px solid rgba(255,255,255,.1)', background: 'rgba(255,255,255,.04)', color: matchPage >= totalPages - 1 ? '#2d3f5e' : '#94a3b8', cursor: matchPage >= totalPages - 1 ? 'not-allowed' : 'pointer', fontSize: '.9rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>›</button>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* INCOMING REQUESTS */}
            <div className="fade-3" style={{
              background: 'rgba(255,255,255,.025)', border: '1px solid rgba(255,255,255,.06)',
              borderRadius: 18, overflow: 'hidden',
            }}>
              <div style={{ padding: '18px 22px 16px', borderBottom: '1px solid rgba(255,255,255,.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <h2 style={{ margin: 0, fontSize: '1rem', fontWeight: 700, color: '#f1f5f9' }}>Incoming requests</h2>
                    {pendingCount > 0 && (
                      <span style={{ fontSize: '.65rem', fontWeight: 700, background: '#3b82f6', color: '#fff', padding: '2px 8px', borderRadius: 20 }}>
                        {pendingCount}
                      </span>
                    )}
                  </div>
                  <p style={{ margin: '3px 0 0', fontSize: '.78rem', color: '#475569' }}>People who want to exchange skills with you</p>
                </div>
                <Link to="/profile/me" style={{ fontSize: '.78rem', color: '#3b82f6', textDecoration: 'none', fontWeight: 600 }}>Manage →</Link>
              </div>

              <div style={{ padding: '12px 16px 16px' }}>
                {recvReqs.filter(r => r.status === 'pending').length === 0 ? (
                  <div style={{ padding: '32px 16px', textAlign: 'center' }}>
                    <div style={{ fontSize: '1.8rem', marginBottom: 8, opacity: .35 }}>📭</div>
                    <p style={{ color: '#3f5068', fontSize: '.85rem', margin: 0 }}>No pending requests</p>
                    <p style={{ color: '#2d3f5e', fontSize: '.78rem', margin: '4px 0 0' }}>When someone reaches out, it'll appear here</p>
                  </div>
                ) : (
                  recvReqs.filter(r => r.status === 'pending').slice(0, 5).map((req, i) => {
                    const { c, bg } = ACOL[i % ACOL.length];
                    return (
                      <div key={req.id} style={{
                        display: 'flex', alignItems: 'center', gap: 12,
                        padding: '11px 13px', borderRadius: 12,
                        background: 'rgba(255,255,255,.02)', border: '1px solid rgba(255,255,255,.05)',
                        marginBottom: 8, transition: 'background .15s',
                      }}
                      onMouseEnter={e => e.currentTarget.style.background='rgba(255,255,255,.05)'}
                      onMouseLeave={e => e.currentTarget.style.background='rgba(255,255,255,.02)'}>
                        <Avatar name={req.sender?.name} size={40} color={c} bg={bg} fontSize={14} />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontWeight: 600, fontSize: '.875rem', color: '#e2e8f0' }}>{req.sender?.name}</div>
                          <div style={{ fontSize: '.75rem', color: '#475569', marginTop: 1 }}>Wants to exchange skills</div>
                        </div>
                        <div style={{ display: 'flex', gap: 7, flexShrink: 0 }}>
                          <button className="action-btn btn-accept" onClick={() => handleAccept(req.id)} disabled={actionLoading === req.id}>
                            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                            {actionLoading === req.id ? '…' : 'Accept'}
                          </button>
                          <button className="action-btn btn-reject" onClick={() => handleReject(req.id)} disabled={actionLoading === req.id}>
                            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                            Decline
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* SENT REQUESTS */}
            <div className="fade-4" style={{
              background: 'rgba(255,255,255,.025)', border: '1px solid rgba(255,255,255,.06)',
              borderRadius: 18, overflow: 'hidden',
            }}>
              <div style={{ padding: '18px 22px 16px', borderBottom: '1px solid rgba(255,255,255,.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h2 style={{ margin: 0, fontSize: '1rem', fontWeight: 700, color: '#f1f5f9' }}>Sent requests</h2>
                  <p style={{ margin: '3px 0 0', fontSize: '.78rem', color: '#475569' }}>Track the status of your outgoing requests</p>
                </div>
                {sentReqs.length > 4 && (
                  <Link to="/profile/me" style={{ fontSize: '.78rem', color: '#3b82f6', textDecoration: 'none', fontWeight: 600 }}>View all →</Link>
                )}
              </div>

              <div style={{ padding: '12px 16px 16px' }}>
                {sentReqs.length === 0 ? (
                  <div style={{ padding: '32px 16px', textAlign: 'center' }}>
                    <div style={{ fontSize: '1.8rem', marginBottom: 8, opacity: .35 }}>📤</div>
                    <p style={{ color: '#3f5068', fontSize: '.85rem', margin: 0 }}>No sent requests yet</p>
                    <p style={{ color: '#2d3f5e', fontSize: '.78rem', margin: '4px 0 16px' }}>Find someone to exchange skills with</p>
                    <Link to="/browse" style={{
                      display: 'inline-flex', alignItems: 'center', gap: 6,
                      padding: '8px 16px', borderRadius: 8,
                      background: 'rgba(59,130,246,.1)', border: '1px solid rgba(59,130,246,.2)',
                      color: '#60a5fa', fontSize: '.8rem', fontWeight: 600, textDecoration: 'none',
                    }}>Browse members →</Link>
                  </div>
                ) : (
                  sentReqs.slice(0, 4).map((req, i) => {
                    const { c, bg } = ACOL[i % ACOL.length];
                    const statusMap = {
                      pending:  { label: 'Pending',  color: '#fbbf24', bg: 'rgba(245,158,11,.1)',   border: 'rgba(245,158,11,.25)'  },
                      accepted: { label: 'Accepted', color: '#34d399', bg: 'rgba(52,211,153,.1)',   border: 'rgba(52,211,153,.25)'  },
                      rejected: { label: 'Declined', color: '#f87171', bg: 'rgba(239,68,68,.1)',    border: 'rgba(239,68,68,.25)'   },
                    };
                    const st = statusMap[req.status] || statusMap.pending;
                    return (
                      <div key={req.id} style={{
                        display: 'flex', alignItems: 'center', gap: 12,
                        padding: '11px 13px', borderRadius: 12,
                        background: 'rgba(255,255,255,.02)', border: '1px solid rgba(255,255,255,.05)',
                        marginBottom: 8, transition: 'background .15s',
                      }}
                      onMouseEnter={e => e.currentTarget.style.background='rgba(255,255,255,.05)'}
                      onMouseLeave={e => e.currentTarget.style.background='rgba(255,255,255,.02)'}>
                        <Avatar name={req.receiver?.name} photo={req.receiver?.photo_url} size={40} color={c} bg={bg} fontSize={14} />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontWeight: 600, fontSize: '.875rem', color: '#e2e8f0', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {req.receiver?.name}
                          </div>
                          <div style={{ fontSize: '.73rem', color: '#475569', marginTop: 1 }}>Skill exchange request</div>
                        </div>
                        <span style={{
                          fontSize: '.7rem', fontWeight: 700, flexShrink: 0,
                          padding: '3px 10px', borderRadius: 999,
                          background: st.bg, color: st.color, border: `1px solid ${st.border}`,
                          display: 'flex', alignItems: 'center', gap: 5,
                        }}>
                          <span style={{ width: 5, height: 5, borderRadius: '50%', background: st.color, flexShrink: 0 }} />
                          {st.label}
                        </span>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

          </div>

          {/* ── RIGHT COLUMN ── */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

            {/* PROFILE STRENGTH */}
            <div className="fade-2" style={{
              background: 'rgba(255,255,255,.025)', border: '1px solid rgba(255,255,255,.06)',
              borderRadius: 18, padding: '20px',
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <h2 style={{ margin: 0, fontSize: '.95rem', fontWeight: 700, color: '#f1f5f9' }}>Profile strength</h2>
                <span style={{ fontSize: '.85rem', fontWeight: 800, color: completionPct >= 80 ? '#34d399' : completionPct >= 60 ? '#60a5fa' : '#fbbf24' }}>{completionPct}%</span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {completionItems.map(item => (
                  <div key={item.label} style={{
                    display: 'flex', alignItems: 'center', gap: 10,
                    padding: '9px 11px', borderRadius: 9,
                    background: item.done ? 'rgba(52,211,153,.05)' : 'rgba(255,255,255,.02)',
                    border: `1px solid ${item.done ? 'rgba(52,211,153,.12)' : 'rgba(255,255,255,.05)'}`,
                    transition: 'all .2s',
                  }}>
                    <div style={{
                      width: 18,
                      height: 18,
                      borderRadius: 5,
                      flexShrink: 0,
                      background: item.done ? 'rgba(52,211,153,.15)' : 'rgba(255,255,255,.04)',
                      border: `1px solid ${item.done ? 'rgba(52,211,153,.35)' : 'rgba(255,255,255,.08)'}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}>
                      {item.done ? (
                        <Check size={12} color="#34d399" strokeWidth={3} />
                      ) : (
                        <Circle size={8} color="rgba(148,163,184,.6)" />
                      )}
                    </div>
                    <span style={{ fontSize: '.8rem', color: item.done ? '#64748b' : '#475569', textDecoration: item.done ? 'line-through' : 'none', flex: 1 }}>
                      {item.label}
                    </span>
                    {item.done && <span style={{ fontSize: '.65rem', color: '#34d399' }}>✓</span>}
                  </div>
                ))}
              </div>

              {completionPct < 100 && (
                <Link to="/profile/me" style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                  marginTop: 14, padding: '10px',
                  background: 'rgba(59,130,246,.08)', border: '1px solid rgba(59,130,246,.18)',
                  borderRadius: 10, color: '#60a5fa', fontSize: '.82rem', fontWeight: 600, textDecoration: 'none',
                  transition: 'background .15s',
                }}
                onMouseEnter={e => e.currentTarget.style.background='rgba(59,130,246,.14)'}
                onMouseLeave={e => e.currentTarget.style.background='rgba(59,130,246,.08)'}>
                  Complete profile →
                </Link>
              )}
            </div>

            {/* MY SKILLS SNAPSHOT */}
            <div className="fade-3" style={{
              background: 'rgba(255,255,255,.025)', border: '1px solid rgba(255,255,255,.06)',
              borderRadius: 18, padding: '20px',
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <h2 style={{ margin: 0, fontSize: '.95rem', fontWeight: 700, color: '#f1f5f9' }}>My skills</h2>
                <Link to="/profile/me" style={{ fontSize: '.75rem', color: '#3b82f6', textDecoration: 'none', fontWeight: 600 }}>Edit →</Link>
              </div>

              {mySkills.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '20px 0' }}>
                  <p style={{ color: '#3f5068', fontSize: '.82rem', margin: '0 0 12px' }}>No skills added yet</p>
                  <Link to="/profile/me" style={{
                    display: 'inline-flex', alignItems: 'center', gap: 5,
                    padding: '7px 14px', borderRadius: 7,
                    background: 'rgba(59,130,246,.1)', border: '1px solid rgba(59,130,246,.2)',
                    color: '#60a5fa', fontSize: '.78rem', fontWeight: 600, textDecoration: 'none',
                  }}>+ Add skills</Link>
                </div>
              ) : (
                <>
                  {/* Offered */}
                  {mySkills.filter(s => s.type === 'offer' || s.type === 'offre').length > 0 && (
                    <div style={{ marginBottom: 14 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
                        <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#34d399' }} />
                        <span style={{ fontSize: '.68rem', color: '#475569', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.05em' }}>I can teach</span>
                        <span style={{ marginLeft: 'auto', fontSize: '.68rem', color: '#3f5068' }}>
                          {mySkills.filter(s => s.type === 'offer' || s.type === 'offre').length}
                        </span>
                      </div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                        {mySkills.filter(s => s.type === 'offer' || s.type === 'offre').slice(0, 6).map((s, i) => (
                          <SkillPill key={s.id || i} name={getSkillName(s)} category={getSkillCategory(s)} />
                        ))}
                        {mySkills.filter(s => s.type === 'offer' || s.type === 'offre').length > 6 && (
                          <span style={{ fontSize: '.7rem', color: '#475569', padding: '3px 8px', borderRadius: 6, background: 'rgba(255,255,255,.04)', border: '1px solid rgba(255,255,255,.08)' }}>
                            +{mySkills.filter(s => s.type === 'offer' || s.type === 'offre').length - 6} more
                          </span>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Divider */}
                  {mySkills.filter(s => s.type === 'offer' || s.type === 'offre').length > 0 &&
                   mySkills.filter(s => s.type === 'want').length > 0 && (
                    <div style={{ height: 1, background: 'rgba(255,255,255,.05)', margin: '4px 0 14px' }} />
                  )}

                  {/* Wanted */}
                  {mySkills.filter(s => s.type === 'want').length > 0 && (
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
                        <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#a78bfa' }} />
                        <span style={{ fontSize: '.68rem', color: '#475569', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.05em' }}>I want to learn</span>
                        <span style={{ marginLeft: 'auto', fontSize: '.68rem', color: '#3f5068' }}>
                          {mySkills.filter(s => s.type === 'want').length}
                        </span>
                      </div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                        {mySkills.filter(s => s.type === 'want').slice(0, 6).map((s, i) => (
                          <SkillPill key={s.id || i} name={getSkillName(s)} category={getSkillCategory(s)} />
                        ))}
                        {mySkills.filter(s => s.type === 'want').length > 6 && (
                          <span style={{ fontSize: '.7rem', color: '#475569', padding: '3px 8px', borderRadius: 6, background: 'rgba(255,255,255,.04)', border: '1px solid rgba(255,255,255,.08)' }}>
                            +{mySkills.filter(s => s.type === 'want').length - 6} more
                          </span>
                        )}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* QUICK ACTIONS */}
            <div className="fade-3" style={{
              background: 'rgba(255,255,255,.025)', border: '1px solid rgba(255,255,255,.06)',
              borderRadius: 18, padding: '20px',
            }}>
              <h2 style={{ margin: '0 0 14px', fontSize: '.95rem', fontWeight: 700, color: '#f1f5f9' }}>Quick actions</h2>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {[
                  { title: 'Browse members',  sub: 'Find your match',      to: '/browse',      color: '#60a5fa', bg: 'rgba(59,130,246,.14)',
                    icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg> },
                  { title: 'Add a skill',     sub: 'Grow your profile',    to: '/profile/me',  color: '#34d399', bg: 'rgba(52,211,153,.14)',
                    icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg> },
                  { title: 'Messages',        sub: 'Chat with partners',   to: '/messages',    color: '#a78bfa', bg: 'rgba(139,92,246,.14)',
                    icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg> },
                  { title: 'My matches',      sub: 'View all matches',     to: '/profile/me',  color: '#fbbf24', bg: 'rgba(245,158,11,.14)',
                    icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg> },
                ].map(a => (
                  <Link key={a.title} to={a.to} className="qa-link">
                    <div style={{ width: 38, height: 38, borderRadius: 10, background: a.bg, color: a.color, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      {a.icon}
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ color: '#e2e8f0', fontSize: '.875rem', fontWeight: 600 }}>{a.title}</div>
                      <div style={{ color: '#475569', fontSize: '.73rem', marginTop: 1 }}>{a.sub}</div>
                    </div>
                    <svg style={{ marginLeft: 'auto', color: '#2d3f5e', flexShrink: 0 }} width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
                  </Link>
                ))}
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
