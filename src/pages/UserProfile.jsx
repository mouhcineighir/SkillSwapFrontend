import { useEffect, useMemo, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import {
  Award,
  Circle,
  Layers3,
  Star,
  BarChart3,
  MessageSquare,
  Send, 
  MessageCircle,
} from "lucide-react";

// ─── Design tokens ────────────────────────────────────────────────────────────
const C = {
  bg:     '#060c1a',
  card:   '#0b1220',
  card2:  '#0d1526',
  border: 'rgba(255,255,255,.07)',
  text:   '#e2e8f0',
  muted:  '#64748b',
  blue:   '#3b82f6',
  blue2:  '#2563eb',
  purple: '#a78bfa',
  green:  '#34d399',
  orange: '#fbbf24',
  red:    '#f87171',
  cyan:   '#22d3ee',
};

const CAT_COLORS = {
  Programming: { c: '#60a5fa', bg: 'rgba(59,130,246,.1)',  b: 'rgba(59,130,246,.22)' },
  Design:      { c: '#a78bfa', bg: 'rgba(139,92,246,.1)', b: 'rgba(139,92,246,.22)' },
  Data:        { c: '#34d399', bg: 'rgba(52,211,153,.1)',  b: 'rgba(52,211,153,.22)' },
  Languages:   { c: '#fbbf24', bg: 'rgba(245,158,11,.1)', b: 'rgba(245,158,11,.22)' },
};

const SKILL_CAT = {
  HTML:'Programming',CSS:'Programming',JavaScript:'Programming',React:'Programming',
  Laravel:'Programming',PHP:'Programming',Bootstrap:'Programming',Tailwind:'Programming',
  Python:'Programming','Git / GitHub':'Programming','Node.js':'Programming',
  'Vue.js':'Programming',TypeScript:'Programming',
  'UI/UX Design':'Design',Figma:'Design',Canva:'Design','Adobe XD':'Design',Photoshop:'Design',
  MySQL:'Data',MongoDB:'Data',SQL:'Data',Excel:'Data','Power BI':'Data',Pandas:'Data',
  English:'Languages',French:'Languages',Arabic:'Languages',Spanish:'Languages',German:'Languages',
};

function skillPillStyle(name) {
  const cat = SKILL_CAT[name?.trim()];
  const p = (cat && CAT_COLORS[cat]) || { c: '#94a3b8', bg: 'rgba(148,163,184,.08)', b: 'rgba(148,163,184,.18)' };
  return {
    color: p.c, background: p.bg, border: `1px solid ${p.b}`,
    padding: '5px 13px', borderRadius: 8, fontSize: '.72rem', fontWeight: 600,
    display: 'inline-flex', alignItems: 'center', gap: 5,
  };
}

function timeAgo(dateStr) {
  if (!dateStr) return '';
  const diff = Math.floor((Date.now() - new Date(dateStr)) / 1000);
  if (diff < 60)     return 'just now';
  if (diff < 3600)   return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400)  return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
  return new Date(dateStr).toLocaleDateString();
}

function renderStars(score) {
  const r = Math.round(score);
  return Array.from({ length: 5 }, (_, i) => (
    <span key={i} style={{ color: i < r ? C.orange : 'rgba(255,255,255,.15)', fontSize: '.95rem' }}>★</span>
  ));
}

// ─── Sub-components ───────────────────────────────────────────────────────────
function Badge({ label, color }) {
  return (
    <span style={{
      color, background: `${color}18`, border: `1px solid ${color}2e`,
      padding: '4px 12px', borderRadius: 999, fontSize: '.72rem', fontWeight: 700,
      letterSpacing: '.02em',
    }}>
      {label}
    </span>
  );
}

function Alert({ color, text }) {
  return (
    <div style={{
      color, background: `${color}12`, border: `1px solid ${color}30`,
      borderRadius: 12, padding: '12px 16px', marginBottom: 16,
      fontWeight: 600, fontSize: '.875rem', display: 'flex', alignItems: 'center', gap: 10,
    }}>
      <span style={{ fontSize: '1rem' }}>{color === C.green ? '✓' : '⚠'}</span>
      {text}
    </div>
  );
}

function Card({ children, style = {}, className = '' }) {
  return (
    <div
      className={`up-card ${className}`}
      style={{
        background: 'linear-gradient(160deg,rgba(15,23,42,.98),rgba(9,15,28,.98))',
        border: `1px solid ${C.border}`, borderRadius: 20,
        boxShadow: '0 8px 32px rgba(0,0,0,.22)',
        overflow: 'hidden', ...style,
      }}
    >
      {children}
    </div>
  );
}

