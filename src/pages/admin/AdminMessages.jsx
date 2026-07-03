import { useEffect, useState } from 'react';
import api from '../../api/axios';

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

export default function AdminMessages() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [expanded, setExpanded] = useState(null);
  const [actionId, setActionId] = useState(null);

  const load = () => {
    setLoading(true);
    api.get('/api/admin/messages')
      .then(res => setMessages(res.data.data || res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    document.title = 'Admin — Messages';
    load();
  }, []);

  const remove = async (id) => {
    if (!window.confirm('Delete this message?')) return;
    setActionId(id);
    try {
      await api.delete(`/api/admin/messages/${id}`);
      load();
    } catch (e) {
      console.error(e);
    } finally {
      setActionId(null);
    }
  };

  const filtered = messages.filter(m =>
    m.message?.toLowerCase().includes(search.toLowerCase()) ||
    m.sender?.name?.toLowerCase().includes(search.toLowerCase()) ||
    m.receiver?.name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="admin-fade">

      {/* ── Header ── */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#f1f5f9', margin: '0 0 4px', letterSpacing: '-.5px' }}>
            Messages
          </h1>
          <p style={{ color: '#475569', fontSize: '.875rem', margin: 0 }}>
            {messages.length} messages · {filtered.length} shown
          </p>
        </div>

        {/* Search */}
        <div style={{ position: 'relative' }}>
          <svg
            style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#475569', pointerEvents: 'none' }}
            width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search messages, users…"
            style={{
              background: 'rgba(255,255,255,.04)',
              border: '1px solid rgba(255,255,255,.1)',
              borderRadius: 10,
              padding: '9px 14px 9px 36px',
              color: '#e2e8f0',
              fontSize: '.875rem',
              outline: 'none',
              width: 260,
              fontFamily: 'inherit',
            }}
          />
        </div>
      </div>

      {/* ── Loading ── */}
      {loading ? (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '40vh', flexDirection: 'column', gap: 12 }}>
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
          <div style={{ width: 28, height: 28, border: '2px solid #1e2d4a', borderTopColor: '#60a5fa', borderRadius: '50%', animation: 'spin .8s linear infinite' }} />
          <p style={{ color: '#475569', fontSize: '.82rem', margin: 0 }}>Loading messages…</p>
        </div>
      ) : (

        /* ── Message list ── */
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>

          {/* Empty state */}
          {filtered.length === 0 ? (
            <div style={{
              background: 'rgba(255,255,255,.025)',
              border: '1px solid rgba(255,255,255,.06)',
              borderRadius: 14,
              padding: '48px 20px',
              textAlign: 'center',
              color: '#3f5068',
              fontSize: '.875rem',
            }}>
              No messages found{search ? ` matching "${search}"` : ''}.
            </div>
          ) : filtered.map(m => {
            const isOpen = expanded === m.id;
            return (
              <div
                key={m.id}
                style={{
                  background: 'rgba(255,255,255,.025)',
                  border: `1px solid ${isOpen ? 'rgba(96,165,250,.2)' : 'rgba(255,255,255,.06)'}`,
                  borderRadius: 14,
                  overflow: 'hidden',
                  transition: 'border-color .15s',
                }}
              >
                {/* ── Collapsed row (always visible) ── */}
                <div
                  style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px 18px', cursor: 'pointer' }}
                  onClick={() => setExpanded(isOpen ? null : m.id)}
                >
                  {/* From → To */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, flex: '0 0 320px', minWidth: 0 }}>
                    <Avatar name={m.sender?.name} />
                    <span style={{ fontSize: '.82rem', color: '#e2e8f0', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {m.sender?.name}
                    </span>
                    <svg style={{ color: '#2d3f5e', flexShrink: 0 }} width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="5" y1="12" x2="19" y2="12" />
                      <polyline points="12 5 19 12 12 19" />
                    </svg>
                    <Avatar name={m.receiver?.name} />
                    <span style={{ fontSize: '.82rem', color: '#94a3b8', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {m.receiver?.name}
                    </span>
                  </div>

                  {/* Message preview */}
                  <div style={{ flex: 1, fontSize: '.82rem', color: '#475569', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', minWidth: 0 }}>
                    {m.message}
                  </div>

                  {/* Date */}
                  <div style={{ fontSize: '.75rem', color: '#3f5068', flexShrink: 0 }}>
                    {new Date(m.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </div>

                  {/* Delete button */}
                  <button
                    disabled={actionId === m.id}
                    onClick={e => { e.stopPropagation(); remove(m.id); }}
                    className="admin-btn"
                    style={{
                      width: 28, height: 28, padding: 0,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      background: 'rgba(239,68,68,.08)',
                      border: '1px solid rgba(239,68,68,.2)',
                      color: '#f87171',
                      flexShrink: 0,
                      opacity: actionId === m.id ? .5 : 1,
                    }}
                  >
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="3 6 5 6 21 6" />
                      <path d="M19 6l-1 14H6L5 6" />
                      <path d="M10 11v6" />
                      <path d="M14 11v6" />
                      <path d="M9 6V4h6v2" />
                    </svg>
                  </button>

                  {/* Expand chevron */}
                  <svg
                    style={{ color: '#2d3f5e', flexShrink: 0, transform: isOpen ? 'rotate(180deg)' : 'rotate(0)', transition: 'transform .15s' }}
                    width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                  >
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                </div>

                {/* ── Expanded full message ── */}
                {isOpen && (
                  <div style={{ padding: '0 18px 16px', borderTop: '1px solid rgba(255,255,255,.05)' }}>
                    <div style={{
                      background: 'rgba(96,165,250,.04)',
                      border: '1px solid rgba(96,165,250,.1)',
                      borderRadius: 10,
                      padding: '14px 16px',
                      marginTop: 12,
                      fontSize: '.875rem',
                      color: '#cbd5e1',
                      lineHeight: 1.7,
                      whiteSpace: 'pre-wrap',
                      wordBreak: 'break-word',
                    }}>
                      "{m.message}"
                    </div>
                    <div style={{ display: 'flex', gap: 16, marginTop: 10 }}>
                      <span style={{ fontSize: '.72rem', color: '#2d3f5e' }}>
                        Sent by <span style={{ color: '#60a5fa' }}>{m.sender?.name}</span> ({m.sender?.email})
                      </span>
                      <span style={{ fontSize: '.72rem', color: '#2d3f5e' }}>
                        To <span style={{ color: '#a78bfa' }}>{m.receiver?.name}</span> ({m.receiver?.email})
                      </span>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}