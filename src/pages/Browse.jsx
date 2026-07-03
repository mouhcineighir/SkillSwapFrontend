import { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import api from '../api/axios';
import {
  Code2,
  Palette,
  Database,
  Languages
} from "lucide-react";

// ─── Design tokens ─────────────────────────────────────────────────────────────
const C = {
  bg:      '#060c1a',
  card:    '#0b1220',
  card2:   '#0d1526',
  sidebar: '#080f1e',
  border:  'rgba(255,255,255,.07)',
  text:    '#e2e8f0',
  muted:   '#64748b',
  blue:    '#3b82f6',
  blue2:   '#2563eb',
};

// ─── Categories ────────────────────────────────────────────────────────────────
const CATEGORIES = [
  {
    key: 'Programming',
    label: 'Programming',
    icon: <Code2 size={22} />,
    color: '#60a5fa',
    bg: 'rgba(59,130,246,.08)',
    border: 'rgba(59,130,246,.18)',
    skills: [
      'React','Laravel','JavaScript','PHP','Python',
      'HTML','CSS','Node.js','Vue.js',
      'TypeScript','Bootstrap','Tailwind','Git / GitHub'
    ],
  },

  {
    key: 'Design',
    label: 'Design',
    icon: <Palette size={22} />,
    color: '#a78bfa',
    bg: 'rgba(139,92,246,.08)',
    border: 'rgba(139,92,246,.18)',
    skills: [
      'UI/UX Design','Figma','Canva',
      'Adobe XD','Photoshop'
    ],
  },

  {
    key: 'Data',
    label: 'Data',
    icon: <Database size={22} />,
    color: '#34d399',
    bg: 'rgba(52,211,153,.08)',
    border: 'rgba(52,211,153,.18)',
    skills: [
      'MySQL','MongoDB','SQL',
      'Excel','Power BI','Pandas'
    ],
  },

  {
    key: 'Languages',
    label: 'Languages',
    icon: <Languages size={22} />,
    color: '#fbbf24',
    bg: 'rgba(245,158,11,.08)',
    border: 'rgba(245,158,11,.18)',
    skills: [
      'English','French','Arabic',
      'Spanish','German'
    ],
  },
];

const SKILLS_BY_CAT = {
  Programming: ['HTML','CSS','JavaScript','React','Laravel','PHP','Bootstrap','Tailwind','Python','Git / GitHub','Node.js','Vue.js','TypeScript'],
  Design:      ['UI/UX Design','Figma','Canva','Adobe XD','Photoshop'],
  Data:        ['MySQL','MongoDB','SQL','Excel','Power BI','Pandas'],
  Languages:   ['English','French','Arabic','Spanish','German'],
};

const ALL_SKILLS = Object.values(SKILLS_BY_CAT).flat();

const CAT_COLORS = {
  Programming: { c: '#60a5fa', bg: 'rgba(59,130,246,.12)', b: 'rgba(59,130,246,.3)' },
  Design:      { c: '#a78bfa', bg: 'rgba(139,92,246,.12)', b: 'rgba(139,92,246,.3)' },
  Data:        { c: '#34d399', bg: 'rgba(52,211,153,.12)', b: 'rgba(52,211,153,.3)' },
  Languages:   { c: '#fbbf24', bg: 'rgba(245,158,11,.12)', b: 'rgba(245,158,11,.3)' },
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

const AVAIL_CONFIG = {
  available: { color: '#34d399', dot: '#34d399', label: 'Available now',  bg: 'rgba(52,211,153,.1)'  },
  busy:      { color: '#fbbf24', dot: '#fbbf24', label: 'Weekends',       bg: 'rgba(245,158,11,.1)'  },
  offline:   { color: '#64748b', dot: '#475569', label: 'Evenings',       bg: 'rgba(71,85,105,.1)'   },
};

const LEVELS = ['Beginner', 'Intermediate', 'Advanced'];

const ACOL = [
  { bg: '#1e3a5f', color: '#60a5fa' },
  { bg: '#2d1f5e', color: '#a78bfa' },
  { bg: '#0f3d2e', color: '#34d399' },
  { bg: '#3d2c05', color: '#fbbf24' },
  { bg: '#3d1515', color: '#f87171' },
];

const PER_PAGE = 9;

function skillPill(name) {
  const cat = SKILL_CAT[name];
  const p = (cat && CAT_COLORS[cat]) || { c: '#94a3b8', bg: 'rgba(148,163,184,.1)', b: 'rgba(148,163,184,.25)' };
  return {
    color: p.c,
    backgroundColor: p.bg,
    border: `1px solid ${p.b}`,
    padding: '4px 11px',
    borderRadius: 20,
    fontSize: '.73rem',
    fontWeight: 500,
    whiteSpace: 'nowrap',
  };
}

const css = `
  @keyframes shimmer { 0%{background-position:200% 0} 100%{background-position:-200% 0} }
  @keyframes fadeUp  { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }

  .brow-card {
    animation: fadeUp .28s ease both;
    transition: transform .22s ease, box-shadow .22s ease, border-color .22s ease;
  }
  .brow-card:hover {
    transform: translateY(-4px);
    box-shadow: 0 20px 52px rgba(0,0,0,.55) !important;
    border-color: rgba(59,130,246,.25) !important;
  }

  .sidebar-item {
    transition: background .14s, color .14s;
    cursor: pointer;
    border-radius: 9px;
  }
  .sidebar-item:hover { background: rgba(255,255,255,.05) !important; }

  .fi { transition: border-color .15s; }
  .fi::placeholder { color: #2d3f5e !important; }
  .fi:focus { outline: none; border-color: rgba(59,130,246,.4) !important; box-shadow: 0 0 0 3px rgba(59,130,246,.08) !important; }

  .vp-btn {
    transition: background .15s, border-color .15s, color .15s !important;
  }
  .vp-btn:hover {
    background: linear-gradient(135deg, #1d4ed8, #2563eb) !important;
    border-color: transparent !important;
    color: #fff !important;
    box-shadow: 0 4px 16px rgba(59,130,246,.35) !important;
  }

  .apply-btn { transition: opacity .15s, box-shadow .15s; }
  .apply-btn:hover { opacity: .9; box-shadow: 0 8px 22px rgba(59,130,246,.45) !important; }

  ::-webkit-scrollbar { width: 4px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: #1e2d4a; border-radius: 2px; }
`;

// ─── Score Badge (rectangular like image 2) ────────────────────────────────────
function ScoreBadge({ score }) {
  const color = score >= 80 ? '#34d399' : score >= 55 ? '#60a5fa' : '#64748b';
  const bg    = score >= 80 ? 'rgba(52,211,153,.12)' : score >= 55 ? 'rgba(59,130,246,.12)' : 'rgba(71,85,105,.12)';
  const bord  = score >= 80 ? 'rgba(52,211,153,.3)'  : score >= 55 ? 'rgba(59,130,246,.3)'  : 'rgba(71,85,105,.25)';
  return (
    <div style={{
      background: bg, border: `1px solid ${bord}`, borderRadius: 10,
      padding: '6px 10px', textAlign: 'center', flexShrink: 0,
    }}>
      <div style={{ fontSize: '1.05rem', fontWeight: 800, color, lineHeight: 1 }}>{score}%</div>
      <div style={{ fontSize: '.55rem', color: C.muted, textTransform: 'uppercase', letterSpacing: '.06em', marginTop: 2, fontWeight: 700 }}>MATCH</div>
    </div>
  );
}

// ─── Skeleton ──────────────────────────────────────────────────────────────────
function SkeletonCard() {
  const s = { background: 'linear-gradient(90deg,#0d1526 25%,#162035 50%,#0d1526 75%)', backgroundSize: '200% 100%', animation: 'shimmer 1.6s infinite', borderRadius: 6 };
  return (
    <div style={{ background: C.card2, border: `1px solid ${C.border}`, borderRadius: 16, padding: 20 }}>
      <div style={{ display: 'flex', gap: 12, marginBottom: 14, alignItems: 'flex-start' }}>
        <div style={{ ...s, width: 46, height: 46, borderRadius: '50%', flexShrink: 0 }} />
        <div style={{ flex: 1 }}>
          <div style={{ ...s, height: 13, width: '55%', marginBottom: 8, borderRadius: 4 }} />
          <div style={{ ...s, height: 10, width: '35%', borderRadius: 4 }} />
        </div>
        <div style={{ ...s, width: 52, height: 46, borderRadius: 10 }} />
      </div>
      <div style={{ ...s, height: 1, marginBottom: 14 }} />
      <div style={{ ...s, height: 9, width: '25%', marginBottom: 8, borderRadius: 4 }} />
      <div style={{ display: 'flex', gap: 5, marginBottom: 12 }}>
        {[70,55].map(w => <div key={w} style={{ ...s, height: 26, width: w, borderRadius: 20 }} />)}
      </div>
      <div style={{ ...s, height: 9, width: '32%', marginBottom: 8, borderRadius: 4 }} />
      <div style={{ display: 'flex', gap: 5, marginBottom: 16 }}>
        {[65,50,58].map(w => <div key={w} style={{ ...s, height: 26, width: w, borderRadius: 20 }} />)}
      </div>
      <div style={{ ...s, height: 1, marginBottom: 14 }} />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ ...s, height: 24, width: 80, borderRadius: 20 }} />
        <div style={{ ...s, height: 36, width: 110, borderRadius: 10 }} />
      </div>
    </div>
  );
}

