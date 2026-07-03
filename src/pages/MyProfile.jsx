import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

// ─── Constants ────────────────────────────────────────────────────────────────
const LEVELS       = ['Beginner', 'Intermediate', 'Advanced'];
const AVAILABILITY = ['available', 'busy', 'offline'];

// ─── Design tokens ────────────────────────────────────────────────────────────
const C = {
  bg:     '#060c1a',
  card:   '#0b1220',
  card2:  '#0d1628',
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

const AVAIL_COLOR = { available: C.green, busy: C.orange, offline: C.muted };

// ─── Skill categories ─────────────────────────────────────────────────────────
const CAT_COLORS = {
  Programming: { c: '#60a5fa', bg: 'rgba(59,130,246,.1)',  b: 'rgba(59,130,246,.25)' },
  Design:      { c: '#a78bfa', bg: 'rgba(139,92,246,.1)',  b: 'rgba(139,92,246,.25)' },
  Data:        { c: '#34d399', bg: 'rgba(52,211,153,.1)',  b: 'rgba(52,211,153,.25)' },
  Languages:   { c: '#fbbf24', bg: 'rgba(245,158,11,.1)',  b: 'rgba(245,158,11,.25)' },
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

const catFor = (name) => CAT_COLORS[SKILL_CAT[name?.trim()]] || { c: '#94a3b8', bg: 'rgba(148,163,184,.1)', b: 'rgba(148,163,184,.25)' };

// ─── Helpers ──────────────────────────────────────────────────────────────────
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
    <span key={i} style={{ color: i < r ? C.orange : 'rgba(255,255,255,.15)' }}>★</span>
  ));
}

function statusBadge(status) {
  if (status === 'accepted') return { bg: 'rgba(52,211,153,.12)',  color: C.green,  border: 'rgba(52,211,153,.3)'  };
  if (status === 'rejected') return { bg: 'rgba(248,113,113,.12)', color: C.red,    border: 'rgba(248,113,113,.3)' };
  return                            { bg: 'rgba(251,191,36,.12)',  color: C.orange, border: 'rgba(251,191,36,.3)'  };
}

// ─── Small shared components ──────────────────────────────────────────────────
function Badge({ label, color }) {
  return (
    <span style={{
      color, background: `${color}1a`, border: `1px solid ${color}38`,
      padding: '4px 12px', borderRadius: 999, fontSize: '.73rem', fontWeight: 700,
      letterSpacing: '.02em',
    }}>{label}</span>
  );
}

function Alert({ color, text }) {
  return (
    <div style={{
      color, background: `${color}12`, border: `1px solid ${color}30`,
      borderRadius: 12, padding: '11px 16px', marginBottom: 16,
      fontWeight: 600, fontSize: '.875rem', display: 'flex', alignItems: 'center', gap: 9,
    }}>
      <span>{color === C.green ? '✓' : '⚠'}</span>
      {text}
    </div>
  );
}

function Card({ children, style = {}, className = '' }) {
  return (
    <div className={`mp-card ${className}`} style={{
      background: 'linear-gradient(160deg,rgba(13,22,40,.98),rgba(9,15,28,.98))',
      border: `1px solid ${C.border}`,
      borderRadius: 22,
      boxShadow: '0 12px 40px rgba(0,0,0,.25)',
      ...style,
    }}>
      {children}
    </div>
  );
}

function EmptySlot({ icon, title, text }) {
  return (
    <div style={{
      textAlign: 'center', padding: '32px 20px',
      border: '1px dashed rgba(255,255,255,.08)', borderRadius: 16,
      background: 'rgba(255,255,255,.015)',
    }}>
      <div style={{
        width: 52, height: 52, borderRadius: '50%', margin: '0 auto 14px',
        background: 'rgba(59,130,246,.08)', border: '1px solid rgba(59,130,246,.15)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: '1.4rem',
      }}>{icon}</div>
      <p style={{ fontWeight: 700, color: '#94a3b8', margin: '0 0 5px', fontSize: '.9rem' }}>{title}</p>
      {text && <p style={{ color: C.muted, margin: 0, fontSize: '.8rem' }}>{text}</p>}
    </div>
  );
}

// ─── Avatar with image upload ─────────────────────────────────────────────────
function AvatarUpload({ profile, avatarPreview, uploading, onFileChange }) {
  const fileRef = useRef(null);
  const avail = profile?.availability_status || 'offline';
  const availColor = AVAIL_COLOR[avail] || C.muted;
  const hasImage = avatarPreview || profile?.avatar_url;

  return (
    <div
      style={{ position: 'relative', width: 120, height: 120, flexShrink: 0, cursor: 'pointer' }}
      onClick={() => fileRef.current?.click()}
      title="Change profile photo"
    >
      {/* Gradient ring */}
      <div style={{
        position: 'absolute', inset: -3, borderRadius: '50%',
        background: 'linear-gradient(135deg,#1d4ed8,#7c3aed)',
        boxShadow: '0 0 40px rgba(59,130,246,.4)',
      }} />

      {/* Avatar body */}
      <div style={{
        position: 'relative', width: 120, height: 120, borderRadius: '50%',
        background: '#0a1525',
        overflow: 'hidden',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        border: '3px solid #060c1a',
      }}>
        {/* Fallback initials */}
        <span style={{ fontSize: '2.8rem', fontWeight: 900, color: '#fff', userSelect: 'none' }}>
          {profile?.name?.[0]?.toUpperCase() || 'U'}
        </span>

        {/* Uploaded or preview image */}
        {hasImage && (
          <img
            src={avatarPreview || profile.avatar_url}
            alt={profile?.name}
            style={{
              position: 'absolute', inset: 0, width: '100%', height: '100%',
              objectFit: 'cover', zIndex: 1
            }}
            onError={(e) => { e.currentTarget.style.display = 'none'; }}
          />
        )}

        {/* Hover overlay */}
        <div className="avatar-overlay">
          {uploading ? (
            <div className="mp-spinner" />
          ) : (
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round">
              <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
              <circle cx="12" cy="13" r="4"/>
            </svg>
          )}
        </div>
      </div>

      {/* Status dot */}
      <span style={{
        position: 'absolute', right: 4, bottom: 7,
        width: 17, height: 17, borderRadius: '50%',
        background: availColor,
        border: '3px solid #060c1a',
        boxShadow: `0 0 12px ${availColor}66`,
        zIndex: 2,
      }} />

      <input
        ref={fileRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        style={{ display: 'none' }}
        onChange={onFileChange}
      />
    </div>
  );
}

// ─── Completion ring ──────────────────────────────────────────────────────────
function CompletionRing({ value }) {
  const size = 64, stroke = 6;
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const dash = circ * (value / 100);
  const color = value >= 80 ? C.green : value >= 50 ? C.blue : C.orange;
  return (
    <div style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(255,255,255,.06)" strokeWidth={stroke} />
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color}
          strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={`${dash} ${circ - dash}`}
          style={{ transition: 'stroke-dasharray 1s ease' }}
        />
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '.78rem', fontWeight: 900, color }}>
        {value}%
      </div>
    </div>
  );
}

