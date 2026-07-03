import { useEffect, useState } from 'react';
import api from '../../api/axios';

function Stars({ score }) {
  return (
    <div style={{ display: 'flex', gap: 2 }}>
      {[1, 2, 3, 4, 5].map(i => (
        <svg
          key={i}
          width="13" height="13"
          viewBox="0 0 24 24"
          fill={i <= score ? '#fbbf24' : 'none'}
          stroke={i <= score ? '#fbbf24' : '#2d3f5e'}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
      ))}
    </div>
  );
}

function Avatar({ name }) {
  const colors = ['#3b82f6', '#a78bfa', '#34d399', '#fbbf24', '#f87171', '#60a5fa'];
  const color = colors[(name?.charCodeAt(0) || 0) % colors.length];
  return (
    <div style={{
      width: 28, height: 28, borderRadius: '50%',
      background: `${color}20`, color,
      fontWeight: 700, fontSize: '.72rem',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      flexShrink: 0, border: `1px solid ${color}30`,
    }}>
      {name?.[0]?.toUpperCase()}
    </div>
  );
}

export default function AdminRatings() {
  const [ratings, setRatings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState(0);
  const [actionId, setActionId] = useState(null);

  const load = () => {
    setLoading(true);
    api.get('/api/admin/ratings')
      .then(res => setRatings(res.data.data || res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    document.title = 'Admin — Ratings';
    load();
  }, []);

  const remove = async (id) => {
    if (!window.confirm('Delete this rating?')) return;
    setActionId(id);
    try {
      await api.delete(`/api/admin/ratings/${id}`);
      load();
    } catch (e) {
      console.error(e);
    } finally {
      setActionId(null);
    }
  };

  const filtered = filter ? ratings.filter(r => r.score === filter) : ratings;
  const avg = ratings.length
    ? (ratings.reduce((a, r) => a + r.score, 0) / ratings.length).toFixed(1)
    : '—';

  return (
    <div className="admin-fade">

      {/* ── Header ── */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#f1f5f9', margin: '0 0 4px', letterSpacing: '-.5px' }}>
            Ratings
          </h1>
          <p style={{ color: '#475569', fontSize: '.875rem', margin: 0 }}>
            {ratings.length} reviews · Average:{' '}
            <span style={{ color: '#fbbf24', fontWeight: 700 }}>{avg} ★</span>
          </p>
        </div>

        {/* Score filter buttons */}
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {[0, 5, 4, 3, 2, 1].map(s => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className="admin-btn"
              style={{
                padding: '6px 13px',
                fontSize: '.78rem',
                background: filter === s ? 'rgba(251,191,36,.1)' : 'rgba(255,255,255,.04)',
                border: `1px solid ${filter === s ? 'rgba(251,191,36,.25)' : 'rgba(255,255,255,.08)'}`,
                color: filter === s ? '#fbbf24' : '#64748b',
              }}
            >
              {s === 0 ? 'All' : `${s} ★`}
            </button>
          ))}
        </div>
      </div>

      {/* ── Loading ── */}
      {loading ? (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '40vh', flexDirection: 'column', gap: 12 }}>
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
          <div style={{ width: 28, height: 28, border: '2px solid #1e2d4a', borderTopColor: '#fbbf24', borderRadius: '50%', animation: 'spin .8s linear infinite' }} />
          <p style={{ color: '#475569', fontSize: '.82rem', margin: 0 }}>Loading ratings…</p>
        </div>
      ) : (

        /* ── Table ── */
        <div style={{ background: 'rgba(255,255,255,.025)', border: '1px solid rgba(255,255,255,.06)', borderRadius: 16, overflow: 'hidden' }}>

          {/* Table header */}
          <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1.5fr 130px 2.5fr 120px 60px', padding: '12px 20px', borderBottom: '1px solid rgba(255,255,255,.06)', background: 'rgba(255,255,255,.02)' }}>
            {['From', 'To', 'Score', 'Comment', 'Date', 'Del'].map(h => (
              <div key={h} style={{ fontSize: '.68rem', fontWeight: 700, color: '#2d3f5e', textTransform: 'uppercase', letterSpacing: '.08em' }}>{h}</div>
            ))}
          </div>

          {/* Empty state */}
          {filtered.length === 0 ? (
            <div style={{ padding: '48px 20px', textAlign: 'center', color: '#3f5068', fontSize: '.875rem' }}>
              No ratings found{filter ? ` with score ${filter}★` : ''}.
            </div>
          ) : filtered.map(r => (
            <div
              key={r.id}
              className="admin-table-row"
              style={{ display: 'grid', gridTemplateColumns: '1.5fr 1.5fr 130px 2.5fr 120px 60px', padding: '13px 20px', borderBottom: '1px solid rgba(255,255,255,.04)', alignItems: 'center' }}
            >
              {/* From */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                <Avatar name={r.rater?.name} />
                <span style={{ fontSize: '.875rem', color: '#e2e8f0', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {r.rater?.name}
                </span>
              </div>

              {/* To */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                <Avatar name={r.rated_user?.name} />
                <span style={{ fontSize: '.875rem', color: '#e2e8f0', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {r.rated_user?.name}
                </span>
              </div>

              {/* Score */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                <Stars score={r.score} />
                <span style={{ fontSize: '.7rem', color: '#64748b' }}>{r.score} / 5</span>
              </div>

              {/* Comment */}
              <div style={{ fontSize: '.82rem', color: r.comment ? '#94a3b8' : '#2d3f5e', fontStyle: r.comment ? 'normal' : 'italic', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {r.comment || 'No comment'}
              </div>

              {/* Date */}
              <div style={{ fontSize: '.78rem', color: '#475569' }}>
                {new Date(r.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
              </div>

              {/* Delete */}
              <div>
                <button
                  disabled={actionId === r.id}
                  onClick={() => remove(r.id)}
                  className="admin-btn"
                  style={{ width: 28, height: 28, padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(239,68,68,.08)', border: '1px solid rgba(239,68,68,.2)', color: '#f87171', opacity: actionId === r.id ? .5 : 1 }}
                >
                  🗑
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}