// ─── User Card (matches image 2 exactly) ──────────────────────────────────────
function UserCard({ matchItem, index }) {
  const { bg, color } = ACOL[index % ACOL.length];
  const u      = matchItem.user;
  const offers = matchItem.offered_skills || [];
  const wants  = matchItem.wanted_skills  || [];
  const score  = matchItem.score ?? 0;
  const availKey = u?.availability_status || 'offline';
  const avail    = AVAIL_CONFIG[availKey] || AVAIL_CONFIG.offline;

  return (
    <div className="brow-card" style={{
      background: C.card2,
      border: `1px solid ${C.border}`,
      borderRadius: 16,
      overflow: 'hidden',
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
    }}>
      <div style={{ padding: '20px 20px 16px', flex: 1, display: 'flex', flexDirection: 'column' }}>

        {/* ── Top row: avatar + info + score ── */}
        <div style={{ display: 'flex', gap: 13, marginBottom: 16, alignItems: 'flex-start' }}>
          {/* Avatar circle */}
          <div style={{ position: 'relative', flexShrink: 0 }}>
            <div style={{
              width: 46, height: 46, borderRadius: '50%',
              background: bg, color,
              fontWeight: 800, fontSize: 18,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              border: `2px solid ${color}55`,
            }}>{u?.name?.[0]?.toUpperCase()}</div>
            {/* Online dot */}
            <div style={{
              position: 'absolute', bottom: 1, right: 1,
              width: 10, height: 10, borderRadius: '50%',
              background: avail.dot, border: `2px solid ${C.card2}`,
            }} />
          </div>

          {/* Name / level / bio */}
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontWeight: 700, fontSize: '.92rem', color: '#f1f5f9', marginBottom: 4, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {u?.name}
            </div>
            {u?.level && (
              <span style={{
                display: 'inline-block',
                fontSize: '.68rem', fontWeight: 600,
                color: '#64748b',
                background: 'rgba(255,255,255,.04)',
                border: `1px solid rgba(255,255,255,.08)`,
                padding: '2px 9px', borderRadius: 20,
                marginBottom: 5,
              }}>{u.level}</span>
            )}
            {u?.bio && (
              <div style={{ fontSize: '.75rem', color: C.muted, lineHeight: 1.5, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                {u.bio}
              </div>
            )}
          </div>

          {/* Score badge */}
          <ScoreBadge score={score} />
        </div>

        <div style={{ borderTop: `1px solid ${C.border}`, marginBottom: 14 }} />

        {/* ── Teaches ── */}
        {offers.length > 0 && (
          <div style={{ marginBottom: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
              <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#34d399', flexShrink: 0 }} />
              <span style={{ fontSize: '.65rem', color: C.muted, textTransform: 'uppercase', letterSpacing: '.08em', fontWeight: 700 }}>Teaches</span>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {offers.slice(0, 3).map(s => <span key={s} style={skillPill(s)}>{s}</span>)}
              {offers.length > 3 && (
                <span style={{ padding: '4px 10px', borderRadius: 20, fontSize: '.68rem', color: C.muted, border: `1px solid ${C.border}` }}>+{offers.length - 3}</span>
              )}
            </div>
          </div>
        )}

        {/* ── Wants to learn ── */}
        {wants.length > 0 && (
          <div style={{ marginBottom: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
              <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#a78bfa', flexShrink: 0 }} />
              <span style={{ fontSize: '.65rem', color: C.muted, textTransform: 'uppercase', letterSpacing: '.08em', fontWeight: 700 }}>Wants to learn</span>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {wants.slice(0, 3).map(s => <span key={s} style={skillPill(s)}>{s}</span>)}
              {wants.length > 3 && (
                <span style={{ padding: '4px 10px', borderRadius: 20, fontSize: '.68rem', color: C.muted, border: `1px solid ${C.border}` }}>+{wants.length - 3}</span>
              )}
            </div>
          </div>
        )}

        {/* ── Footer ── */}
        <div style={{ marginTop: 'auto', borderTop: `1px solid ${C.border}`, paddingTop: 14, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {/* Availability chip */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              <div style={{ width: 7, height: 7, borderRadius: '50%', background: avail.dot }} />
              <span style={{ fontSize: '.72rem', color: avail.color, fontWeight: 500, textTransform: 'capitalize' }}>
                {availKey === 'available' ? 'Available' : availKey === 'busy' ? 'Busy' : 'Offline'}
              </span>
            </div>
            {/* Rating */}
            {matchItem.average_rating != null && (
              <span style={{ fontSize: '.72rem', color: C.muted }}>
                <span style={{ color: '#fbbf24' }}>★</span> {matchItem.average_rating}
              </span>
            )}
          </div>

          <Link to={`/profile/${u.id}`} className="vp-btn" style={{
            background: 'rgba(255,255,255,.05)',
            border: `1px solid rgba(255,255,255,.1)`,
            color: '#94a3b8',
            borderRadius: 10,
            fontSize: '.78rem', fontWeight: 600,
            padding: '8px 18px',
            textDecoration: 'none',
            display: 'flex', alignItems: 'center', gap: 6,
            whiteSpace: 'nowrap',
          }}>
            View profile <span style={{ fontSize: '.85rem' }}>→</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

// ─── Sidebar ───────────────────────────────────────────────────────────────────
function Sidebar({
  allUsers,
  selectedCat, setSelectedCat,
  filterLearn, setFilterLearn,
  filterTeach, setFilterTeach,
  filterAvail, setFilterAvail,
  filterLevels, setFilterLevels,
  onReset,
}) {
  const catCount = (key) => {
    const skills = SKILLS_BY_CAT[key] || [];
    return allUsers.filter(m =>
      (m.offered_skills||[]).some(s => skills.includes(s))
    ).length;
  };

  const availCounts = {
    available: allUsers.filter(m => m.user?.availability_status === 'available').length,
    busy:      allUsers.filter(m => m.user?.availability_status === 'busy').length,
    offline:   allUsers.filter(m => m.user?.availability_status === 'offline').length,
  };

  const selStyle = (hasVal) => ({
    width: '100%', padding: '9px 30px 9px 11px',
    background: hasVal ? 'rgba(59,130,246,.07)' : 'rgba(255,255,255,.03)',
    border: `1px solid ${hasVal ? 'rgba(59,130,246,.3)' : C.border}`,
    borderRadius: 10, color: hasVal ? '#60a5fa' : '#334155',
    fontSize: '.82rem', cursor: 'pointer', outline: 'none',
    appearance: 'none', WebkitAppearance: 'none',
    transition: 'all .15s',
  });

  return (
    <div style={{
      width: 236, flexShrink: 0,
      background: C.sidebar, border: `1px solid ${C.border}`,
      borderRadius: 18, padding: '20px 14px',
      position: 'sticky', top: 80, alignSelf: 'flex-start',
      maxHeight: 'calc(100vh - 100px)', overflowY: 'auto',
    }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
        <span style={{ fontWeight: 700, fontSize: '.92rem', color: '#f1f5f9' }}>Filters</span>
        <button onClick={onReset} style={{ background: 'none', border: 'none', color: C.muted, fontSize: '.75rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, padding: 0 }}>
          <span style={{ fontSize: '.85rem' }}>×</span> Reset
        </button>
      </div>

      {/* I want to learn */}
      <div style={{ marginBottom: 18 }}>
        <div style={{ fontSize: '.73rem', color: '#94a3b8', fontWeight: 700, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
          I want to learn
        </div>
        <div style={{ position: 'relative' }}>
          <select value={filterLearn} onChange={e => setFilterLearn(e.target.value)} style={selStyle(!!filterLearn)}>
            <option value="">Select skills</option>
            {ALL_SKILLS.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <svg style={{ position: 'absolute', right: 9, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} width="10" height="10" viewBox="0 0 12 12" fill="none"><path d="M2 4l4 4 4-4" stroke={filterLearn ? '#60a5fa' : '#475569'} strokeWidth="1.5" strokeLinecap="round"/></svg>
        </div>
      </div>

      {/* I can teach */}
      <div style={{ marginBottom: 20 }}>
        <div style={{ fontSize: '.73rem', color: '#94a3b8', fontWeight: 700, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
          I can teach
        </div>
        <div style={{ position: 'relative' }}>
          <select value={filterTeach} onChange={e => setFilterTeach(e.target.value)} style={selStyle(!!filterTeach)}>
            <option value="">Select skills</option>
            {ALL_SKILLS.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <svg style={{ position: 'absolute', right: 9, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} width="10" height="10" viewBox="0 0 12 12" fill="none"><path d="M2 4l4 4 4-4" stroke={filterTeach ? '#60a5fa' : '#475569'} strokeWidth="1.5" strokeLinecap="round"/></svg>
        </div>
      </div>

      <div style={{ height: 1, background: C.border, marginBottom: 18 }} />

      {/* Category */}
      <div style={{ marginBottom: 18 }}>
        <div style={{ fontSize: '.73rem', color: '#94a3b8', fontWeight: 700, marginBottom: 10 }}>Category</div>

        {/* All */}
        <div className="sidebar-item" onClick={() => setSelectedCat('all')} style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '7px 10px', marginBottom: 2,
          background: selectedCat === 'all' ? 'rgba(59,130,246,.12)' : 'transparent',
          border: `1px solid ${selectedCat === 'all' ? 'rgba(59,130,246,.3)' : 'transparent'}`,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
            <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
              <rect x="0.5" y="0.5" width="5.5" height="5.5" rx="1.5" fill={selectedCat==='all'?'#60a5fa':'#334155'}/>
              <rect x="8" y="0.5" width="5.5" height="5.5" rx="1.5" fill={selectedCat==='all'?'#60a5fa':'#334155'}/>
              <rect x="0.5" y="8" width="5.5" height="5.5" rx="1.5" fill={selectedCat==='all'?'#60a5fa':'#334155'}/>
              <rect x="8" y="8" width="5.5" height="5.5" rx="1.5" fill={selectedCat==='all'?'#60a5fa':'#334155'}/>
            </svg>
            <span style={{ fontSize: '.83rem', fontWeight: selectedCat==='all'?700:400, color: selectedCat==='all'?'#60a5fa':'#94a3b8' }}>All Categories</span>
          </div>
        </div>

        {CATEGORIES.map(cat => {
          const count  = catCount(cat.key);
          const active = selectedCat === cat.key;
          return (
            <div key={cat.key} className="sidebar-item" onClick={() => setSelectedCat(cat.key)} style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '7px 10px', marginBottom: 2,
              background: active ? cat.bg : 'transparent',
              border: `1px solid ${active ? cat.border : 'transparent'}`,
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                <span style={{ fontSize: '.88rem' }}>{cat.icon}</span>
                <span style={{ fontSize: '.83rem', fontWeight: active?700:400, color: active?cat.color:'#94a3b8' }}>{cat.label}</span>
              </div>
              <span style={{
                fontSize: '.68rem', fontWeight: 700,
                color: active ? cat.color : '#334155',
                background: active ? cat.bg : 'rgba(255,255,255,.04)',
                border: `1px solid ${active ? cat.border : C.border}`,
                padding: '1px 7px', borderRadius: 20,
              }}>{count}</span>
            </div>
          );
        })}
      </div>

      <div style={{ height: 1, background: C.border, marginBottom: 18 }} />

      {/* Availability */}
      <div style={{ marginBottom: 18 }}>
        <div style={{ fontSize: '.73rem', color: '#94a3b8', fontWeight: 700, marginBottom: 10 }}>Availability</div>
        {Object.entries(AVAIL_CONFIG).map(([key, av]) => {
          const active = filterAvail === key;
          const count  = availCounts[key] || 0;
          return (
            <div key={key} className="sidebar-item" onClick={() => setFilterAvail(active ? '' : key)} style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '7px 10px', marginBottom: 2,
              background: active ? av.bg : 'transparent',
              border: `1px solid ${active ? av.color + '30' : 'transparent'}`,
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ width: 7, height: 7, borderRadius: '50%', background: av.dot, flexShrink: 0 }} />
                <span style={{ fontSize: '.83rem', fontWeight: active?600:400, color: active?av.color:'#94a3b8' }}>{av.label}</span>
              </div>
              <span style={{ fontSize: '.72rem', color: '#334155' }}>{count}</span>
            </div>
          );
        })}
      </div>

      <div style={{ height: 1, background: C.border, marginBottom: 18 }} />

      {/* Level */}
      <div style={{ marginBottom: 22 }}>
        <div style={{ fontSize: '.73rem', color: '#94a3b8', fontWeight: 700, marginBottom: 10 }}>Level</div>
        {LEVELS.map(lvl => {
          const checked = filterLevels.includes(lvl);
          return (
            <div key={lvl} className="sidebar-item" onClick={() => setFilterLevels(checked ? filterLevels.filter(l => l !== lvl) : [...filterLevels, lvl])} style={{
              display: 'flex', alignItems: 'center', gap: 9,
              padding: '7px 10px', marginBottom: 2,
            }}>
              <div style={{
                width: 16, height: 16, borderRadius: 5, flexShrink: 0,
                background: checked ? C.blue : 'transparent',
                border: `1.5px solid ${checked ? C.blue : '#2d3f5e'}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                transition: 'all .15s',
              }}>
                {checked && (
                  <svg width="9" height="9" viewBox="0 0 10 10" fill="none">
                    <path d="M1.5 5l2.5 2.5 4.5-4.5" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                )}
              </div>
              <span style={{ fontSize: '.83rem', fontWeight: checked?600:400, color: checked?'#f1f5f9':'#94a3b8' }}>{lvl}</span>
            </div>
          );
        })}
      </div>

      {/* Apply button */}
      <button className="apply-btn" style={{
        width: '100%', padding: '11px',
        background: `linear-gradient(135deg, ${C.blue2}, ${C.blue})`,
        border: 'none', borderRadius: 12,
        color: '#fff', fontSize: '.85rem', fontWeight: 700,
        cursor: 'pointer',
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7,
        boxShadow: '0 4px 18px rgba(59,130,246,.28)',
      }}>
        <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
          <path d="M1 3.5h12M3 7h8M5 10.5h4" stroke="#fff" strokeWidth="1.6" strokeLinecap="round"/>
        </svg>
        Apply filters
      </button>
    </div>
  );
}

// ─── Pagination ─────────────────────────────────────────────────────────────────
function Pagination({ page, totalPages, onPage }) {
  const pages = totalPages <= 7
    ? Array.from({ length: totalPages }, (_, i) => i + 1)
    : page <= 4 ? [1,2,3,4,5,'…',totalPages]
    : page >= totalPages - 3 ? [1,'…',totalPages-4,totalPages-3,totalPages-2,totalPages-1,totalPages]
    : [1,'…',page-1,page,page+1,'…',totalPages];

  const btn = (active) => ({
    width: 34, height: 34, borderRadius: 8,
    border: active ? 'none' : `1px solid ${C.border}`,
    background: active ? `linear-gradient(135deg,${C.blue2},${C.blue})` : C.card2,
    color: active ? '#fff' : C.muted,
    fontWeight: active ? 700 : 400,
    cursor: 'pointer', fontSize: '.875rem',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    boxShadow: active ? '0 4px 12px rgba(59,130,246,.3)' : 'none',
  });

  return (
    <div style={{ display: 'flex', gap: 5, alignItems: 'center', justifyContent: 'center', marginTop: 32, flexWrap: 'wrap' }}>
      <button onClick={() => onPage(page-1)} disabled={page===1} style={{ ...btn(false), color: page===1?'#2d3f5e':C.muted, cursor: page===1?'not-allowed':'pointer' }}>‹</button>
      {pages.map((p, i) => p === '…'
        ? <span key={`e${i}`} style={{ width: 34, height: 34, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#2d3f5e' }}>···</span>
        : <button key={p} onClick={() => onPage(p)} style={btn(page===p)}>{p}</button>
      )}
      <button onClick={() => onPage(page+1)} disabled={page===totalPages} style={{ ...btn(false), color: page===totalPages?'#2d3f5e':C.muted, cursor: page===totalPages?'not-allowed':'pointer' }}>›</button>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
export default function Browse() {
  const [allUsers,     setAllUsers]     = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [error,        setError]        = useState('');

  // Live sidebar state
  const [selectedCat,  setSelectedCat]  = useState('all');
  const [filterLearn,  setFilterLearn]  = useState('');
  const [filterTeach,  setFilterTeach]  = useState('');
  const [filterAvail,  setFilterAvail]  = useState('');
  const [filterLevels, setFilterLevels] = useState([]);

  // Search / sort / view
  const [search,   setSearch]   = useState('');
  const [sortBy,   setSortBy]   = useState('match');
  const [listView, setListView] = useState(false);
  const [page,     setPage]     = useState(1);

  useEffect(() => {
    document.title = 'Browse — SkillSwap';
    api.get('/api/users')
      .then(res => setAllUsers(res.data))
      .catch(() => setError('Failed to load members.'))
      .finally(() => setLoading(false));
  }, []);

  // Reset page whenever any filter changes
  useEffect(() => { setPage(1); }, [search, selectedCat, filterLearn, filterTeach, filterAvail, filterLevels, sortBy]);

  const catSkills = selectedCat && selectedCat !== 'all' ? (SKILLS_BY_CAT[selectedCat] || []) : [];

  // ── All filters applied immediately (no "Apply" commit needed) ──────────────
  const filtered = useMemo(() => {
    let r = allUsers.filter(m => {
      const offered = m.offered_skills || [];
      const wanted  = m.wanted_skills  || [];
      const all     = [...offered, ...wanted];
      const allLc   = all.join(' ').toLowerCase();
      const name    = m.user?.name?.toLowerCase() || '';

      // Category filter — only match users who TEACH skills in that category
      const inCat = selectedCat === 'all' || offered.some(s => catSkills.includes(s));

      // "I want to learn" → user must OFFER that skill (I'm looking for someone who teaches it)
      const learnOk = !filterLearn || offered.includes(filterLearn);

      // "I can teach" → user must WANT that skill (they want to learn what I can teach)
      const teachOk = !filterTeach || wanted.includes(filterTeach);

      // Availability
      const availOk = !filterAvail || m.user?.availability_status === filterAvail;

      // Level
      const levelOk = filterLevels.length === 0 || filterLevels.includes(m.user?.level);

      // Search
      const searchOk = !search || name.includes(search.toLowerCase()) || allLc.includes(search.toLowerCase());

      return inCat && learnOk && teachOk && availOk && levelOk && searchOk;
    });

    if (sortBy === 'match')     r = [...r].sort((a,b) => (b.score||0) - (a.score||0));
    if (sortBy === 'available') r = [...r].sort(a => a.user?.availability_status === 'available' ? -1 : 1);
    if (sortBy === 'rating')    r = [...r].sort((a,b) => (b.average_rating||0) - (a.average_rating||0));
    return r;
  }, [allUsers, selectedCat, filterLearn, filterTeach, filterAvail, filterLevels, search, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const start      = (page - 1) * PER_PAGE;
  const paginated  = filtered.slice(start, start + PER_PAGE);

  const handleReset = () => {
    setSelectedCat('all'); setFilterLearn(''); setFilterTeach('');
    setFilterAvail(''); setFilterLevels([]); setSearch(''); setSortBy('match');
  };

  const goToPage = (p) => { setPage(p); window.scrollTo({ top: 0, behavior: 'smooth' }); };

  // ── RENDER ─────────────────────────────────────────────────────────────────
  return (
    <div style={{ minHeight: '100vh', background: C.bg, fontFamily: '"DM Sans",-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif', color: C.text }}>
      <style>{css}</style>
      <Navbar />

      <div style={{ maxWidth: 1240, margin: '0 auto', padding: '28px 20px', display: 'flex', gap: 22, alignItems: 'flex-start' }}>

        {/* ── Sidebar ── */}
        <Sidebar
          allUsers={allUsers}
          selectedCat={selectedCat}   setSelectedCat={setSelectedCat}
          filterLearn={filterLearn}   setFilterLearn={setFilterLearn}
          filterTeach={filterTeach}   setFilterTeach={setFilterTeach}
          filterAvail={filterAvail}   setFilterAvail={setFilterAvail}
          filterLevels={filterLevels} setFilterLevels={setFilterLevels}
          onReset={handleReset}
        />

        {/* ── Main ── */}
        <div style={{ flex: 1, minWidth: 0 }}>

          {/* Hero */}
          <div style={{ marginBottom: 22 }}>
            <h1 style={{ fontWeight: 800, fontSize: 'clamp(1.55rem,2.8vw,2.1rem)', color: '#f1f5f9', margin: '0 0 6px', letterSpacing: '-0.4px', lineHeight: 1.2 }}>
              Find your{' '}
              <span style={{ background: 'linear-gradient(135deg,#3b82f6,#a78bfa)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                perfect match
              </span>
            </h1>
            <p style={{ color: C.muted, fontSize: '.87rem', margin: 0 }}>
              Discover members who can teach what you want to learn, and learn what they want to teach.
            </p>
          </div>

          {/* Toolbar */}
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 16, flexWrap: 'wrap' }}>
            {/* Search */}
            <div style={{ position: 'relative', flex: 1, minWidth: 180 }}>
              <svg style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} width="14" height="14" viewBox="0 0 16 16" fill="none">
                <circle cx="6.5" cy="6.5" r="4" stroke="#334155" strokeWidth="1.5"/>
                <path d="M10.5 10.5l3 3" stroke="#334155" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
              <input type="text" placeholder="Search skills or members…" value={search} onChange={e => setSearch(e.target.value)} className="fi"
                style={{ width: '100%', paddingLeft: 38, paddingRight: search?34:12, paddingTop: 10, paddingBottom: 10, background: 'rgba(255,255,255,.03)', border: `1px solid ${C.border}`, borderRadius: 11, color: '#f1f5f9', fontSize: '.875rem' }}
              />
              {search && <button onClick={() => setSearch('')} style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: C.muted, cursor: 'pointer', fontSize: 18, lineHeight: 1, padding: 0 }}>×</button>}
            </div>

            {/* Sort */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
              <span style={{ fontSize: '.78rem', color: C.muted, whiteSpace: 'nowrap' }}>Sort by</span>
              <div style={{ position: 'relative' }}>
                <select value={sortBy} onChange={e => setSortBy(e.target.value)} style={{ padding: '9px 28px 9px 11px', background: 'rgba(0, 0, 0, 0.03)', border: `1px solid ${C.border}`, borderRadius: 10, color: '#f1f5f9', fontSize: '.82rem', cursor: 'pointer', outline: 'none', appearance: 'none', WebkitAppearance: 'none' }}>
                  <option value="match">Best match</option>
                  <option value="available">Available first</option>
                  <option value="rating">Top rated</option>
                </select>
                <svg style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} width="10" height="10" viewBox="0 0 12 12" fill="none"><path d="M2 4l4 4 4-4" stroke="#60a5fa" strokeWidth="1.5" strokeLinecap="round"/></svg>
              </div>
            </div>

            {/* Grid / List toggle */}
            <div style={{ display: 'flex', background: 'rgba(255,255,255,.04)', border: `1px solid ${C.border}`, borderRadius: 9, overflow: 'hidden', flexShrink: 0 }}>
              {[false, true].map(lv => (
                <button key={String(lv)} onClick={() => setListView(lv)} style={{ padding: '8px 11px', border: 'none', background: listView===lv ? 'rgba(59,130,246,.18)' : 'transparent', color: listView===lv ? '#60a5fa' : C.muted, cursor: 'pointer' }}>
                  {!lv
                    ? <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><rect x="0" y="0" width="5.5" height="5.5" rx="1.2" fill="currentColor"/><rect x="8.5" y="0" width="5.5" height="5.5" rx="1.2" fill="currentColor"/><rect x="0" y="8.5" width="5.5" height="5.5" rx="1.2" fill="currentColor"/><rect x="8.5" y="8.5" width="5.5" height="5.5" rx="1.2" fill="currentColor"/></svg>
                    : <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><rect x="0" y="1" width="14" height="2.5" rx="1" fill="currentColor"/><rect x="0" y="5.75" width="14" height="2.5" rx="1" fill="currentColor"/><rect x="0" y="10.5" width="14" height="2.5" rx="1" fill="currentColor"/></svg>
                  }
                </button>
              ))}
            </div>
          </div>

          {/* Result info */}
          {!loading && !error && (
            <div style={{ marginBottom: 14, fontSize: '.84rem', color: C.muted }}>
              <span style={{ color: '#60a5fa', fontWeight: 700 }}>{filtered.length}</span> members found
              {totalPages > 1 && <span style={{ color: '#2d3f5e' }}> · Page {page} of {totalPages}</span>}
            </div>
          )}

          {/* Loading */}
          {loading && (
            <div className="row g-3">
              {[1,2,3,4,5,6].map(i => (
                <div className="col-lg-4 col-md-6" key={i}><SkeletonCard /></div>
              ))}
            </div>
          )}

          {/* Error */}
          {error && (
            <div style={{ background: 'rgba(239,68,68,.08)', color: '#f87171', border: '1px solid rgba(239,68,68,.18)', borderRadius: 12, padding: '14px 18px', fontSize: '.875rem' }}>
              ⚠ {error}
            </div>
          )}

          {/* Empty */}
          {!loading && !error && filtered.length === 0 && (
            <div style={{ background: C.card2, border: `1px solid ${C.border}`, borderRadius: 18, padding: '56px 24px', textAlign: 'center' }}>
              <div style={{ fontSize: '2.4rem', marginBottom: 14 }}>🔍</div>
              <h3 style={{ fontWeight: 700, color: '#f1f5f9', marginBottom: 8, fontSize: '1.1rem' }}>No members found</h3>
              <p style={{ color: C.muted, fontSize: '.875rem', maxWidth: 300, margin: '0 auto 22px', lineHeight: 1.7 }}>
                Try adjusting your filters or search terms.
              </p>
              <button onClick={handleReset} style={{ background: 'rgba(59,130,246,.1)', color: '#60a5fa', border: '1px solid rgba(59,130,246,.2)', borderRadius: 10, padding: '9px 22px', cursor: 'pointer', fontSize: '.875rem', fontWeight: 600 }}>
                Clear all filters
              </button>
            </div>
          )}

          {/* Cards — 3 columns */}
          {!loading && !error && paginated.length > 0 && (
            <>
              {listView ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {paginated.map((m, i) => (
                    <div key={m.user?.id} style={{ animationDelay: `${(i%9)*0.04}s` }}>
                      <UserCard matchItem={m} index={start+i} />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="row g-3">
                  {paginated.map((m, i) => (
                    <div className="col-lg-4 col-md-6" key={m.user?.id} style={{ animationDelay: `${(i%9)*0.04}s` }}>
                      <UserCard matchItem={m} index={start+i} />
                    </div>
                  ))}
                </div>
              )}

              {totalPages > 1 && (
                <>
                  <Pagination page={page} totalPages={totalPages} onPage={goToPage} />
                  <p style={{ textAlign: 'center', fontSize: '.74rem', color: '#2d3f5e', marginTop: 10 }}>
                    Showing {start+1}–{Math.min(start+PER_PAGE, filtered.length)} of {filtered.length} members
                  </p>
                </>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}