function CardHeader({ title, subtitle, action }) {
  return (
    <div style={{
      padding: '18px 22px 15px',
      borderBottom: `1px solid ${C.border}`,
      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    }}>
      <div>
        <h3 style={{ margin: 0, fontSize: '.95rem', fontWeight: 700, color: '#f1f5f9' }}>{title}</h3>
        {subtitle && <p style={{ margin: '3px 0 0', fontSize: '.75rem', color: C.muted }}>{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

function CardBody({ children, style = {} }) {
  return <div style={{ padding: '18px 22px', ...style }}>{children}</div>;
}

function EmptyState({ icon, title, text }) {
  return (
    <div style={{
      textAlign: 'center', padding: '32px 16px',
      border: `1px dashed rgba(255,255,255,.07)`, borderRadius: 14,
    }}>
      <div style={{ fontSize: '2rem', marginBottom: 10, opacity: .4 }}>{icon}</div>
      <p style={{ color: '#94a3b8', margin: 0, fontSize: '.875rem', fontWeight: 600 }}>{title}</p>
      {text && <p style={{ color: C.muted, margin: '5px 0 0', fontSize: '.8rem' }}>{text}</p>}
    </div>
  );
}

function ProgressRing({ value, size = 76, stroke = 6 }) {
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const dash = circ * (Math.min(100, Math.max(0, value)) / 100);
  return (
    <div style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(255,255,255,.05)" strokeWidth={stroke} />
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="url(#ring-g)" strokeWidth={stroke}
          strokeDasharray={`${dash} ${circ-dash}`} strokeLinecap="round" />
        <defs>
          <linearGradient id="ring-g" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#1d4ed8" />
            <stop offset="100%" stopColor="#60a5fa" />
          </linearGradient>
        </defs>
      </svg>
      <div style={{
        position: 'absolute', inset: 0, display: 'flex', alignItems: 'center',
        justifyContent: 'center', fontSize: '.78rem', fontWeight: 800, color: '#f1f5f9',
      }}>
        {value}%
      </div>
    </div>
  );
}

function SkillBar({ skill }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', marginBottom: 12 }}>
      <span style={skillPillStyle(skill)}>{skill}</span>
    </div>
  );
}

// ─── Tabs ────────────────────────────────────────────────────────────────────
function Tabs({ tabs, active, onChange }) {
  return (
    <div style={{
      display: 'flex', gap: 4,
      background: 'rgba(5,8,20,.6)', border: `1px solid ${C.border}`,
      borderRadius: 12, padding: 4, marginBottom: 24,
    }}>
      {tabs.map(tab => (
        <button
          key={tab.id}
          onClick={() => onChange(tab.id)}
          style={{
            flex: 1, padding: '9px 16px', borderRadius: 9, border: 'none',
            background: active === tab.id
              ? 'linear-gradient(135deg,rgba(37,99,235,.25),rgba(59,130,246,.15))'
              : 'transparent',
            color: active === tab.id ? '#f1f5f9' : C.muted,
            fontWeight: active === tab.id ? 700 : 500,
            fontSize: '.82rem', cursor: 'pointer', transition: 'all .2s',
            borderTop: active === tab.id ? '1px solid rgba(59,130,246,.3)' : '1px solid transparent',
          }}
        >
          {tab.icon} {tab.label}
          {tab.count != null && (
            <span style={{
              marginLeft: 6, background: active === tab.id ? 'rgba(59,130,246,.25)' : 'rgba(255,255,255,.07)',
              color: active === tab.id ? C.blue : C.muted,
              padding: '1px 7px', borderRadius: 999, fontSize: '.68rem', fontWeight: 700,
            }}>
              {tab.count}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
export default function UserProfile() {
  const { id }         = useParams();
  const { user: auth } = useAuth();
  const navigate       = useNavigate();

  const [profile,     setProfile]     = useState(null);
  const [offerSkills, setOfferSkills] = useState([]);
  const [wantSkills,  setWantSkills]  = useState([]);
  const [ratings,     setRatings]     = useState([]);
  const [avgRating,   setAvgRating]   = useState(null);
  const [matchScore,  setMatchScore]  = useState(null);
  const [loading,     setLoading]     = useState(true);
  const [error,       setError]       = useState('');

  const [requesting,   setRequesting]   = useState(false);
  const [requestSent,  setRequestSent]  = useState(false);
  const [requestError, setRequestError] = useState('');

  const [score,      setScore]      = useState(5);
  const [comment,    setComment]    = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitOk,   setSubmitOk]   = useState('');
  const [submitErr,  setSubmitErr]  = useState('');

  const [activeTab, setActiveTab] = useState('skills');

  useEffect(() => {
    if (auth && String(auth.id) === String(id)) { navigate('/profile/me'); return; }

    (async () => {
      try {
        const [usersRes, ratingsRes] = await Promise.all([
          api.get('/api/users'),
          api.get(`/api/users/${id}/ratings`),
        ]);
        const found = usersRes.data.find(m => String(m.user?.id) === String(id));
        if (!found) { setError('User not found.'); return; }
        setProfile(found.user);
        setOfferSkills(found.offered_skills || []);
        setWantSkills(found.wanted_skills   || []);
        setMatchScore(found.score ?? null);
        setRatings(ratingsRes.data.ratings || []);
        setAvgRating(ratingsRes.data.average_rating ?? null);
      } catch {
        setError('Failed to load profile. Please try again.');
      } finally {
        setLoading(false);
      }
    })();
  }, [id, auth, navigate]);

  const handleRequest = async () => {
    setRequesting(true); setRequestError('');
    try {
      await api.post('/api/exchange-requests', { receiver_id: Number(id) });
      setRequestSent(true);
    } catch (err) {
      setRequestError(err.response?.data?.message || 'Could not send request.');
    } finally {
      setRequesting(false);
    }
  };

  const handleReview = async (e) => {
    e.preventDefault();
    setSubmitting(true); setSubmitErr(''); setSubmitOk('');
    try {
      await api.post('/api/ratings', { rated_user_id: Number(id), score, comment });
      setSubmitOk('Review submitted successfully!');
      setComment('');
      const res = await api.get(`/api/users/${id}/ratings`);
      setRatings(res.data.ratings || []);
      setAvgRating(res.data.average_rating ?? null);
    } catch (err) {
      setSubmitErr(
        err.response?.data?.message ||
        err.response?.data?.errors?.rated_user_id?.[0] ||
        'Could not submit review.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const avail = profile?.availability_status || 'offline';
  const availColor = avail === 'available' ? C.green : avail === 'busy' ? C.orange : C.muted;
  const availLabel = avail.charAt(0).toUpperCase() + avail.slice(1);

  const matchLabel = (matchScore ?? 0) >= 70 ? 'Excellent match' : (matchScore ?? 0) >= 45 ? 'Good match' : 'Some overlap';
  const matchColor = (matchScore ?? 0) >= 70 ? C.green : (matchScore ?? 0) >= 45 ? C.blue : C.muted;

  const css = `
    @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800;900&display=swap');
    * { box-sizing: border-box; }
    body { margin: 0; }
    @keyframes fadeUp { from { opacity:0; transform:translateY(16px) } to { opacity:1; transform:translateY(0) } }
    @keyframes scaleIn { from { opacity:0; transform:scale(.94) } to { opacity:1; transform:scale(1) } }
    @keyframes shimmer { 0%,100%{opacity:.4} 50%{opacity:.9} }
    .up-card { transition: border-color .22s, box-shadow .22s, transform .22s; }
    .up-card:hover { border-color: rgba(59,130,246,.18) !important; box-shadow: 0 16px 48px rgba(0,0,0,.32) !important; }
    .up-lift:hover { transform: translateY(-3px); }
    .up-btn { transition: transform .18s, opacity .18s, box-shadow .18s; cursor: pointer; }
    .up-btn:hover { transform: translateY(-2px); opacity: .92; }
    .up-btn:active { transform: scale(.97); }
    .up-input::placeholder { color: #3d5068 !important; }
    .up-input:focus { background: rgba(5,8,20,.8) !important; border-color: rgba(59,130,246,.5) !important; box-shadow: 0 0 0 3px rgba(59,130,246,.1) !important; outline: none; }
    .up-grid {
      position: absolute; inset: 0; pointer-events: none;
      background-image: linear-gradient(rgba(255,255,255,.018) 1px,transparent 1px),
                        linear-gradient(90deg,rgba(255,255,255,.018) 1px,transparent 1px);
      background-size: 48px 48px;
      mask-image: radial-gradient(ellipse at 50% 0%,black 10%,transparent 70%);
    }
    .fade-up { animation: fadeUp .4s ease both; }
    .fade-up-1 { animation: fadeUp .4s .06s ease both; }
    .fade-up-2 { animation: fadeUp .4s .12s ease both; }
    .fade-up-3 { animation: fadeUp .4s .18s ease both; }
    .fade-up-4 { animation: fadeUp .4s .24s ease both; }
    .star-btn { transition: transform .12s, color .12s; }
    .star-btn:hover { transform: scale(1.22); }
    ::-webkit-scrollbar { width: 4px; }
    ::-webkit-scrollbar-track { background: transparent; }
    ::-webkit-scrollbar-thumb { background: #1e2d4a; border-radius: 2px; }
    .info-row { display:flex; align-items:center; gap:12px; padding:10px 0; border-bottom:1px solid rgba(255,255,255,.06); }
    .info-row:last-child { border-bottom: none; }
    .social-link { display:inline-flex; align-items:center; gap:7px; padding:8px 14px; border-radius:10px; background:rgba(255,255,255,.05); border:1px solid rgba(255,255,255,.08); color:#c1cfe0; text-decoration:none; font-size:.82rem; font-weight:600; transition:all .18s; }
    .social-link:hover { background:rgba(59,130,246,.12); border-color:rgba(59,130,246,.3); color:#fff; }
    .review-card { background:rgba(255,255,255,.025); border:1px solid rgba(255,255,255,.06); border-radius:16px; padding:18px; transition:all .2s; }
    .review-card:hover { background:rgba(255,255,255,.04); border-color:rgba(255,255,255,.1); transform:translateY(-2px); }
    .stat-card { background:linear-gradient(160deg,rgba(15,23,42,.98),rgba(9,15,28,.98)); border:1px solid rgba(255,255,255,.07); border-radius:18px; padding:20px; transition:all .22s; }
    .stat-card:hover { border-color:rgba(59,130,246,.2); transform:translateY(-3px); box-shadow:0 20px 50px rgba(0,0,0,.35); }
  `;

  // ── Loading ──
  if (loading) return (
    <div style={{ minHeight: '100vh', background: C.bg, fontFamily: '"DM Sans",sans-serif' }}>
      <style>{css}</style>
      <Navbar />
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '70vh', gap: 16 }}>
        <div style={{ width: 48, height: 48, border: `3px solid rgba(59,130,246,.2)`, borderTopColor: C.blue, borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
        <p style={{ color: C.muted, fontSize: '.85rem', margin: 0 }}>Loading profile…</p>
      </div>
      <style>{`@keyframes spin { to { transform:rotate(360deg) } }`}</style>
    </div>
  );

  // ── Error ──
  if (error) return (
    <div style={{ minHeight: '100vh', background: C.bg, color: C.text, fontFamily: '"DM Sans",sans-serif' }}>
      <style>{css}</style>
      <Navbar />
      <div className="container py-5" style={{ maxWidth: 480, textAlign: 'center' }}>
        <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 20, padding: 40 }}>
          <div style={{
            width: 72, height: 72, borderRadius: '50%', background: 'rgba(248,113,113,.1)',
            border: '1px solid rgba(248,113,113,.2)', margin: '0 auto 20px',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.8rem',
          }}>🔍</div>
          <h4 style={{ fontWeight: 800, marginBottom: 8, color: '#f1f5f9' }}>Profile not found</h4>
          <p style={{ color: C.muted, marginBottom: 24, fontSize: '.9rem' }}>{error}</p>
          <Link to="/browse" style={{
            background: `linear-gradient(135deg,${C.blue2},${C.blue})`, color: '#fff',
            borderRadius: 10, padding: '11px 24px', textDecoration: 'none',
            fontWeight: 700, fontSize: '.875rem', display: 'inline-block',
            boxShadow: '0 4px 18px rgba(59,130,246,.3)',
          }}>
            ← Back to Browse
          </Link>
        </div>
      </div>
    </div>
  );

  // ── Main ──
  return (
    <div style={{
      minHeight: '100vh',
      background: `
        radial-gradient(ellipse at 10% 0%, rgba(37,99,235,.16) 0%, transparent 30%),
        radial-gradient(ellipse at 88% 14%, rgba(139,92,246,.12) 0%, transparent 28%),
        radial-gradient(ellipse at 50% 100%, rgba(6,182,212,.05) 0%, transparent 40%),
        ${C.bg}`,
      color: C.text,
      fontFamily: '"DM Sans",-apple-system,BlinkMacSystemFont,sans-serif',
      position: 'relative',
    }}>
      <style>{css}</style>
      <div className="up-grid" />

      {/* Atmosphere orbs */}
      <div style={{ position:'absolute', top:80, right:-60, width:380, height:380, borderRadius:'50%', background:'radial-gradient(circle,rgba(59,130,246,.09),transparent 65%)', filter:'blur(12px)', pointerEvents:'none' }} />
      <div style={{ position:'absolute', top:380, left:-80, width:300, height:300, borderRadius:'50%', background:'radial-gradient(circle,rgba(139,92,246,.07),transparent 65%)', filter:'blur(10px)', pointerEvents:'none' }} />

      <Navbar />

      <main className="container py-4" style={{ maxWidth: 1180, position: 'relative', zIndex: 2 }}>

        {/* ── Back ── */}
        <div className="fade-up" style={{ marginBottom: 20 }}>
          <button onClick={() => navigate(-1)} className="up-btn" style={{
            background: 'rgba(255,255,255,.04)', border: `1px solid ${C.border}`,
            borderRadius: 9, color: C.muted, cursor: 'pointer',
            padding: '8px 16px', fontSize: '.8rem', fontWeight: 600,
            display: 'inline-flex', alignItems: 'center', gap: 8,
          }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><polyline points="15 18 9 12 15 6"/></svg>
            Back
          </button>
        </div>

        {/* ══════════════════════ HERO ══════════════════════ */}
        <div className="fade-up-1" style={{ marginBottom: 24 }}>
          <Card className="up-lift" style={{
            background: 'linear-gradient(135deg,rgba(18,28,65,.95),rgba(9,15,28,.98) 55%,rgba(12,20,42,.95))',
            padding: '30px 32px', borderRadius: 24,
          }}>
            {/* Glow overlay */}
            <div style={{
              position: 'absolute', inset: 0, borderRadius: 24, pointerEvents: 'none',
              background: 'radial-gradient(ellipse at 8% 12%,rgba(37,99,235,.2),transparent 35%), radial-gradient(ellipse at 90% 35%,rgba(139,92,246,.14),transparent 30%)',
            }} />

            <div className="row align-items-center g-4" style={{ position: 'relative', zIndex: 1 }}>

              {/* Left — identity */}
              <div className="col-lg-7">
                <div style={{ display: 'flex', gap: 26, alignItems: 'flex-start', flexWrap: 'wrap' }}>

                  {/* Avatar */}
                  <div style={{ position: 'relative', flexShrink: 0 }}>
                    <div style={{
                      width: 116, height: 116, borderRadius: '50%',
                      background: 'linear-gradient(135deg,#1d4ed8,#7c3aed)',
                      padding: 3, boxShadow: '0 0 0 1px rgba(255,255,255,.08), 0 0 50px rgba(59,130,246,.4)',
                      position: 'relative',
                    }}>
                      <div style={{
                        width: '100%', height: '100%', borderRadius: '50%',
                        background: 'linear-gradient(135deg,#0d1526,#0b1829)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '2.8rem', fontWeight: 900, color: '#fff',
                        textShadow: '0 2px 8px rgba(0,0,0,.5)',
                        overflow: 'hidden',
                        position: 'relative',
                      }}>
                        {/* Fallback initials */}
                        <span>{profile?.name?.[0]?.toUpperCase() || 'U'}</span>

                        {/* Image overlay */}
                        {profile?.avatar_url && (
                          <img
                            src={profile.avatar_url}
                            alt={profile?.name}
                            style={{
                              position: 'absolute', inset: 0, width: '100%', height: '100%',
                              objectFit: 'cover', zIndex: 1
                            }}
                            onError={(e) => { e.currentTarget.style.display = 'none'; }}
                          />
                        )}
                      </div>
                    </div>
                    {/* Online indicator */}
                    <span style={{
                      position: 'absolute', right: 5, bottom: 7,
                      width: 17, height: 17, borderRadius: '50%',
                      background: availColor,
                      border: `3px solid ${C.card}`,
                      boxShadow: `0 0 14px ${availColor}66`,
                    }} />
                  </div>

                  {/* Info */}
                  <div style={{ flex: 1, minWidth: 200 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 5, flexWrap: 'wrap' }}>
                      <h1 style={{
                        fontSize: 'clamp(1.5rem,3vw,2.1rem)', fontWeight: 900, margin: 0,
                        letterSpacing: '-.6px', color: '#f1f5f9',
                        background: 'linear-gradient(135deg,#f1f5f9,#94a3b8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                      }}>
                        {profile?.name || 'User'}
                      </h1>
                      <span style={{
                        fontSize: '.68rem', fontWeight: 700,
                        background: 'rgba(59,130,246,.12)', border: '1px solid rgba(59,130,246,.25)',
                        color: '#60a5fa', padding: '3px 10px', borderRadius: 999,
                      }}>
                        Member
                      </span>
                    </div>

                    <p style={{ color: C.muted, margin: '0 0 10px', fontSize: '.88rem', display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                      {profile?.level && (
                        <>
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M12 8v4l3 3"/></svg>
                          {profile.level} Developer
                        </>
                      )}
                      {profile?.location && (
                        <>
                          <span style={{ width: 3, height: 3, borderRadius: '50%', background: C.muted, display: 'inline-block' }} />
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
                          {profile.location}
                        </>
                      )}
                    </p>

                    <p style={{ color: '#a8b8cc', lineHeight: 1.78, margin: '0 0 16px', maxWidth: 500, fontSize: '.9rem' }}>
                      {profile?.bio || 'This user has not added a bio yet.'}
                    </p>

                    {/* Badges */}
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7, marginBottom: 16 }}>
                      <Badge label={availLabel} color={availColor} />
                      {profile?.level && <Badge label={profile.level} color={C.purple} />}
                      {avgRating && <Badge label={`${avgRating} ★`} color={C.orange} />}
                      {matchScore !== null && <Badge label={`${matchScore}% match`} color={matchColor} />}
                    </div>

                    {/* Social links */}
                    {(profile?.github_link || profile?.linkedin_link) && (
                      <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
                        {profile?.github_link && (
                          <a href={profile.github_link} target="_blank" rel="noreferrer" className="social-link">
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.3 3.44 9.8 8.2 11.39.6.11.82-.26.82-.58v-2.03c-3.34.73-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.09-.74.08-.73.08-.73 1.2.08 1.84 1.24 1.84 1.24 1.07 1.83 2.81 1.3 3.5.99.11-.78.42-1.3.76-1.6-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.12-.3-.54-1.52.12-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 3-.4c1.02.005 2.04.14 3 .4 2.28-1.55 3.29-1.23 3.29-1.23.66 1.66.24 2.88.12 3.18.77.84 1.24 1.91 1.24 3.22 0 4.61-2.81 5.63-5.48 5.92.43.37.81 1.1.81 2.22v3.29c0 .32.21.7.82.58C20.56 21.8 24 17.3 24 12c0-6.63-5.37-12-12-12z"/></svg>
                            GitHub
                          </a>
                        )}
                        {profile?.linkedin_link && (
                          <a href={profile.linkedin_link} target="_blank" rel="noreferrer" className="social-link">
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
                            LinkedIn
                          </a>
                        )}
                      </div>
                    )}

                    {/* Action buttons */}
                    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                      <button onClick={handleRequest} disabled={requesting || requestSent} className="up-btn" style={{
                        background: requestSent
                          ? 'rgba(52,211,153,.1)'
                          : `linear-gradient(135deg,${C.blue2},#3b82f6)`,
                        color: requestSent ? C.green : '#fff',
                        border: requestSent ? `1px solid ${C.green}44` : '1px solid rgba(255,255,255,.08)',
                        borderRadius: 11, padding: '11px 22px', fontWeight: 700, fontSize: '.875rem',
                        boxShadow: requestSent ? 'none' : '0 4px 20px rgba(37,99,235,.35)',
                        display: 'inline-flex', alignItems: 'center', gap: 8,
                      }}>
                        {requesting ? (
                          <div style={{ width: 15, height: 15, border: '2px solid rgba(255,255,255,.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin .7s linear infinite' }} />
                        ) : requestSent ? (
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                        ) : (
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
                        )}
                        {requesting ? 'Sending…' : requestSent ? 'Request sent' : 'Send exchange request'}
                      </button>

                      <button onClick={() => navigate(`/messages?user=${id}`)} className="up-btn" style={{
                        background: 'rgba(255,255,255,.05)', color: C.text,
                        border: `1px solid ${C.border}`, borderRadius: 11,
                        padding: '11px 22px', fontWeight: 700, fontSize: '.875rem',
                        display: 'inline-flex', alignItems: 'center', gap: 8,
                      }}>
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
                        Message
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right — match insights */}
              <div className="col-lg-5">
                <div style={{
                  background: 'rgba(5,8,22,.5)', border: `1px solid ${C.border}`,
                  borderRadius: 18, padding: '22px 24px', backdropFilter: 'blur(16px)',
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 18 }}>
                    <div>
                      <h4 style={{ margin: 0, fontWeight: 700, color: '#f1f5f9', fontSize: '.95rem' }}>Match insights</h4>
                      <p style={{ margin: '3px 0 0', fontSize: '.75rem', color: C.muted }}>Skill compatibility score</p>
                    </div>
                    <ProgressRing value={matchScore ?? 0} />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 14 }}>
                    {/* They teach */}
                    <div style={{ background: 'rgba(52,211,153,.07)', border: '1px solid rgba(52,211,153,.15)', borderRadius: 13, padding: '13px 14px' }}>
                      <div style={{ fontSize: '.62rem', color: C.green, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '.07em', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 5 }}>
                        <div style={{ width: 5, height: 5, borderRadius: '50%', background: C.green }} />
                        They teach
                      </div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                        {offerSkills.slice(0, 3).map(s => <span key={s} style={skillPillStyle(s)}>{s}</span>)}
                        {offerSkills.length === 0 && <span style={{ color: C.muted, fontSize: '.75rem' }}>None listed</span>}
                      </div>
                    </div>
                    {/* They want */}
                    <div style={{ background: 'rgba(167,139,250,.07)', border: '1px solid rgba(167,139,250,.15)', borderRadius: 13, padding: '13px 14px' }}>
                      <div style={{ fontSize: '.62rem', color: C.purple, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '.07em', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 5 }}>
                        <div style={{ width: 5, height: 5, borderRadius: '50%', background: C.purple }} />
                        They want
                      </div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                        {wantSkills.slice(0, 3).map(s => <span key={s} style={skillPillStyle(s)}>{s}</span>)}
                        {wantSkills.length === 0 && <span style={{ color: C.muted, fontSize: '.75rem' }}>None listed</span>}
                      </div>
                    </div>
                  </div>

                  {/* Exchange potential */}
                  <div style={{
                    background: `${matchColor}0f`, border: `1px solid ${matchColor}25`,
                    borderRadius: 12, padding: '12px 14px',
                    display: 'flex', alignItems: 'center', gap: 10,
                  }}>
                    <div style={{
                      width: 34, height: 34, borderRadius: 9, background: `${matchColor}18`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                    }}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={matchColor} strokeWidth="2.5" strokeLinecap="round"><polyline points="13 17 18 12 13 7"/><polyline points="6 17 11 12 6 7"/></svg>
                    </div>
                    <div>
                      <div style={{ color: matchColor, fontWeight: 700, fontSize: '.85rem' }}>{matchLabel}</div>
                      <div style={{ color: '#94a3b8', fontSize: '.75rem', marginTop: 2 }}>
                        Send a request to start exchanging skills with {profile?.name?.split(' ')[0] || 'this member'}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Alerts */}
        {requestSent  && <Alert color={C.green} text={`Request sent! If ${profile?.name} accepts, you can start messaging.`} />}
        {requestError && <Alert color={C.red}   text={requestError} />}

        {/* ── STAT CARDS ── */}
        <div className="fade-up-2 row g-3 mb-4">
          {[
            { label: 'Skills offered', value: offerSkills.length, color: C.blue,   sub: 'Ready to teach', icon: (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
            )},
            { label: 'Learning goals', value: wantSkills.length, color: C.purple, sub: 'Wants to learn', icon: (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>
            )},
            { label: 'Reviews', value: ratings.length, color: C.orange, sub: avgRating ? `${avgRating} avg rating` : 'No ratings yet', icon: (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
            )},
            { label: 'Match score', value: `${matchScore ?? 0}%`, color: matchColor, sub: matchLabel, icon: (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>
            )},
          ].map(s => (
            <div className="col-6 col-lg-3" key={s.label}>
              <div className="stat-card">
                <div style={{
                  width: 40, height: 40, borderRadius: 11,
                  background: `${s.color}15`, border: `1px solid ${s.color}28`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: s.color, marginBottom: 14,
                }}>
                  {s.icon}
                </div>
                <div style={{ fontSize: '2rem', fontWeight: 900, color: '#f1f5f9', lineHeight: 1, marginBottom: 4 }}>{s.value}</div>
                <div style={{ color: '#94a3b8', fontSize: '.82rem', fontWeight: 600, marginBottom: 5 }}>{s.label}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 5, color: s.color, fontSize: '.72rem', fontWeight: 700 }}>
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>
                  {s.sub}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* ── MAIN GRID ── */}
        <div className="row g-4 fade-up-3">

          {/* Left column */}
          <div className="col-lg-8">

            <Tabs
              active={activeTab}
              onChange={setActiveTab}
              tabs={[
                { id: 'skills',  label: 'Skills',  icon: '◈', count: offerSkills.length + wantSkills.length },
                { id: 'reviews', label: 'Reviews', icon: '★', count: ratings.length },
                { id: 'review',  label: 'Write review', icon: '✎' },
              ]}
            />

            {/* ─── Tab: Skills ─── */}
            {activeTab === 'skills' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                <div className="row g-3">

                  <div className="col-md-6">
                    <Card style={{ height: '100%' }}>
                      <CardHeader title="Skills I Teach" subtitle={`${offerSkills.length} skill${offerSkills.length !== 1 ? 's' : ''} offered`} />
                      <CardBody>
                        {offerSkills.length === 0 ? (
                          <EmptyState icon="📚" title="No teaching skills listed" text="This user hasn't added skills to offer yet." />
                        ) : (
                          offerSkills.map((skill, i) => <SkillBar key={skill} skill={skill} index={i} />)
                        )}
                      </CardBody>
                    </Card>
                  </div>

                  <div className="col-md-6">
                    <Card style={{ height: '100%' }}>
                      <CardHeader title="Skills I Want" subtitle={`${wantSkills.length} learning goal${wantSkills.length !== 1 ? 's' : ''}`} />
                      <CardBody>
                        {wantSkills.length === 0 ? (
                          <EmptyState icon="🎯" title="No learning goals listed" text="This user hasn't added skills they want to learn." />
                        ) : (
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                            {wantSkills.map(skill => (
                              <span key={skill} style={{
                                ...skillPillStyle(skill),
                                padding: '7px 14px', fontSize: '.78rem', borderRadius: 10,
                              }}>
                                {skill}
                              </span>
                            ))}
                          </div>
                        )}
                      </CardBody>
                    </Card>
                  </div>
                </div>
              </div>
            )}

            {/* ─── Tab: Reviews ─── */}
            {activeTab === 'reviews' && (
              <Card>
                <CardHeader
                  title="Reviews"
                  subtitle={`${ratings.length} review${ratings.length !== 1 ? 's' : ''} from skill exchanges`}
                  action={avgRating && <Badge label={`${avgRating} ★ avg`} color={C.orange} />}
                />
                <CardBody>
                  {ratings.length > 0 && (
                    <div style={{ display: 'flex', gap: 28, marginBottom: 24, flexWrap: 'wrap', alignItems: 'center', padding: '16px 0', borderBottom: `1px solid ${C.border}` }}>
                      {/* Score display */}
                      <div style={{ textAlign: 'center', minWidth: 80 }}>
                        <div style={{ fontSize: '3.2rem', fontWeight: 900, color: C.orange, lineHeight: 1 }}>{avgRating}</div>
                        <div style={{ display: 'flex', justifyContent: 'center', gap: 2, margin: '6px 0 4px' }}>{renderStars(avgRating)}</div>
                        <div style={{ color: C.muted, fontSize: '.72rem' }}>{ratings.length} review{ratings.length !== 1 ? 's' : ''}</div>
                      </div>
                      {/* Distribution */}
                      <div style={{ flex: 1, minWidth: 180 }}>
                        {[5,4,3,2,1].map(star => {
                          const count = ratings.filter(r => Number(r.score) === star).length;
                          const pct = ratings.length ? Math.round((count / ratings.length) * 100) : 0;
                          return (
                            <div key={star} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 7 }}>
                              <span style={{ fontSize: '.72rem', color: C.muted, width: 10 }}>{star}</span>
                              <span style={{ color: C.orange, fontSize: '.68rem' }}>★</span>
                              <div style={{ flex: 1, height: 6, borderRadius: 3, background: 'rgba(255,255,255,.05)', overflow: 'hidden' }}>
                                <div style={{
                                  width: `${pct}%`, height: '100%', borderRadius: 3,
                                  background: star >= 4 ? `linear-gradient(90deg,${C.orange}88,${C.orange})` : star === 3 ? '#64748b' : '#f87171',
                                  transition: 'width 1s ease',
                                }} />
                              </div>
                              <span style={{ fontSize: '.7rem', color: C.muted, width: 20 }}>{count}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {ratings.length === 0 ? (
                    <EmptyState
                      icon={<MessageSquare size={28} />}
                      title="No reviews yet"
                      text="Be the first to leave a review after exchanging skills."
                    />
                  ) : (
                    <div className="row g-3">
                      {ratings.map(r => (
                        <div className="col-md-6" key={r.id}>
                          <div className="review-card">
                            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                              <div style={{
                                width: 40, height: 40, borderRadius: '50%', flexShrink: 0,
                                background: 'linear-gradient(135deg,#1d4ed8,#7c3aed)',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                fontWeight: 800, fontSize: '.9rem', color: '#fff',
                              }}>
                                {r.rater?.name?.[0]?.toUpperCase() || 'U'}
                              </div>
                              <div style={{ flex: 1, minWidth: 0 }}>
                                <div style={{ fontWeight: 700, fontSize: '.875rem', color: '#f1f5f9' }}>
                                  {r.rater?.name || 'Anonymous'}
                                </div>
                                <div style={{ fontSize: '.7rem', color: C.muted }}>{timeAgo(r.created_at)}</div>
                              </div>
                              <span style={{
                                background: 'rgba(251,191,36,.1)', border: '1px solid rgba(251,191,36,.22)',
                                color: C.orange, fontSize: '.7rem', fontWeight: 800,
                                padding: '3px 9px', borderRadius: 999,
                              }}>
                                {r.score}/5
                              </span>
                            </div>
                            <div style={{ display: 'flex', gap: 2, marginBottom: 10 }}>{renderStars(r.score)}</div>
                            {r.comment ? (
                              <p style={{
                                color: '#94a3b8', margin: 0, fontSize: '.83rem', lineHeight: 1.7,
                                borderLeft: `2px solid rgba(251,191,36,.25)`, paddingLeft: 12,
                              }}>
                                "{r.comment}"
                              </p>
                            ) : (
                              <p style={{ color: C.muted, fontSize: '.78rem', fontStyle: 'italic', margin: 0 }}>No comment left.</p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardBody>
              </Card>
            )}

            {/* ─── Tab: Write review ─── */}
            {activeTab === 'review' && (
              <Card>
                <CardHeader title="Write a Review" subtitle="Share your experience after a skill exchange" />
                <CardBody>
                  {submitOk  && <Alert color={C.green} text={submitOk} />}
                  {submitErr && <Alert color={C.red}   text={submitErr} />}

                  <form onSubmit={handleReview}>
                    <div style={{ marginBottom: 22 }}>
                      <div style={{ fontSize: '.78rem', color: C.muted, fontWeight: 700, marginBottom: 12, textTransform: 'uppercase', letterSpacing: '.05em' }}>Your rating</div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        {[1,2,3,4,5].map(n => (
                          <button
                            key={n} type="button"
                            onClick={() => setScore(n)}
                            className="star-btn up-btn"
                            style={{
                              width: 44, height: 44, borderRadius: 11, cursor: 'pointer',
                              border: `1px solid ${n <= score ? 'rgba(251,191,36,.4)' : C.border}`,
                              background: n <= score ? 'rgba(251,191,36,.12)' : 'rgba(255,255,255,.03)',
                              color: n <= score ? C.orange : 'rgba(255,255,255,.2)',
                              fontSize: '1.3rem', display: 'flex', alignItems: 'center', justifyContent: 'center',
                            }}
                          >  <Star size={18} fill={n <= score ? "#fbbf24" : "transparent"}
                              stroke={n <= score ? "#fbbf24" : "gray"}/>
                          </button>
                        ))}
                        <span style={{ color: C.muted, fontSize: '.82rem', fontWeight: 600, marginLeft: 10 }}>
                          {['', 'Poor', 'Fair', 'Good', 'Great', 'Excellent'][score]}
                        </span>
                      </div>
                    </div>

                    <div style={{ marginBottom: 20 }}>
                      <div style={{ fontSize: '.78rem', color: C.muted, fontWeight: 700, marginBottom: 10, textTransform: 'uppercase', letterSpacing: '.05em' }}>
                        Comment <span style={{ color: '#2d3f58', textTransform: 'none', letterSpacing: 0 }}>(optional)</span>
                      </div>
                      <textarea
                        className="up-input"
                        rows={4}
                        placeholder="Describe your experience with this person…"
                        value={comment}
                        onChange={e => setComment(e.target.value)}
                        style={{
                          width: '100%',
                          background: 'rgba(255,255,255,.03)',
                          border: `1px solid ${C.border}`,
                          color: C.text, borderRadius: 13, padding: '12px 16px',
                          resize: 'none', fontSize: '.875rem', fontFamily: 'inherit',
                          lineHeight: 1.7, transition: 'all .18s',
                        }}
                      />
                    </div>

                    <button type="submit" disabled={submitting} className="up-btn" style={{
                      background: `linear-gradient(135deg,${C.blue2},${C.blue})`,
                      color: '#fff', border: '1px solid rgba(255,255,255,.08)',
                      borderRadius: 11, padding: '11px 24px',
                      fontWeight: 700, fontSize: '.875rem',
                      boxShadow: '0 4px 18px rgba(37,99,235,.3)',
                      display: 'inline-flex', alignItems: 'center', gap: 9,
                    }}>
                      {submitting && (
                        <div style={{ width: 15, height: 15, border: '2px solid rgba(255,255,255,.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin .7s linear infinite' }} />
                      )}
                      {submitting ? 'Submitting…' : 'Submit review'}
                    </button>
                  </form>
                </CardBody>
              </Card>
            )}
          </div>

          {/* Right sidebar */}
          <div className="col-lg-4">
            <div style={{ position: 'sticky', top: 80, display: 'flex', flexDirection: 'column', gap: 18 }}>

              {/* Profile info */}
              <Card>
                <CardHeader title="Profile info" />
                <CardBody style={{ padding: '12px 22px 18px' }}>
                  {[
                    {
                      label: 'Level',
                      value: profile?.level || '—',
                      icon: <Award size={16} />,
                      color: C.purple
                    },

                    {
                      label: 'Status',
                      value: availLabel,
                      icon: <Circle size={12} />,
                      color: availColor
                    },

                    {
                      label: 'Skills',
                      value: `${offerSkills.length + wantSkills.length} total`,
                      icon: <Layers3 size={16} />,
                      color: C.blue
                    },

                    {
                      label: 'Reviews',
                      value: ratings.length || '0',
                      icon: <Star size={16} />,
                      color: C.orange
                    },

                    {
                      label: 'Avg rating',
                      value: avgRating ? `${avgRating} / 5` : 'No ratings',
                      icon: <BarChart3 size={16} />,
                      color: C.cyan
                    },
                  ].map(row => (
                    <div key={row.label} className="info-row">
                      <div style={{
                        width: 32, height: 32, borderRadius: 8, background: `${row.color}15`,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '.85rem', flexShrink: 0,
                      }}>{row.icon}</div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: '.68rem', color: C.muted, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.05em' }}>{row.label}</div>
                        <div style={{ fontSize: '.875rem', color: '#cbd5e1', fontWeight: 600, marginTop: 1 }}>{row.value}</div>
                      </div>
                    </div>
                  ))}
                </CardBody>
              </Card>

              {/* All skills */}
              {(offerSkills.length > 0 || wantSkills.length > 0) && (
                <Card>
                  <CardHeader title="All skills" />
                  <CardBody>
                    {offerSkills.length > 0 && (
                      <div style={{ marginBottom: 16 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10 }}>
                          <div style={{ width: 6, height: 6, borderRadius: '50%', background: C.green }} />
                          <span style={{ fontSize: '.68rem', color: C.muted, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.05em' }}>Teaches</span>
                        </div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                          {offerSkills.map(s => <span key={s} style={skillPillStyle(s)}>{s}</span>)}
                        </div>
                      </div>
                    )}
                    {wantSkills.length > 0 && (
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10 }}>
                          <div style={{ width: 6, height: 6, borderRadius: '50%', background: C.purple }} />
                          <span style={{ fontSize: '.68rem', color: C.muted, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.05em' }}>Wants to learn</span>
                        </div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                          {wantSkills.map(s => <span key={s} style={skillPillStyle(s)}>{s}</span>)}
                        </div>
                      </div>
                    )}
                  </CardBody>
                </Card>
              )}

              {/* Quick actions */}
              <Card>
                <CardHeader title="Quick actions" />
                <CardBody style={{ padding: '14px 22px 18px' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {[
                      {
                        label: 'Send exchange request',
                        icon: <Send size={15} />,
                        color: C.blue,
                        bg: 'rgba(59,130,246,.1)',
                        border: 'rgba(59,130,246,.22)',
                        action: handleRequest,
                        disabled: requestSent,
                      },

                      {
                        label: 'Send a message',
                        icon: <MessageCircle size={15} />,
                        color: C.purple,
                        bg: 'rgba(139,92,246,.1)',
                        border: 'rgba(139,92,246,.22)',
                        action: () => navigate(`/messages?user=${id}`),
                      },

                      {
                        label: 'Leave a review',
                        icon: <Star size={15} />,
                        color: C.orange,
                        bg: 'rgba(251,191,36,.1)',
                        border: 'rgba(251,191,36,.22)',
                        action: () => setActiveTab('review'),
                      },
                    ].map(a => (
                      <button
                        key={a.label} onClick={a.action}
                        disabled={a.disabled} className="up-btn"
                        style={{
                          display: 'flex', alignItems: 'center', gap: 10,
                          padding: '12px 16px', borderRadius: 11, width: '100%',
                          background: a.bg, border: `1px solid ${a.border}`,
                          color: a.color, fontSize: '.83rem', fontWeight: 700,
                          opacity: a.disabled ? .55 : 1,
                          cursor: a.disabled ? 'default' : 'pointer',
                        }}
                      >
                        {a.icon}{a.label}
                      </button>
                    ))}
                  </div>
                </CardBody>
              </Card>

            </div>
          </div>
        </div>
      </main>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}