// ─── Tab bar ──────────────────────────────────────────────────────────────────
const TAB_ICONS = {
  profile:  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>,
  skills:   <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>,
  received: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/><path d="M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/></svg>,
  sent:     <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>,
  reviews:  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>,
};

function Tabs({ tabs, active, onChange }) {
  return (
    <div style={{
      display: 'flex', gap: 3, flexWrap: 'wrap',
      background: 'rgba(6,10,22,.7)', border: `1px solid ${C.border}`,
      borderRadius: 16, padding: 5, marginBottom: 22,
      backdropFilter: 'blur(18px)',
    }}>
      {tabs.map(t => {
        const isActive = active === t.key;
        return (
          <button key={t.key} onClick={() => onChange(t.key)} style={{
            display: 'flex', alignItems: 'center', gap: 7,
            border: 'none', borderRadius: 11, padding: '9px 16px', whiteSpace: 'nowrap',
            fontWeight: isActive ? 700 : 500, fontSize: '.82rem', cursor: 'pointer',
            color:      isActive ? '#fff' : C.muted,
            background: isActive ? 'linear-gradient(135deg,rgba(29,78,216,.9),rgba(59,130,246,.8))' : 'transparent',
            boxShadow:  isActive ? '0 4px 16px rgba(37,99,235,.3)' : 'none',
            transition: 'all .2s',
            fontFamily: 'inherit',
          }}>
            {TAB_ICONS[t.key]}
            {t.label}
            {t.badge > 0 && (
              <span style={{
                background: isActive ? 'rgba(255,255,255,.25)' : 'rgba(59,130,246,.2)',
                color: isActive ? '#fff' : C.blue,
                borderRadius: 999, fontSize: '.65rem', fontWeight: 800,
                padding: '1px 7px', minWidth: 18, textAlign: 'center',
              }}>{t.badge}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
export default function MyProfile() {
  const { user, login, refreshUser  } = useAuth();
  const navigate = useNavigate();

  const [profile,       setProfile]       = useState(null);
  const [loading,       setLoading]       = useState(true);
  const [editMode,      setEditMode]      = useState(false);
  const [form,          setForm]          = useState({});
  const [saving,        setSaving]        = useState(false);
  const [saveSuccess,   setSaveSuccess]   = useState('');
  const [saveError,     setSaveError]     = useState('');
  const [mySkills,      setMySkills]      = useState([]);
  const [allSkills,     setAllSkills]     = useState([]);
  const [addSkillId,    setAddSkillId]    = useState('');
  const [addSkillType,  setAddSkillType]  = useState('offer');
  const [skillAdding,   setSkillAdding]   = useState(false);
  const [skillError,    setSkillError]    = useState('');
  const [sentReqs,      setSentReqs]      = useState([]);
  const [receivedReqs,  setReceivedReqs]  = useState([]);
  const [actionLoading, setActionLoading] = useState(null);
  const [tab,           setTab]           = useState('profile');
  const [reviews,       setReviews]       = useState([]);
  const [reviewsAvg,    setReviewsAvg]    = useState(null);

  // Image upload state
  const [avatarPreview,  setAvatarPreview]  = useState(null);
  const [uploading,      setUploading]      = useState(false);
  const [uploadSuccess,  setUploadSuccess]  = useState('');
  const [uploadError,    setUploadError]    = useState('');

  useEffect(() => {
    document.title = 'My Profile — SkillSwap';
    (async () => {
      try {
        const [profileRes, skillsRes, mySkillsRes, sentRes, receivedRes] = await Promise.all([
          api.get('/api/profile'),
          api.get('/api/skills'),
          api.get('/api/my-skills'),
          api.get('/api/exchange-requests/sent'),
          api.get('/api/exchange-requests/received'),
        ]);
        const u = profileRes.data.user;
        setProfile(u);
        setForm({
          name:                u.name || '',
          bio:                 u.bio || '',
          level:               u.level || '',
          location:            u.location || '',
          github_link:         u.github_link || '',
          linkedin_link:       u.linkedin_link || '',
          availability_status: u.availability_status || 'available',
        });
        setAllSkills(skillsRes.data || []);
        setMySkills(mySkillsRes.data || []);
        setSentReqs(sentRes.data || []);
        setReceivedReqs(receivedRes.data || []);
        try {
          const ratingsRes = await api.get(`/api/users/${u.id}/ratings`);
          setReviews(ratingsRes.data.ratings || []);
          setReviewsAvg(ratingsRes.data.average_rating ?? null);
        } catch {}
      } catch (err) {
        console.error('MyProfile fetch error:', err);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const offerSkills     = useMemo(() => mySkills.filter(s => s.type === 'offer'), [mySkills]);
  const wantSkills      = useMemo(() => mySkills.filter(s => s.type === 'want'),  [mySkills]);
  const pendingReceived = useMemo(() => receivedReqs.filter(r => r.status === 'pending'), [receivedReqs]);

  const completionItems = [
    { label: 'Photo added',    done: Boolean(profile?.avatar_url || avatarPreview) },
    { label: 'Bio added',      done: Boolean(profile?.bio) },
    { label: 'GitHub link',    done: Boolean(profile?.github_link) },
    { label: 'LinkedIn link',  done: Boolean(profile?.linkedin_link) },
    { label: 'Skills offered', done: offerSkills.length > 0 },
    { label: 'Skills wanted',  done: wantSkills.length > 0 },
  ];
  const completionPct = Math.round((completionItems.filter(i => i.done).length / completionItems.length) * 100);

  // ── Handlers ──
  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true); setSaveError(''); setSaveSuccess('');
    try {
      const res = await api.put('/api/profile', form);
      setProfile(res.data.user);
      login(localStorage.getItem('token'), res.data.user);
      setSaveSuccess('Profile updated successfully!');
      setEditMode(false);
    } catch (err) {
      const errors = err.response?.data?.errors;
      setSaveError(errors ? Object.values(errors)[0][0] : err.response?.data?.message || 'Failed to save.');
    } finally {
      setSaving(false);
    }
  };

  // ── Avatar upload ──
  // NOTE: This sends a multipart POST to /api/profile/avatar.
  // Your Laravel route should accept: $request->file('avatar')
  // and return: { user: { ...updatedUser } }
  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const maxMB = 5;
    if (file.size > maxMB * 1024 * 1024) {
      setUploadError(`Image must be under ${maxMB}MB.`);
      return;
    }
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setUploadError('Only JPG, PNG, or WebP images are supported.');
      return;
    }

    // Instant preview
    const previewUrl = URL.createObjectURL(file);
    setAvatarPreview(previewUrl);
    setUploadError('');
    setUploadSuccess('');
    setUploading(true);

    try {
      const fd = new FormData();
      fd.append('avatar', file);
      const res = await api.post('/api/profile/avatar', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const updatedUser = res.data.user;
      setProfile(updatedUser);
      await refreshUser();
      setUploadSuccess('Photo updated!');
      // Keep object URL until replaced
    } catch (err) {
      setUploadError(err.response?.data?.message || 'Upload failed. Please try again.');
      setAvatarPreview(null);
    } finally {
      setUploading(false);
    }
  };

  const handleAddSkill = async () => {
    if (!addSkillId) return;
    setSkillAdding(true); setSkillError('');
    try {
      await api.post('/api/user-skills', { skill_id: Number(addSkillId), type: addSkillType });
      const res = await api.get('/api/my-skills');
      setMySkills(res.data || []);
      setAddSkillId('');
    } catch (err) {
      setSkillError(err.response?.data?.message || 'Could not add skill.');
    } finally {
      setSkillAdding(false);
    }
  };

  const handleRemoveSkill = async (id, name) => {
    if (!window.confirm(`Remove "${name}" from your skills?`)) return;
    try {
      await api.delete(`/api/user-skills/${id}`);
      setMySkills(prev => prev.filter(s => s.id !== id));
    } catch (err) { console.error(err); }
  };

  const handleAccept = async (id) => {
    setActionLoading(id);
    try {
      await api.put(`/api/exchange-requests/${id}/accept`);
      setReceivedReqs(prev => prev.map(r => r.id === id ? { ...r, status: 'accepted' } : r));
    } finally { setActionLoading(null); }
  };

  const handleReject = async (id) => {
    setActionLoading(id);
    try {
      await api.put(`/api/exchange-requests/${id}/reject`);
      setReceivedReqs(prev => prev.map(r => r.id === id ? { ...r, status: 'rejected' } : r));
    } finally { setActionLoading(null); }
  };

  const avail = profile?.availability_status || 'offline';
  const availColor = AVAIL_COLOR[avail] || C.muted;

  const tabList = [
    { key: 'profile',  label: 'Profile',  badge: 0 },
    { key: 'skills',   label: 'Skills',   badge: offerSkills.length + wantSkills.length },
    { key: 'received', label: 'Received', badge: pendingReceived.length },
    { key: 'sent',     label: 'Sent',     badge: 0 },
    { key: 'reviews',  label: 'Reviews',  badge: reviews.length },
  ];

  // ── Loading ──
  if (loading) return (
    <div style={{ minHeight: '100vh', background: C.bg, display: 'flex', flexDirection: 'column' }}>
      <GlobalCSS />
      <Navbar />
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 16 }}>
        <div className="mp-spinner" />
        <p style={{ color: C.muted, margin: 0, fontSize: '.85rem' }}>Loading your profile…</p>
      </div>
    </div>
  );

  return (
    <div style={{
      minHeight: '100vh',
      background: `
        radial-gradient(ellipse at 8% 0%,  rgba(37,99,235,.18), transparent 32%),
        radial-gradient(ellipse at 88% 10%,rgba(124,58,237,.13), transparent 30%),
        radial-gradient(ellipse at 50% 100%,rgba(6,182,212,.05), transparent 40%),
        ${C.bg}`,
      color: C.text,
      fontFamily: '"DM Sans",-apple-system,BlinkMacSystemFont,sans-serif',
      position: 'relative',
    }}>
      <GlobalCSS />
      <Navbar />

      {/* Atmosphere */}
      <div className="mp-grid" />
      <div className="mp-orb" style={{ width: 400, height: 400, right: -100, top: 100 }} />
      <div className="mp-orb" style={{ width: 300, height: 300, left: -80, top: 480, animationDelay: '2s', opacity: .5 }} />

      <div className="container py-4 py-lg-5" style={{ maxWidth: 1180, position: 'relative', zIndex: 2 }}>

        {/* ── PAGE HEADER ── */}
        <div className="mp-fade-up" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16, marginBottom: 28 }}>
          <div>
            <span style={{
              color: C.blue, background: 'rgba(59,130,246,.1)', border: '1px solid rgba(59,130,246,.2)',
              padding: '4px 13px', borderRadius: 999, fontSize: '.72rem', fontWeight: 700,
              display: 'inline-block', marginBottom: 12,
            }}>
              SkillSwap · My Profile
            </span>
            <h1 style={{ fontSize: 'clamp(1.7rem,4vw,2.6rem)', fontWeight: 900, margin: '0 0 6px', letterSpacing: '-.5px', color: '#f1f5f9' }}>
              Your professional profile
            </h1>
            <p style={{ color: C.muted, maxWidth: 520, margin: 0, fontSize: '.92rem', lineHeight: 1.65 }}>
              Manage your identity, showcase your skills, and handle exchange requests.
            </p>
          </div>

          
        </div>

        {/* ══════════════ HERO CARD ══════════════ */}
        <Card className="mp-fade-up-1" style={{ padding: '28px 32px', marginBottom: 20, position: 'relative', overflow: 'hidden' }}>
          {/* Inner glow */}
          <div style={{ position: 'absolute', inset: 0, borderRadius: 22, pointerEvents: 'none', background: 'radial-gradient(ellipse at 6% 12%,rgba(29,78,216,.22),transparent 38%), radial-gradient(ellipse at 88% 30%,rgba(124,58,237,.16),transparent 32%)' }} />

          <div className="row align-items-center g-4" style={{ position: 'relative', zIndex: 1 }}>

            {/* Left — identity */}
            <div className="col-lg-7">
              <div style={{ display: 'flex', gap: 26, alignItems: 'flex-start', flexWrap: 'wrap' }}>

                {/* Avatar upload */}
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
                  <AvatarUpload
                    profile={profile}
                    avatarPreview={avatarPreview}
                    uploading={uploading}
                    onFileChange={handleAvatarChange}
                  />
                  <span style={{ fontSize: '.65rem', color: '#3d5068', fontWeight: 600, textAlign: 'center', lineHeight: 1.4 }}>
                    Click to<br/>change photo
                  </span>
                </div>

                {/* Info */}
                <div style={{ flex: 1, minWidth: 200 }}>

                  {uploadSuccess && <div style={{ color: C.green, fontSize: '.78rem', fontWeight: 700, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 5 }}><span>✓</span>{uploadSuccess}</div>}
                  {uploadError   && <div style={{ color: C.red,   fontSize: '.78rem', fontWeight: 700, marginBottom: 8 }}>⚠ {uploadError}</div>}

                  <h2 style={{
                    fontSize: 'clamp(1.5rem,3vw,2rem)', fontWeight: 900, margin: '0 0 4px',
                    letterSpacing: '-.5px',
                    background: 'linear-gradient(135deg,#f1f5f9,#94a3b8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                  }}>
                    {profile?.name || 'Your Name'}
                  </h2>

                  <p style={{ color: C.muted, margin: '0 0 12px', fontSize: '.88rem', display: 'flex', alignItems: 'center', gap: 7, flexWrap: 'wrap' }}>
                    {profile?.level && (
                      <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M12 8v4l3 3"/></svg>
                        {profile.level} Developer
                      </span>
                    )}
                    {profile?.location && (
                      <>
                        <span style={{ width: 3, height: 3, borderRadius: '50%', background: C.muted, display: 'inline-block' }} />
                        <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
                          {profile.location}
                        </span>
                      </>
                    )}
                  </p>

                  <p style={{ color: '#a8b8cc', lineHeight: 1.78, maxWidth: 520, margin: '0 0 16px', fontSize: '.9rem' }}>
                    {profile?.bio || 'Add a short bio to tell others what you teach, what you want to learn, and why they should exchange skills with you.'}
                  </p>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7, marginBottom: 14 }}>
                    <Badge label={avail.charAt(0).toUpperCase() + avail.slice(1)} color={availColor} />
                    {profile?.level && <Badge label={profile.level} color={C.purple} />}
                    <Badge label={`${offerSkills.length + wantSkills.length} Skills`} color={C.blue} />
                    {reviewsAvg && <Badge label={`${reviewsAvg} ★`} color={C.orange} />}
                  </div>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {profile?.github_link && (
                      <a href={profile.github_link} target="_blank" rel="noreferrer" className="mp-social-link">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.3 3.44 9.8 8.2 11.39.6.11.82-.26.82-.58v-2.03c-3.34.73-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.09-.74.08-.73.08-.73 1.2.08 1.84 1.24 1.84 1.24 1.07 1.83 2.81 1.3 3.5.99.11-.78.42-1.3.76-1.6-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.12-.3-.54-1.52.12-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 3-.4c1.02.005 2.04.14 3 .4 2.28-1.55 3.29-1.23 3.29-1.23.66 1.66.24 2.88.12 3.18.77.84 1.24 1.91 1.24 3.22 0 4.61-2.81 5.63-5.48 5.92.43.37.81 1.1.81 2.22v3.29c0 .32.21.7.82.58C20.56 21.8 24 17.3 24 12c0-6.63-5.37-12-12-12z"/></svg>
                        GitHub
                      </a>
                    )}
                    {profile?.linkedin_link && (
                      <a href={profile.linkedin_link} target="_blank" rel="noreferrer" className="mp-social-link">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
                        LinkedIn
                      </a>
                    )}
                    {!profile?.github_link && !profile?.linkedin_link && (
                      <button onClick={() => { setTab('profile'); setEditMode(true); }} style={{ background: 'none', border: '1px dashed rgba(255,255,255,.12)', borderRadius: 10, color: C.muted, fontSize: '.8rem', padding: '7px 14px', cursor: 'pointer', fontFamily: 'inherit' }}>
                        + Add social links
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Right — profile strength */}
            <div className="col-lg-5">
              <div style={{ background: 'rgba(5,8,20,.55)', border: `1px solid ${C.border}`, borderRadius: 20, padding: '22px 24px', backdropFilter: 'blur(18px)' }}>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
                  <div>
                    <h4 style={{ margin: 0, fontWeight: 700, color: '#f1f5f9', fontSize: '.95rem' }}>Profile strength</h4>
                    <p style={{ margin: '3px 0 0', fontSize: '.75rem', color: C.muted }}>
                      {completionPct < 50 ? 'Keep going!' : completionPct < 80 ? 'Almost there' : 'Looking great!'}
                    </p>
                  </div>
                  <CompletionRing value={completionPct} />
                </div>

                {/* Progress bar */}
                <div style={{ height: 6, borderRadius: 3, background: 'rgba(255,255,255,.06)', overflow: 'hidden', marginBottom: 16 }}>
                  <div style={{
                    width: `${completionPct}%`, height: '100%', borderRadius: 3,
                    background: completionPct >= 80
                      ? 'linear-gradient(90deg,#059669,#34d399)'
                      : 'linear-gradient(90deg,#1d4ed8,#a78bfa)',
                    transition: 'width 1.2s cubic-bezier(.4,0,.2,1)',
                  }} />
                </div>

                {/* Checklist */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {completionItems.map(item => (
                    <div key={item.label} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{
                        width: 20, height: 20, borderRadius: 6, flexShrink: 0,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        background: item.done ? 'rgba(52,211,153,.15)' : 'rgba(255,255,255,.04)',
                        border: `1px solid ${item.done ? 'rgba(52,211,153,.35)' : 'rgba(255,255,255,.08)'}`,
                      }}>
                        {item.done ? (
                          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke={C.green} strokeWidth="3" strokeLinecap="round"><polyline points="20 6 9 17 4 12"/></svg>
                        ) : (
                          <div style={{ width: 5, height: 5, borderRadius: '50%', background: 'rgba(255,255,255,.2)' }} />
                        )}
                      </div>
                      <span style={{ fontSize: '.82rem', color: item.done ? '#cbd5e1' : C.muted, fontWeight: item.done ? 600 : 400 }}>
                        {item.label}
                      </span>
                      {!item.done && (
                        <span style={{ fontSize: '.65rem', color: C.orange, background: 'rgba(251,191,36,.1)', padding: '1px 7px', borderRadius: 999, marginLeft: 'auto' }}>
                          missing
                        </span>
                      )}
                    </div>
                  ))}
                </div>

              </div>
            </div>
          </div>
        </Card>

        {/* ── STAT CARDS ── */}
        <div className="row g-3 mb-4 mp-fade-up-2">
          {[
            { n: offerSkills.length,                         label: 'Skills offered', color: C.blue,   sub: 'Ready to teach',   icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg> },
            { n: wantSkills.length,                          label: 'Skills wanted',  color: C.purple, sub: 'Learning goals',   icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg> },
            { n: receivedReqs.length + sentReqs.length,      label: 'Requests',       color: C.cyan,   sub: `${pendingReceived.length} pending`, icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg> },
            { n: reviewsAvg ?? '—',                          label: 'Avg rating',     color: C.orange, sub: reviewsAvg ? `${reviews.length} reviews` : 'No ratings yet', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg> },
          ].map(s => (
            <div className="col-6 col-lg-3" key={s.label}>
              <div className="mp-stat-card">
                <div style={{ width: 42, height: 42, borderRadius: 12, background: `${s.color}14`, border: `1px solid ${s.color}26`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: s.color, marginBottom: 14 }}>
                  {s.icon}
                </div>
                <div style={{ fontSize: '2rem', fontWeight: 900, color: '#f1f5f9', lineHeight: 1, marginBottom: 4 }}>{s.n}</div>
                <div style={{ color: '#94a3b8', fontSize: '.82rem', fontWeight: 600, marginBottom: 5 }}>{s.label}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 5, color: s.color, fontSize: '.71rem', fontWeight: 700 }}>
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>
                  {s.sub}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* ── TABS ── */}
        <div className="mp-fade-up-3">
          <Tabs tabs={tabList} active={tab} onChange={setTab} />
        </div>

        {/* ── TAB CONTENT ── */}
        <div className="mp-fade-up-3">
          {tab === 'profile'  && <ProfileTab  editMode={editMode} setEditMode={setEditMode} form={form} setForm={setForm} handleSave={handleSave} saving={saving} saveError={saveError} saveSuccess={saveSuccess} />}
          {tab === 'skills'   && <SkillsTab   allSkills={allSkills} offerSkills={offerSkills} wantSkills={wantSkills} addSkillId={addSkillId} setAddSkillId={setAddSkillId} addSkillType={addSkillType} setAddSkillType={setAddSkillType} skillAdding={skillAdding} skillError={skillError} handleAddSkill={handleAddSkill} handleRemoveSkill={handleRemoveSkill} />}
          {tab === 'received' && <RequestsTab title="Incoming Requests" requests={receivedReqs} type="received" actionLoading={actionLoading} handleAccept={handleAccept} handleReject={handleReject} />}
          {tab === 'sent'     && <RequestsTab title="Sent Requests" requests={sentReqs} type="sent" actionLoading={actionLoading} />}
          {tab === 'reviews'  && <ReviewsTab  reviews={reviews} avg={reviewsAvg} />}
        </div>

      </div>
    </div>
  );
}

// ─── Profile tab ─────────────────────────────────────────────────────────────
function ProfileTab({ editMode, setEditMode, form, setForm, handleSave, saving, saveError, saveSuccess }) {
  const inputCls = 'mp-input';
  return (
    <Card style={{ padding: '26px 28px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 22 }}>
        <div>
          <h4 style={{ fontWeight: 800, margin: '0 0 4px', color: '#f1f5f9' }}>Profile information</h4>
          <p style={{ color: C.muted, margin: 0, fontSize: '.875rem' }}>Update your personal details and social links.</p>
        </div>
        {!editMode && (
          <button onClick={() => setEditMode(true)} className="mp-btn mp-btn-ghost">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
            Edit
          </button>
        )}
      </div>

      {saveSuccess && !editMode && <Alert color={C.green} text={saveSuccess} />}

      {!editMode ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(240px,1fr))', gap: 16 }}>
          {[
            { label: 'Full name',     value: form.name },
            { label: 'Level',         value: form.level },
            { label: 'Location',      value: form.location },
            { label: 'Availability',  value: form.availability_status },
            { label: 'GitHub',        value: form.github_link,   link: true },
            { label: 'LinkedIn',      value: form.linkedin_link, link: true },
          ].map(f => (
            <div key={f.label} style={{ background: 'rgba(255,255,255,.025)', border: `1px solid ${C.border}`, borderRadius: 12, padding: '14px 16px' }}>
              <div style={{ fontSize: '.68rem', color: C.muted, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 6 }}>{f.label}</div>
              {f.link && f.value ? (
                <a href={f.value} target="_blank" rel="noreferrer" style={{ color: C.blue, fontSize: '.875rem', fontWeight: 600, wordBreak: 'break-all' }}>{f.value}</a>
              ) : (
                <div style={{ color: f.value ? '#cbd5e1' : C.muted, fontSize: '.875rem', fontWeight: f.value ? 600 : 400, fontStyle: f.value ? 'normal' : 'italic' }}>
                  {f.value || 'Not set'}
                </div>
              )}
            </div>
          ))}
          <div style={{ background: 'rgba(255,255,255,.025)', border: `1px solid ${C.border}`, borderRadius: 12, padding: '14px 16px', gridColumn: '1 / -1' }}>
            <div style={{ fontSize: '.68rem', color: C.muted, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 6 }}>Bio</div>
            <div style={{ color: form.bio ? '#cbd5e1' : C.muted, fontSize: '.875rem', lineHeight: 1.7, fontStyle: form.bio ? 'normal' : 'italic' }}>
              {form.bio || 'No bio added yet.'}
            </div>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSave}>
          {saveError && <Alert color={C.red} text={saveError} />}
          <div className="row g-3">
            <div className="col-md-6">
              <label className="mp-label">Full name</label>
              <input className={`form-control ${inputCls}`} value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div className="col-md-6">
              <label className="mp-label">Level</label>
              <select className={`form-select ${inputCls}`} value={form.level} onChange={e => setForm({ ...form, level: e.target.value })}>
                <option value="">Select level</option>
                {LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
              </select>
            </div>
            <div className="col-md-6">
              <label className="mp-label">Location</label>
              <input className={`form-control ${inputCls}`} value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} placeholder="e.g. Casablanca, Morocco" />
            </div>
            <div className="col-md-6">
              <label className="mp-label">Availability</label>
              <select className={`form-select ${inputCls}`} value={form.availability_status} onChange={e => setForm({ ...form, availability_status: e.target.value })}>
                {AVAILABILITY.map(a => <option key={a} value={a}>{a.charAt(0).toUpperCase() + a.slice(1)}</option>)}
              </select>
            </div>
            <div className="col-12">
              <label className="mp-label">Bio</label>
              <textarea className={`form-control ${inputCls}`} rows={4} value={form.bio} onChange={e => setForm({ ...form, bio: e.target.value })} placeholder="Tell others what you teach and what you want to learn…" style={{ resize: 'none' }} />
            </div>
            <div className="col-md-6">
              <label className="mp-label">GitHub URL</label>
              <input className={`form-control ${inputCls}`} type="url" value={form.github_link} onChange={e => setForm({ ...form, github_link: e.target.value })} placeholder="https://github.com/you" />
            </div>
            <div className="col-md-6">
              <label className="mp-label">LinkedIn URL</label>
              <input className={`form-control ${inputCls}`} type="url" value={form.linkedin_link} onChange={e => setForm({ ...form, linkedin_link: e.target.value })} placeholder="https://linkedin.com/in/you" />
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10, marginTop: 22 }}>
            <button type="submit" disabled={saving} className="mp-btn mp-btn-primary">
              {saving && <div className="mp-spinner" style={{ width: 15, height: 15, borderWidth: 2 }} />}
              {saving ? 'Saving…' : 'Save changes'}
            </button>
            <button type="button" onClick={() => setEditMode(false)} className="mp-btn mp-btn-ghost">Cancel</button>
          </div>
        </form>
      )}
    </Card>
  );
}

// ─── Skills tab ───────────────────────────────────────────────────────────────
function SkillsTab({ allSkills, offerSkills, wantSkills, addSkillId, setAddSkillId, addSkillType, setAddSkillType, skillAdding, skillError, handleAddSkill, handleRemoveSkill }) {
  return (
    <Card style={{ padding: '26px 28px' }}>
      <div style={{ marginBottom: 22 }}>
        <h4 style={{ fontWeight: 800, margin: '0 0 4px', color: '#f1f5f9' }}>My Skills</h4>
        <p style={{ color: C.muted, margin: 0, fontSize: '.875rem' }}>Skills you teach and skills you want to learn.</p>
      </div>

      {/* Add skill panel */}
      <div style={{ background: 'rgba(59,130,246,.06)', border: '1px solid rgba(59,130,246,.18)', borderRadius: 16, padding: '18px 20px', marginBottom: 26 }}>
        <div style={{ fontSize: '.7rem', color: C.blue, fontWeight: 800, letterSpacing: '.08em', textTransform: 'uppercase', marginBottom: 14, display: 'flex', alignItems: 'center', gap: 7 }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Add a skill
        </div>
        {skillError && <Alert color={C.red} text={skillError} />}
        <div className="row g-2 align-items-end">
          <div className="col-md-5">
            <label className="mp-label">Skill</label>
            <select className="form-select mp-input" value={addSkillId} onChange={e => setAddSkillId(e.target.value)}>
              <option value="">Select a skill…</option>
              {allSkills.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
          <div className="col-md-4">
            <label className="mp-label">Type</label>
            <select className="form-select mp-input" value={addSkillType} onChange={e => setAddSkillType(e.target.value)}>
              <option value="offer">I can teach this</option>
              <option value="want">I want to learn this</option>
            </select>
          </div>
          <div className="col-md-3">
            <button onClick={handleAddSkill} disabled={skillAdding || !addSkillId} className="mp-btn mp-btn-primary w-100" style={{ minHeight: 44 }}>
              {skillAdding ? <div className="mp-spinner" style={{ width: 15, height: 15, borderWidth: 2 }} /> : (
                <>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                  Add skill
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      <div className="row g-4">
        <SkillColumn title="Skills I Teach" skills={offerSkills} accentColor={C.green} emptyIcon="📚" emptyMsg="No teaching skills yet" handleRemoveSkill={handleRemoveSkill} />
        <SkillColumn title="Skills I Want"  skills={wantSkills}  accentColor={C.purple} emptyIcon="🎯" emptyMsg="No learning goals yet" handleRemoveSkill={handleRemoveSkill} />
      </div>
    </Card>
  );
}

function SkillColumn({ title, skills, accentColor, emptyIcon, emptyMsg, handleRemoveSkill }) {
  return (
    <div className="col-lg-6">
      <div style={{ background: 'rgba(255,255,255,.025)', border: `1px solid ${C.border}`, borderRadius: 18, padding: '18px 20px', height: '100%' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: accentColor, boxShadow: `0 0 6px ${accentColor}` }} />
            <h5 style={{ fontWeight: 800, margin: 0, fontSize: '.9rem', color: '#f1f5f9' }}>{title}</h5>
          </div>
          <span style={{ background: `${accentColor}18`, border: `1px solid ${accentColor}30`, color: accentColor, borderRadius: 999, padding: '2px 10px', fontSize: '.72rem', fontWeight: 800 }}>
            {skills.length}
          </span>
        </div>
        {skills.length === 0 ? (
          <EmptySlot icon={emptyIcon} title={emptyMsg} text="Add skills using the panel above." />
        ) : (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {skills.map(s => {
              const name = s.skill?.name;
              const { c, bg, b } = catFor(name);
              return (
                <span key={s.id} style={{
                  color: c, background: bg, border: `1px solid ${b}`,
                  borderRadius: 10, padding: '7px 12px', fontWeight: 700, fontSize: '.82rem',
                  display: 'inline-flex', alignItems: 'center', gap: 7,
                  transition: 'opacity .15s',
                }}>
                  {name}
                  <button
                    onClick={() => handleRemoveSkill(s.id, name)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: `${c}aa`, padding: '0 2px', display: 'flex', lineHeight: 1, fontSize: '1rem', fontWeight: 900 }}
                    title={`Remove ${name}`}
                  >×</button>
                </span>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Requests tab ─────────────────────────────────────────────────────────────
function RequestsTab({ title, requests, type, actionLoading, handleAccept, handleReject }) {
  const pending = requests.filter(r => r.status === 'pending');
  const others  = requests.filter(r => r.status !== 'pending');

  return (
    <Card style={{ padding: '26px 28px' }}>
      <div style={{ marginBottom: 22 }}>
        <h4 style={{ fontWeight: 800, margin: '0 0 4px', color: '#f1f5f9' }}>{title}</h4>
        <p style={{ color: C.muted, margin: 0, fontSize: '.875rem' }}>
          {type === 'received' ? 'People who want to exchange skills with you.' : 'Track the status of your outgoing requests.'}
        </p>
      </div>

      {requests.length === 0 ? (
        <EmptySlot icon={type === 'received' ? '📥' : '📤'} title="No requests yet" text={type === 'received' ? 'When someone sends you a request, it appears here.' : "You haven't sent any requests yet."} />
      ) : (
        <>
          {pending.length > 0 && (
            <div style={{ marginBottom: 24 }}>
              <div style={{ fontSize: '.7rem', color: C.orange, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '.07em', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ width: 6, height: 6, borderRadius: '50%', background: C.orange, boxShadow: `0 0 6px ${C.orange}` }} />
                Pending · {pending.length}
              </div>
              <div className="row g-3">
                {pending.map(req => <RequestCard key={req.id} req={req} type={type} actionLoading={actionLoading} handleAccept={handleAccept} handleReject={handleReject} />)}
              </div>
            </div>
          )}
          {others.length > 0 && (
            <div>
              {pending.length > 0 && <div style={{ fontSize: '.7rem', color: C.muted, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '.07em', marginBottom: 12 }}>Others</div>}
              <div className="row g-3">
                {others.map(req => <RequestCard key={req.id} req={req} type={type} actionLoading={actionLoading} handleAccept={handleAccept} handleReject={handleReject} />)}
              </div>
            </div>
          )}
        </>
      )}
    </Card>
  );
}

function RequestCard({ req, type, actionLoading, handleAccept, handleReject }) {
  const person = type === 'received' ? req.sender : req.receiver;
  const sc = statusBadge(req.status);
  const gradients = ['linear-gradient(135deg,#1d4ed8,#06b6d4)', 'linear-gradient(135deg,#7c3aed,#ec4899)', 'linear-gradient(135deg,#059669,#10b981)', 'linear-gradient(135deg,#ea580c,#ef4444)'];
  const grad = gradients[Math.abs(Number(person?.id || 0)) % gradients.length];

  return (
    <div className="col-lg-6">
      <div style={{ background: 'rgba(255,255,255,.03)', border: `1px solid ${C.border}`, borderRadius: 18, padding: '18px 20px', height: '100%', display: 'flex', flexDirection: 'column', gap: 14 }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 13 }}>
          <div style={{ width: 48, height: 48, borderRadius: '50%', background: grad, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '1rem', color: '#fff', flexShrink: 0 }}>
            {person?.name?.[0]?.toUpperCase() || 'U'}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontWeight: 700, color: '#f1f5f9', fontSize: '.92rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{person?.name || 'Unknown user'}</div>
            <div style={{ color: C.muted, fontSize: '.78rem', marginTop: 2 }}>
              {person?.level || 'Member'}{person?.location ? ` · ${person.location}` : ''}
            </div>
          </div>
          <span style={{ background: sc.bg, color: sc.color, border: `1px solid ${sc.border}`, borderRadius: 999, padding: '3px 10px', fontWeight: 700, fontSize: '.7rem', flexShrink: 0, display: 'flex', alignItems: 'center', gap: 4 }}>
            <span style={{ width: 5, height: 5, borderRadius: '50%', background: sc.color }} />
            {req.status.charAt(0).toUpperCase() + req.status.slice(1)}
          </span>
        </div>

        {/* Timestamp */}
        <div style={{ fontSize: '.72rem', color: '#3d5068', display: 'flex', alignItems: 'center', gap: 5 }}>
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>
          {type === 'received' ? 'Sent you a request' : 'You sent a request'} · {timeAgo(req.created_at)}
        </div>

        <div style={{ flex: 1 }} />

        {/* Actions */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', borderTop: `1px solid ${C.border}`, paddingTop: 14 }}>
          <Link to={`/profile/${person?.id}`} className="mp-btn mp-btn-ghost" style={{ fontSize: '.8rem', textDecoration: 'none' }}>
            View profile
          </Link>
          {type === 'received' && req.status === 'pending' && (
            <>
              <button onClick={() => handleAccept(req.id)} disabled={actionLoading === req.id} style={{
                background: 'rgba(52,211,153,.12)', color: C.green, border: '1px solid rgba(52,211,153,.25)',
                borderRadius: 10, fontWeight: 700, padding: '7px 14px', fontSize: '.82rem', cursor: 'pointer', fontFamily: 'inherit',
              }}>
                {actionLoading === req.id ? <div className="mp-spinner" style={{ width: 13, height: 13, borderWidth: 2 }} /> : 'Accept'}
              </button>
              <button onClick={() => handleReject(req.id)} disabled={actionLoading === req.id} style={{
                background: 'rgba(248,113,113,.1)', color: C.red, border: '1px solid rgba(248,113,113,.22)',
                borderRadius: 10, fontWeight: 700, padding: '7px 14px', fontSize: '.82rem', cursor: 'pointer', fontFamily: 'inherit',
              }}>
                Decline
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Reviews tab ──────────────────────────────────────────────────────────────
function ReviewsTab({ reviews, avg }) {
  return (
    <Card style={{ padding: '26px 28px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16, marginBottom: 24, flexWrap: 'wrap' }}>
        <div>
          <h4 style={{ fontWeight: 800, margin: '0 0 4px', color: '#f1f5f9' }}>Reviews</h4>
          <p style={{ color: C.muted, margin: 0, fontSize: '.875rem' }}>What other members say about their exchanges with you.</p>
        </div>
        {avg && (
          <div style={{ background: 'rgba(251,191,36,.08)', border: '1px solid rgba(251,191,36,.2)', borderRadius: 16, padding: '14px 22px', display: 'flex', alignItems: 'center', gap: 18 }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '2.6rem', fontWeight: 900, color: C.orange, lineHeight: 1 }}>{avg}</div>
              <div style={{ fontSize: '.7rem', color: C.muted, marginTop: 4 }}>out of 5</div>
            </div>
            <div>
              <div style={{ display: 'flex', gap: 2, marginBottom: 5 }}>{renderStars(avg)}</div>
              <div style={{ fontSize: '.78rem', color: C.muted }}>{reviews.length} review{reviews.length !== 1 ? 's' : ''}</div>
            </div>
          </div>
        )}
      </div>

      {reviews.length > 0 && (
        <div style={{ background: 'rgba(255,255,255,.025)', border: `1px solid ${C.border}`, borderRadius: 14, padding: '16px 20px', marginBottom: 24 }}>
          {[5,4,3,2,1].map(star => {
            const count = reviews.filter(r => Number(r.score) === star).length;
            const pct = reviews.length ? Math.round((count / reviews.length) * 100) : 0;
            return (
              <div key={star} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: star === 1 ? 0 : 8 }}>
                <span style={{ fontSize: '.72rem', color: C.muted, width: 12 }}>{star}</span>
                <span style={{ color: C.orange, fontSize: '.7rem' }}>★</span>
                <div style={{ flex: 1, height: 6, borderRadius: 3, background: 'rgba(255,255,255,.05)', overflow: 'hidden' }}>
                  <div style={{ width: `${pct}%`, height: '100%', borderRadius: 3, background: star >= 4 ? `linear-gradient(90deg,#d97706,${C.orange})` : star === 3 ? C.muted : C.red, transition: 'width .8s ease' }} />
                </div>
                <span style={{ fontSize: '.7rem', color: C.muted, width: 22 }}>{count}</span>
              </div>
            );
          })}
        </div>
      )}

      {reviews.length === 0 ? (
        <EmptySlot icon="⭐" title="No reviews yet" text="Complete skill exchanges and members can leave you ratings and comments." />
      ) : (
        <div className="row g-3">
          {reviews.map(review => (
            <div className="col-lg-4 col-md-6" key={review.id}>
              <div style={{ background: 'rgba(255,255,255,.03)', border: `1px solid ${C.border}`, borderRadius: 18, padding: 20, height: '100%', display: 'flex', flexDirection: 'column', gap: 12, transition: 'all .2s' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ width: 42, height: 42, borderRadius: '50%', flexShrink: 0, background: 'linear-gradient(135deg,#1d4ed8,#7c3aed)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '.9rem', color: '#fff' }}>
                    {review.rater?.name?.[0]?.toUpperCase() || 'U'}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 700, color: '#f1f5f9', fontSize: '.875rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{review.rater?.name || 'Anonymous'}</div>
                    <div style={{ fontSize: '.7rem', color: C.muted, marginTop: 1 }}>{timeAgo(review.created_at)}</div>
                  </div>
                  <span style={{ background: 'rgba(251,191,36,.1)', border: '1px solid rgba(251,191,36,.22)', color: C.orange, fontSize: '.7rem', fontWeight: 800, padding: '2px 8px', borderRadius: 999 }}>{review.score}/5</span>
                </div>
                <div style={{ display: 'flex', gap: 2 }}>{renderStars(review.score)}</div>
                {review.comment ? (
                  <p style={{ color: '#94a3b8', margin: 0, fontSize: '.83rem', lineHeight: 1.7, flex: 1, borderLeft: `2px solid rgba(251,191,36,.25)`, paddingLeft: 12 }}>
                    "{review.comment}"
                  </p>
                ) : (
                  <p style={{ color: C.muted, margin: 0, fontSize: '.78rem', fontStyle: 'italic', flex: 1 }}>No comment left.</p>
                )}
                <div style={{ height: 2, borderRadius: 1, background: `linear-gradient(90deg,${C.orange}66,transparent)` }} />
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}

// ─── Global CSS ───────────────────────────────────────────────────────────────
function GlobalCSS() {
  return (
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800;900&display=swap');
      *, *::before, *::after { box-sizing: border-box; }

      @keyframes spin    { to { transform: rotate(360deg); } }
      @keyframes float   { 0%,100%{transform:translateY(0) scale(1);opacity:.6} 50%{transform:translateY(-16px) scale(1.05);opacity:.85} }
      @keyframes fadeUp  { from{opacity:0;transform:translateY(14px)} to{opacity:1;transform:translateY(0)} }

      .mp-fade-up   { animation: fadeUp .4s ease both; }
      .mp-fade-up-1 { animation: fadeUp .4s .07s ease both; }
      .mp-fade-up-2 { animation: fadeUp .4s .14s ease both; }
      .mp-fade-up-3 { animation: fadeUp .4s .21s ease both; }

      /* Grid background */
      .mp-grid {
        position: fixed; inset: 0; z-index: 0; pointer-events: none;
        background-image:
          linear-gradient(rgba(255,255,255,.018) 1px, transparent 1px),
          linear-gradient(90deg, rgba(255,255,255,.018) 1px, transparent 1px);
        background-size: 48px 48px;
        mask-image: radial-gradient(ellipse at 50% 0%, black 5%, transparent 70%);
      }

      /* Floating orbs */
      .mp-orb {
        position: absolute; border-radius: 50%; pointer-events: none;
        background: radial-gradient(circle, rgba(59,130,246,.18), transparent 65%);
        filter: blur(12px); animation: float 10s ease-in-out infinite;
      }

      /* Card */
      .mp-card { transition: border-color .22s, box-shadow .22s; }
      .mp-card:hover { border-color: rgba(59,130,246,.16) !important; box-shadow: 0 20px 56px rgba(0,0,0,.32) !important; }

      /* Stat cards */
      .mp-stat-card {
        background: linear-gradient(160deg,rgba(13,22,40,.98),rgba(9,15,28,.98));
        border: 1px solid rgba(255,255,255,.07);
        border-radius: 18px; padding: 20px;
        transition: all .22s ease;
      }
      .mp-stat-card:hover { border-color: rgba(59,130,246,.2); transform: translateY(-3px); box-shadow: 0 20px 50px rgba(0,0,0,.35); }

      /* Buttons */
      .mp-btn {
        display: inline-flex; align-items: center; justify-content: center; gap: 7px;
        padding: 10px 20px; border-radius: 11px; font-weight: 700; font-size: .875rem;
        cursor: pointer; border: none; font-family: inherit;
        transition: all .18s ease;
      }
      .mp-btn:disabled { opacity: .6; cursor: not-allowed; }
      .mp-btn:not(:disabled):hover { transform: translateY(-2px); }
      .mp-btn-primary {
        background: linear-gradient(135deg,#1d4ed8,#3b82f6);
        color: #fff; box-shadow: 0 4px 18px rgba(29,78,216,.3);
        border: 1px solid rgba(255,255,255,.08);
      }
      .mp-btn-primary:not(:disabled):hover { box-shadow: 0 8px 24px rgba(29,78,216,.42); }
      .mp-btn-ghost {
        background: rgba(255,255,255,.05); color: #94a3b8;
        border: 1px solid rgba(255,255,255,.08);
      }
      .mp-btn-ghost:hover { background: rgba(255,255,255,.09); color: #e2e8f0; }

      /* Social links */
      .mp-social-link {
        display: inline-flex; align-items: center; gap: 7px;
        padding: 8px 15px; border-radius: 10px;
        background: rgba(255,255,255,.05); border: 1px solid rgba(255,255,255,.08);
        color: #c1cfe0; text-decoration: none; font-size: .82rem; font-weight: 600;
        transition: all .18s;
      }
      .mp-social-link:hover { background: rgba(59,130,246,.12); border-color: rgba(59,130,246,.3); color: #fff; }

      /* Inputs */
      .mp-label { display: block; color: #64748b; font-size: .75rem; font-weight: 700; margin-bottom: 6px; text-transform: uppercase; letter-spacing: .05em; }
      .mp-input {
        background-color: rgba(5,8,20,.8) !important;
        border: 1px solid rgba(255,255,255,.08) !important;
        color: #e2e8f0 !important;
        border-radius: 11px !important;
        min-height: 44px;
        font-family: inherit;
        transition: border-color .18s, box-shadow .18s !important;
      }
      .mp-input::placeholder { color: #3d5068 !important; }
      .mp-input:focus {
        background-color: rgba(5,8,20,.95) !important;
        border-color: rgba(59,130,246,.5) !important;
        box-shadow: 0 0 0 3px rgba(59,130,246,.1) !important;
        outline: none !important;
        color: #f1f5f9 !important;
      }
      .mp-input option { background: #0d1628; color: #e2e8f0; }

      /* Avatar hover overlay */
      .avatar-overlay {
        position: absolute; inset: 0; border-radius: 50%;
        background: rgba(0,0,0,.48);
        display: flex; align-items: center; justify-content: center;
        opacity: 0; transition: opacity .2s;
      }
      div:hover > div > .avatar-overlay { opacity: 1; }

      /* Spinner */
      .mp-spinner {
        width: 28px; height: 28px; border-radius: 50%;
        border: 3px solid rgba(59,130,246,.2);
        border-top-color: #3b82f6;
        animation: spin .8s linear infinite;
        flex-shrink: 0;
      }

      /* Scrollbar */
      ::-webkit-scrollbar { width: 4px; }
      ::-webkit-scrollbar-track { background: transparent; }
      ::-webkit-scrollbar-thumb { background: #1a2844; border-radius: 2px; }
    `}</style>
  );
}