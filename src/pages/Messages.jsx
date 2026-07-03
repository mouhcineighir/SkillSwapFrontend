import { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

/* ─── Design tokens ─────────────────────────────────────────────────────── */
const C = {
  bg:     '#060c1a',
  panel:  '#0a1122',
  card:   '#0d1628',
  border: 'rgba(255,255,255,.07)',
  text:   '#e2e8f0',
  muted:  '#64748b',
  dim:    '#3d5068',
  blue:   '#3b82f6',
  blue2:  '#2563eb',
  purple: '#a78bfa',
  green:  '#34d399',
  orange: '#fbbf24',
  red:    '#f87171',
  sentBg: 'linear-gradient(135deg,#1d4ed8,#2563eb)',
  recvBg: 'rgba(255,255,255,.05)',
};

const AVATAR_GRADIENTS = [
  'linear-gradient(135deg,#1d4ed8,#06b6d4)',
  'linear-gradient(135deg,#7c3aed,#ec4899)',
  'linear-gradient(135deg,#059669,#10b981)',
  'linear-gradient(135deg,#ea580c,#ef4444)',
  'linear-gradient(135deg,#0891b2,#7c3aed)',
  'linear-gradient(135deg,#d97706,#059669)',
];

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

const MAX_MESSAGE = 2000;
const EMOJIS = ['😀','😄','😊','😂','🤣','😍','🥰','😘','😎','🤔','🙌','👏','👍','👎','🙏','💪','🔥','✨','🎉','💯','❤️','💙','💜','🚀','👋','😅','😢','😭','🥲','🤝'];

/* ─── Helpers ───────────────────────────────────────────────────────────── */
const gradientFor = (id) => AVATAR_GRADIENTS[Math.abs(Number(id) || 0) % AVATAR_GRADIENTS.length];

const initials = (name) => {
  if (!name) return '?';
  const parts = name.trim().split(/\s+/);
  return (parts.length >= 2
    ? parts[0][0] + parts[1][0]
    : parts[0].slice(0, 2)
  ).toUpperCase();
};

const skillStyle = (skill) => {
  const theme = CAT_COLORS[SKILL_CAT[skill] || 'Programming'];
  return { color: theme.c, background: theme.bg, borderColor: theme.b };
};

const formatTime = (d) => d ? new Date(d).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '';

const formatConvTime = (d) => {
  if (!d) return '';
  const date = new Date(d);
  const diff = Math.floor((Date.now() - date) / 1000);
  if (diff < 60)    return 'now';
  if (diff < 3600)  return `${Math.floor(diff / 60)}m`;
  if (diff < 86400) return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  if (diff < 604800) return ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][date.getDay()];
  return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
};

const dayLabel = (d) => {
  const date = new Date(d);
  const today = new Date();
  const yest  = new Date(); yest.setDate(today.getDate() - 1);
  if (date.toDateString() === today.toDateString()) return 'Today';
  if (date.toDateString() === yest.toDateString())  return 'Yesterday';
  return date.toLocaleDateString([], { weekday: 'long', month: 'short', day: 'numeric' });
};

/* ─── Icons (unified stroke set) ────────────────────────────────────────── */
const Icon = ({ path, size = 18, stroke = 2 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round">
    {path}
  </svg>
);
const I = {
  edit:    <><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></>,
  search:  <><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></>,
  close:   <><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></>,
  phone:   <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.37 1.9.72 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.35 1.85.59 2.81.72A2 2 0 0 1 22 16.92z"/>,
  video:   <><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2"/></>,
  info:    <><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></>,
  more:    <><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/></>,
  attach:  <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"/>,
  smile:   <><circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/></>,
  mic:     <><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/></>,
  send:    <><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></>,
  check:   <polyline points="20 6 9 17 4 12"/>,
  check2:  <><path d="M1 12l6 6L23 2"/><path d="M7 12l6 6"/></>,
  clock:   <><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></>,
  user:    <><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></>,
  pin:     <><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></>,
  star:    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>,
  back:    <><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></>,
  chat:    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>,
};

/* ─── Avatar ────────────────────────────────────────────────────────────── */
function Avatar({ name, userId, size = 44, online, showBadge = true, ring = false }) {
  const badge = size > 40 ? 12 : 9;
  return (
    <div style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
      <div style={{
        width: size, height: size, borderRadius: '50%',
        background: gradientFor(userId),
        display: 'grid', placeItems: 'center',
        color: '#fff', fontWeight: 700,
        fontSize: size > 60 ? '1.4rem' : size > 36 ? '.95rem' : '.72rem',
        boxShadow: ring
          ? 'inset 0 0 0 1px rgba(255,255,255,.15), 0 0 0 3px rgba(59,130,246,.18)'
          : 'inset 0 0 0 1px rgba(255,255,255,.1)',
      }}>
        {initials(name)}
      </div>
      {showBadge && online !== undefined && (
        <div style={{
          position: 'absolute', bottom: 0, right: 0,
          width: badge, height: badge, borderRadius: '50%',
          background: online ? C.green : C.muted,
          border: `2px solid ${C.panel}`,
          boxShadow: online ? `0 0 0 2px rgba(52,211,153,.2)` : 'none',
        }} />
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════════════ */
export default function Messages() {
  const { user: authUser } = useAuth();
  const [searchParams] = useSearchParams();
  const preselectedUserId = searchParams.get('user');

  const [conversations, setConversations] = useState([]);
  const [activeUser, setActiveUser]       = useState(null);
  const [messages, setMessages]           = useState([]);
  const [newMessage, setNewMessage]       = useState('');
  const [sending, setSending]             = useState(false);
  const [loading, setLoading]             = useState(true);
  const [msgLoading, setMsgLoading]       = useState(false);
  const [searchTerm, setSearchTerm]       = useState('');
  const [showPartner, setShowPartner]     = useState(true);
  const [showEmoji, setShowEmoji]         = useState(false);
  const [recording, setRecording]         = useState(false);

  const [matchesMap, setMatchesMap]       = useState({});
  const [sentRequests, setSentRequests]   = useState([]);
  const [recvRequests, setRecvRequests]   = useState([]);
  const [actionLoading, setActionLoading] = useState(false);

  const bottomRef  = useRef(null);
  const inputRef   = useRef(null);
  const fileRef    = useRef(null);
  const emojiRef   = useRef(null);

  useEffect(() => { document.title = 'Messages — SkillSwap'; }, []);

  /* Close emoji picker on outside click */
  useEffect(() => {
    if (!showEmoji) return;
    const onClick = (e) => {
      if (emojiRef.current && !emojiRef.current.contains(e.target)) setShowEmoji(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, [showEmoji]);

  /* Auto-resize textarea */
  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, 140) + 'px';
  }, [newMessage]);

  /* Load social graph */
  const refreshSocial = useCallback(async () => {
    try {
      const [sentRes, receivedRes, matchesRes] = await Promise.all([
        api.get('/api/exchange-requests/sent'),
        api.get('/api/exchange-requests/received'),
        api.get('/api/matches'),
      ]);
      setSentRequests(sentRes.data || []);
      setRecvRequests(receivedRes.data || []);

      const mMap = {};
      (matchesRes.data || []).forEach(m => { if (m.user) mMap[m.user.id] = m; });
      setMatchesMap(mMap);

      const map = new Map();
      (sentRes.data || []).filter(r => r.status === 'accepted').forEach(r => {
        if (r.receiver && !map.has(r.receiver.id)) map.set(r.receiver.id, r.receiver);
      });
      (receivedRes.data || []).filter(r => r.status === 'accepted').forEach(r => {
        if (r.sender && !map.has(r.sender.id)) map.set(r.sender.id, r.sender);
      });
      const partners = Array.from(map.values());
      setConversations(partners);
      return partners;
    } catch (err) {
      console.error('Social fetch error:', err);
      return [];
    }
  }, []);

  useEffect(() => {
    (async () => {
      const partners = await refreshSocial();
      if (preselectedUserId) {
        const found = partners.find(p => String(p.id) === String(preselectedUserId));
        if (found) setActiveUser(found);
        else {
          try {
            const res = await api.get(`/api/users/${preselectedUserId}`);
            setActiveUser(res.data);
          } catch { /* ignore */ }
        }
      } else if (partners.length > 0) {
        setActiveUser(partners[0]);
      }
      setLoading(false);
    })();
  }, [preselectedUserId, refreshSocial]);

  /* Poll messages for active user */
  useEffect(() => {
    if (!activeUser) { setMessages([]); return; }
    let cancelled = false;
    let requestId = 0;
    setMsgLoading(true);

    const fetchMessages = async (initial = false) => {
      const id = ++requestId;
      try {
        const res = await api.get(`/api/messages/${activeUser.id}`);
        if (cancelled || id !== requestId) return;
        if (Array.isArray(res.data)) setMessages(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        if (initial && !cancelled) setMsgLoading(false);
      }
    };
    fetchMessages(true);
    const iv = setInterval(fetchMessages, 5000);
    return () => { cancelled = true; clearInterval(iv); };
  }, [activeUser?.id]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  /* Send */
  const handleSend = async (e) => {
    e?.preventDefault?.();
    const text = newMessage.trim();
    if (!text || !activeUser || sending) return;
    setSending(true);
    setNewMessage('');
    try {
      const res = await api.post('/api/messages', {
        receiver_id: Number(activeUser.id),
        message: text,
      });
      setMessages(prev => [...prev, res.data]);
    } catch (err) {
      console.error('Send message error:', err);
      setNewMessage(text);
      alert(err.response?.data?.message || 'Could not send message');
    } finally {
      setSending(false);
      inputRef.current?.focus();
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(e); }
    if (e.key === 'Escape') setShowEmoji(false);
  };

  const filteredConvs = useMemo(() =>
    conversations.filter(c => c.name?.toLowerCase().includes(searchTerm.toLowerCase())),
    [conversations, searchTerm]
  );

  /* Group messages by day + consecutive sender */
  const groupedMessages = useMemo(() => {
    return messages.map((msg, i, arr) => {
      const prev = arr[i - 1];
      const next = arr[i + 1];
      const isMine   = String(msg.sender_id) === String(authUser?.id);
      const prevSame = prev && String(prev.sender_id) === String(msg.sender_id)
        && new Date(prev.created_at).toDateString() === new Date(msg.created_at).toDateString();
      const nextSame = next && String(next.sender_id) === String(msg.sender_id)
        && new Date(next.created_at).toDateString() === new Date(msg.created_at).toDateString();
      const dayChanged = !prev || new Date(prev.created_at).toDateString() !== new Date(msg.created_at).toDateString();
      return { ...msg, isMine, isFirst: !prevSame, isLast: !nextSame, dayChanged };
    });
  }, [messages, authUser]);

  /* Relationship */
  const relationship = useMemo(() => {
    if (!activeUser) return { status: 'none' };
    const uid = String(activeUser.id);
    const accepted =
      sentRequests.find(r => String(r.receiver_id) === uid && r.status === 'accepted') ||
      recvRequests.find(r => String(r.sender_id)   === uid && r.status === 'accepted');
    if (accepted) return { status: 'accepted', request: accepted };
    const pendingSent = sentRequests.find(r => String(r.receiver_id) === uid && r.status === 'pending');
    if (pendingSent) return { status: 'pending_sent', request: pendingSent };
    const pendingRecv = recvRequests.find(r => String(r.sender_id) === uid && r.status === 'pending');
    if (pendingRecv) return { status: 'pending_received', request: pendingRecv };
    return { status: 'none' };
  }, [activeUser, sentRequests, recvRequests]);

  const activeMatch = activeUser ? matchesMap[activeUser.id] : null;
  const matchScore  = activeMatch?.score ?? null;

  const matchTier =
    matchScore == null ? { label: 'No data',    color: C.muted,  bg: 'rgba(148,163,184,.08)', border: 'rgba(148,163,184,.2)', desc: 'Add skills to your profile to compute compatibility.' } :
    matchScore >= 70   ? { label: 'Great match', color: C.green,  bg: 'rgba(52,211,153,.08)',  border: 'rgba(52,211,153,.2)',  desc: 'You share strongly compatible skills.' } :
    matchScore >= 40   ? { label: 'Good match',  color: C.blue,   bg: 'rgba(59,130,246,.08)',  border: 'rgba(59,130,246,.2)',  desc: 'Some skill overlap — worth exploring.' } :
    matchScore > 0     ? { label: 'Low match',   color: C.orange, bg: 'rgba(251,191,36,.08)',  border: 'rgba(251,191,36,.2)',  desc: 'Few overlapping skills.' } :
                         { label: 'No match',    color: C.muted,  bg: 'rgba(148,163,184,.08)', border: 'rgba(148,163,184,.2)', desc: 'No compatible skills found.' };

  const handleSendRequest = async () => {
    if (!activeUser || actionLoading) return;
    setActionLoading(true);
    try {
      await api.post('/api/exchange-requests', {
        receiver_id: Number(activeUser.id),
        message: `Hi ${activeUser.name?.split(' ')[0] || ''}, let's exchange skills!`,
      });
      await refreshSocial();
    } catch (err) {
      alert(err.response?.data?.message || 'Could not send request');
    } finally { setActionLoading(false); }
  };
  const handleAcceptRequest = async () => {
    if (relationship.status !== 'pending_received' || actionLoading) return;
    setActionLoading(true);
    try { await api.put(`/api/exchange-requests/${relationship.request.id}/accept`); await refreshSocial(); }
    catch (err) { console.error(err); }
    finally { setActionLoading(false); }
  };
  const handleRejectRequest = async () => {
    if (relationship.status !== 'pending_received' || actionLoading) return;
    setActionLoading(true);
    try { await api.put(`/api/exchange-requests/${relationship.request.id}/reject`); await refreshSocial(); }
    catch (err) { console.error(err); }
    finally { setActionLoading(false); }
  };

  const insertEmoji = (emo) => {
    setNewMessage(m => (m + emo).slice(0, MAX_MESSAGE));
    inputRef.current?.focus();
  };

  const handleFilePick = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    // Placeholder: emit a message referencing the file name.
    setNewMessage(m => (m + (m ? ' ' : '') + `📎 ${file.name}`).slice(0, MAX_MESSAGE));
    e.target.value = '';
  };

  /* ── Loading ── */
  if (loading) return (
    <div className="msg-page">
      <GlobalStyles />
      <Navbar />
      <div style={{ display: 'grid', placeItems: 'center', minHeight: 'calc(100vh - 80px)' }}>
        <div style={{ textAlign: 'center' }}>
          <div className="msg-spinner" />
          <p style={{ color: C.muted, marginTop: 16 }}>Loading conversations…</p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="msg-page">
      <GlobalStyles />
      <Navbar />
      <div className="glow glow-blue" />
      <div className="glow glow-purple" />

      <div className={`msg-layout ${activeUser ? 'has-chat' : ''} ${showPartner ? 'show-partner' : ''}`}>

        {/* ══════════════ SIDEBAR ══════════════ */}
        <aside className={`msg-sidebar ${activeUser ? 'mobile-hidden' : ''}`}>
          <div className="sidebar-header">
            <div className="sidebar-title-row">
              <div>
                <h2>Messages</h2>
                <p>{filteredConvs.length} conversation{filteredConvs.length !== 1 ? 's' : ''}</p>
              </div>
              <button className="icon-btn" title="New message" aria-label="New message">
                <Icon path={I.edit} size={16} />
              </button>
            </div>

            <div className="search-bar">
              <Icon path={I.search} size={14} />
              <input
                type="text"
                placeholder="Search conversations…"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyDown={(e) => e.key === 'Escape' && setSearchTerm('')}
              />
              {searchTerm && (
                <button onClick={() => setSearchTerm('')} className="clear-btn" aria-label="Clear search">
                  <Icon path={I.close} size={14} />
                </button>
              )}
            </div>
          </div>

          <div className="sidebar-section-label"><span>Recent</span></div>

          <div className="conv-list">
            {filteredConvs.length === 0 ? (
              <div className="empty-list">
                <div className="empty-list-icon"><Icon path={I.chat} size={22} /></div>
                <p>{searchTerm ? 'No conversations match your search' : 'No conversations yet'}</p>
                {!searchTerm && <span>Accepted skill exchanges will appear here</span>}
              </div>
            ) : filteredConvs.map(conv => {
              const isActive = activeUser && String(activeUser.id) === String(conv.id);
              const unread   = conv.unread || 0;
              return (
                <button
                  key={conv.id}
                  className={`conv-item ${isActive ? 'active' : ''}`}
                  onClick={() => { setActiveUser(conv); inputRef.current?.focus(); }}
                >
                  <Avatar name={conv.name} userId={conv.id} size={42} online={conv.online} />
                  <div style={{ flex: 1, minWidth: 0, textAlign: 'left' }}>
                    <div className="conv-top">
                      <span className="conv-name">{conv.name}</span>
                      <span className="conv-time">{conv.time || formatConvTime(conv.updated_at || conv.created_at)}</span>
                    </div>
                    
                  </div>
                  {unread > 0 && <div className="unread-dot">{unread > 9 ? '9+' : unread}</div>}
                </button>
              );
            })}
          </div>
        </aside>

        {/* ══════════════ CHAT PANEL ══════════════ */}
        <main className={`msg-chat ${!activeUser ? 'mobile-hidden' : ''}`}>
          {!activeUser ? (
            <div className="empty-state">
              <div className="empty-icon"><Icon path={I.chat} size={36} stroke={1.5} /></div>
              <h3>Select a conversation</h3>
              <p>Choose a skill exchange partner from the left to start chatting</p>
            </div>
          ) : (
            <>
              {/* Header */}
              <div className="chat-header">
                <div className="chat-header-left">
                  <button
                    className="icon-btn back-btn"
                    onClick={() => setActiveUser(null)}
                    aria-label="Back"
                  >
                    <Icon path={I.back} size={16} />
                  </button>
                  <Avatar name={activeUser.name} userId={activeUser.id} size={42} online={activeUser.online} />
                  <div style={{ minWidth: 0 }}>
                    <div className="chat-name">{activeUser.name}</div>
                    <div className="chat-sub">
                      <span className={`status-dot ${activeUser.online ? 'on' : ''}`} />
                      <span>{activeUser.online ? 'Online' : 'Offline'}</span>
                      <span className="dot-sep">·</span>
                      <span>Skill exchange partner</span>
                    </div>
                  </div>
                </div>

                <div className="chat-header-actions">
                  <button className="icon-btn" title="Voice call" aria-label="Voice call">
                    <Icon path={I.phone} size={16} />
                  </button>
                  <button className="icon-btn" title="Video call" aria-label="Video call">
                    <Icon path={I.video} size={16} />
                  </button>
                  <button
                    className="icon-btn"
                    onClick={() => setShowPartner(v => !v)}
                    title={showPartner ? 'Hide details' : 'Show details'}
                    aria-label="Toggle details"
                    style={{ background: showPartner ? 'rgba(59,130,246,.12)' : undefined,
                             color: showPartner ? C.blue : undefined }}
                  >
                    <Icon path={I.info} size={16} />
                  </button>
                  <button className="icon-btn" title="More" aria-label="More options">
                    <Icon path={I.more} size={16} />
                  </button>
                </div>
              </div>

              {/* Body */}
              <div className="chat-body">
                {msgLoading ? (
                  <div style={{ flex: 1, display: 'grid', placeItems: 'center' }}>
                    <div className="msg-spinner" />
                  </div>
                ) : groupedMessages.length === 0 ? (
                  <div className="chat-empty">
                    <div className="chat-empty-icon">
                      <Avatar name={activeUser.name} userId={activeUser.id} size={64} showBadge={false} />
                    </div>
                    <h4>Say hello to {activeUser.name?.split(' ')[0]}</h4>
                    <p>This is the beginning of your conversation.<br/>Break the ice with a friendly message 👋</p>
                  </div>
                ) : (
                  groupedMessages.map((msg) => (
                    <div key={msg.id ?? `${msg.sender_id}-${msg.created_at}`}>
                      {msg.dayChanged && (
                        <div className="day-sep"><span /><small>{dayLabel(msg.created_at)}</small><span /></div>
                      )}
                      <MessageBubble msg={msg} activeUser={activeUser} />
                    </div>
                  ))
                )}
                <div ref={bottomRef} />
              </div>

              {/* Input */}
              <form className="chat-input-area" onSubmit={handleSend}>
                <div className="chat-input-wrapper">
                  <button
                    type="button" className="input-icon-btn"
                    title="Attach file" aria-label="Attach file"
                    onClick={() => fileRef.current?.click()}
                  >
                    <Icon path={I.attach} size={18} />
                  </button>
                  <input
                    ref={fileRef} type="file" hidden onChange={handleFilePick}
                    accept="image/*,application/pdf,.doc,.docx,.txt"
                  />

                  <textarea
                    ref={inputRef}
                    className="chat-input"
                    placeholder={`Message ${activeUser.name?.split(' ')[0] || ''}…`}
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value.slice(0, MAX_MESSAGE))}
                    onKeyDown={handleKeyDown}
                    disabled={sending}
                    rows={1}
                    maxLength={MAX_MESSAGE}
                  />

                  <div className="chat-input-actions" ref={emojiRef}>
                    {newMessage.length > MAX_MESSAGE - 200 && (
                      <span className="char-count">{MAX_MESSAGE - newMessage.length}</span>
                    )}
                    <button
                      type="button" className={`input-icon-btn ${showEmoji ? 'active' : ''}`}
                      onClick={() => setShowEmoji(v => !v)}
                      title="Emoji" aria-label="Insert emoji"
                    >
                      <Icon path={I.smile} size={18} />
                    </button>
                    {showEmoji && (
                      <div className="emoji-picker">
                        {EMOJIS.map(e => (
                          <button key={e} type="button" onClick={() => insertEmoji(e)}>{e}</button>
                        ))}
                      </div>
                    )}
                    <button
                      type="button"
                      className={`input-icon-btn ${recording ? 'recording' : ''}`}
                      onMouseDown={() => setRecording(true)}
                      onMouseUp={() => setRecording(false)}
                      onMouseLeave={() => setRecording(false)}
                      title="Hold to record voice"
                      aria-label="Record voice message"
                    >
                      <Icon path={I.mic} size={18} />
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  className={`send-btn ${newMessage.trim() ? 'active' : ''}`}
                  disabled={sending || !newMessage.trim()}
                  title="Send (Enter)" aria-label="Send message"
                >
                  {sending ? <div className="msg-spinner small" /> : <Icon path={I.send} size={18} stroke={2.2} />}
                </button>
              </form>

              <p className="hint-line">Enter to send · Shift+Enter for new line</p>
            </>
          )}
        </main>

        {/* ══════════════ PARTNER PANEL ══════════════ */}
        {showPartner && activeUser && (
          <aside className="partner-panel">
            <div className="pp-section pp-profile">
              <Avatar name={activeUser.name} userId={activeUser.id} size={80} online={activeUser.online} ring />
              <h3>{activeUser.name}</h3>
              <p className="pp-role">
                {activeUser.level ? `${activeUser.level} Developer` : 'Skill exchange partner'}
              </p>
              {activeUser.location && (
                <p className="pp-loc">
                  <Icon path={I.pin} size={12} />
                  {activeUser.location}
                </p>
              )}
              <Link to={`/profile/${activeUser.id}`} className="pp-btn pp-btn-outline">
                <Icon path={I.user} size={14} />
                View full profile
              </Link>
            </div>

            <div className="pp-section">
              <h6 className="pp-label">Match score</h6>
              <div style={{
                background: matchTier.bg, border: `1px solid ${matchTier.border}`,
                borderRadius: 12, padding: 14,
                display: 'flex', alignItems: 'center', gap: 14,
              }}>
                <div style={{
                  width: 54, height: 54, borderRadius: '50%', flexShrink: 0,
                  border: `4px solid ${matchTier.color}`,
                  display: 'grid', placeItems: 'center',
                  color: matchTier.color, fontWeight: 900, fontSize: '.95rem',
                  boxShadow: `0 0 18px ${matchTier.color}33`,
                }}>
                  {matchScore != null ? `${matchScore}%` : '—'}
                </div>
                <div style={{ minWidth: 0 }}>
                  <div style={{ color: matchTier.color, fontWeight: 700, fontSize: '.85rem', marginBottom: 3 }}>
                    {matchTier.label}
                  </div>
                  <p style={{ color: '#94a3b8', fontSize: '.74rem', margin: 0, lineHeight: 1.5 }}>
                    {matchTier.desc}
                  </p>
                  {activeMatch?.average_rating != null && (
                    <p style={{ color: C.muted, fontSize: '.7rem', margin: '6px 0 0' }}>
                      ⭐ {activeMatch.average_rating} · {activeMatch.completed_exchanges} exchange{activeMatch.completed_exchanges === 1 ? '' : 's'}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {activeMatch?.offered_skills?.length > 0 && (
              <div className="pp-section">
                <h6 className="pp-label"><span style={{ color: C.green, marginRight: 5 }}>▸</span>Skills they teach</h6>
                <div className="pp-skill-list">
                  {activeMatch.offered_skills.slice(0, 8).map(s => (
                    <span key={s} className="pp-skill" style={skillStyle(s)}>{s}</span>
                  ))}
                </div>
              </div>
            )}

            {activeMatch?.wanted_skills?.length > 0 && (
              <div className="pp-section">
                <h6 className="pp-label"><span style={{ color: C.purple, marginRight: 5 }}>▸</span>Skills they want</h6>
                <div className="pp-skill-list">
                  {activeMatch.wanted_skills.slice(0, 8).map(s => (
                    <span key={s} className="pp-skill" style={skillStyle(s)}>{s}</span>
                  ))}
                </div>
              </div>
            )}

            <div className="pp-section" style={{ borderBottom: 'none' }}>
              <h6 className="pp-label">Quick actions</h6>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {relationship.status === 'accepted' && (
                  <>
                    <div className="pp-status pp-status-ok">
                      <Icon path={I.check} size={14} stroke={2.5} />
                      Connected — exchange partners
                    </div>
                    <button className="pp-btn pp-btn-outline">
                      <Icon path={I.star} size={14} />
                      Rate this partner
                    </button>
                  </>
                )}
                {relationship.status === 'pending_sent' && (
                  <div className="pp-status pp-status-pending">
                    <Icon path={I.clock} size={14} />
                    Request pending
                  </div>
                )}
                {relationship.status === 'pending_received' && (
                  <>
                    <button className="pp-btn pp-btn-primary" onClick={handleAcceptRequest} disabled={actionLoading}>
                      <Icon path={I.check} size={14} stroke={2.5} />
                      {actionLoading ? 'Accepting…' : 'Accept request'}
                    </button>
                    <button className="pp-btn pp-btn-outline pp-btn-danger" onClick={handleRejectRequest} disabled={actionLoading}>
                      Decline
                    </button>
                  </>
                )}
                {relationship.status === 'none' && (
                  <button className="pp-btn pp-btn-primary" onClick={handleSendRequest} disabled={actionLoading}>
                    <Icon path={I.send} size={14} />
                    {actionLoading ? 'Sending…' : 'Send exchange request'}
                  </button>
                )}
              </div>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}

/* ─── Message bubble ────────────────────────────────────────────────────── */
function MessageBubble({ msg, activeUser }) {
  const { isMine: sent, isFirst, isLast } = msg;

  const bubbleRadius = sent
    ? `18px 18px ${isLast ? '4px' : '18px'} 18px`
    : `18px 18px 18px ${isLast ? '4px' : '18px'}`;

  return (
    <div style={{
      display: 'flex',
      flexDirection: sent ? 'row-reverse' : 'row',
      alignItems: 'flex-end',
      gap: 8,
      marginBottom: isLast ? 14 : 3,
      paddingLeft: sent ? 48 : 0,
      paddingRight: sent ? 0 : 48,
      animation: 'bubbleIn .18s ease',
    }}>
      {!sent && (
        <div style={{ width: 34, flexShrink: 0, marginBottom: 2 }}>
          {isLast && <Avatar name={activeUser?.name || 'User'} userId={activeUser?.id || 0} size={34} showBadge={false} />}
        </div>
      )}

      <div style={{ maxWidth: '68%', display: 'flex', flexDirection: 'column', alignItems: sent ? 'flex-end' : 'flex-start' }}>
        {!sent && isFirst && (
          <span style={{ fontSize: '.68rem', color: '#64748b', fontWeight: 600, marginBottom: 4, paddingLeft: 4 }}>
            {activeUser?.name?.split(' ')[0] || 'Partner'}
          </span>
        )}

        <div style={{
          background: sent ? C.sentBg : C.recvBg,
          border: `1px solid rgba(255,255,255,${sent ? .08 : .06})`,
          borderRadius: bubbleRadius,
          padding: '10px 14px',
          boxShadow: sent ? '0 4px 18px rgba(37,99,235,.25)' : 'none',
        }}>
          <p style={{
            margin: 0, fontSize: '.875rem', lineHeight: 1.6,
            color: sent ? '#fff' : '#cbd5e1',
            whiteSpace: 'pre-wrap', wordBreak: 'break-word',
          }}>
            {msg.message}
          </p>
        </div>

        {isLast && (
          <div style={{
            display: 'flex', alignItems: 'center', gap: 5, marginTop: 4,
            paddingLeft: sent ? 0 : 4, paddingRight: sent ? 4 : 0,
          }}>
            <span style={{ fontSize: '.65rem', color: '#3d5068' }}>{formatTime(msg.created_at)}</span>
            {sent && (
              <svg width="14" height="10" viewBox="0 0 16 10" fill="none">
                <path d="M1 5l4 4L10 1"  stroke="#3b82f6" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M6 5l4 4L15 1"  stroke="#3b82f6" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

/* ─── Styles ────────────────────────────────────────────────────────────── */
function GlobalStyles() {
  return (
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800;900&display=swap');
      *, *::before, *::after { box-sizing: border-box; }

      @keyframes spin { to { transform: rotate(360deg); } }
      @keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
      @keyframes bubbleIn { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: translateY(0); } }
      @keyframes pulse { 0%,100% { box-shadow: 0 0 0 0 rgba(52,211,153,.5); } 50% { box-shadow: 0 0 0 6px rgba(52,211,153,0); } }

      .msg-page {
        min-height: 100vh;
        background:
          radial-gradient(ellipse at 18% 0%, rgba(37,99,235,.18) 0%, transparent 32%),
          radial-gradient(ellipse at 84% 8%, rgba(124,58,237,.13) 0%, transparent 28%),
          ${C.bg};
        color: ${C.text};
        font-family: 'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif;
        overflow-x: hidden;
        position: relative;
      }

      .glow { position: absolute; border-radius: 50%; filter: blur(90px); pointer-events: none; opacity: .4; }
      .glow-blue  { width: 360px; height: 360px; background: #2563eb; top: 100px; left: -130px; }
      .glow-purple { width: 280px; height: 280px; background: #7c3aed; bottom: 60px; right: -80px; }

      .msg-layout {
        position: relative; z-index: 2;
        width: min(1440px, calc(100% - 40px));
        margin: 20px auto 32px;
        display: grid;
        grid-template-columns: 320px 1fr;
        gap: 14px;
        height: calc(100vh - 108px);
        min-height: 600px;
        transition: grid-template-columns .3s ease;
      }
      .msg-layout.show-partner { grid-template-columns: 300px 1fr 300px; }

      .msg-sidebar, .msg-chat, .partner-panel {
        background: rgba(10,17,34,.88);
        border: 1px solid ${C.border};
        border-radius: 18px;
        box-shadow: 0 8px 32px rgba(0,0,0,.28);
        backdrop-filter: blur(20px);
        display: flex; flex-direction: column;
        overflow: hidden;
      }
      .partner-panel { animation: fadeIn .25s ease; overflow-y: auto; display: block; }

      /* Sidebar */
      .sidebar-header { padding: 18px 16px 12px; border-bottom: 1px solid rgba(255,255,255,.06); }
      .sidebar-title-row { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
      .sidebar-title-row h2 { margin: 0; font-size: 1.15rem; font-weight: 800; color: #f1f5f9; }
      .sidebar-title-row p  { margin: 2px 0 0; font-size: .72rem; color: ${C.muted}; }

      .search-bar {
        display: flex; align-items: center; gap: 9px;
        background: rgba(5,8,20,.7); border: 1px solid rgba(255,255,255,.07);
        border-radius: 10px; padding: 0 12px; color: ${C.muted};
        transition: border-color .18s, box-shadow .18s;
      }
      .search-bar:focus-within {
        border-color: rgba(59,130,246,.4);
        box-shadow: 0 0 0 3px rgba(59,130,246,.08);
      }
      .search-bar input {
        flex: 1; background: none; border: none; outline: none;
        color: ${C.text}; padding: 10px 0; font-size: .83rem; font-family: inherit;
      }
      .search-bar input::placeholder { color: ${C.dim}; }
      .clear-btn { background: none; border: none; color: ${C.muted}; cursor: pointer; padding: 0; display: flex; }
      .clear-btn:hover { color: ${C.text}; }

      .sidebar-section-label {
        padding: 12px 16px 8px; font-size: .68rem; font-weight: 800;
        color: #4a5568; text-transform: uppercase; letter-spacing: .08em;
        display: flex; justify-content: space-between; align-items: center;
      }

      .conv-list { flex: 1; overflow-y: auto; padding: 4px 8px 12px; }
      .conv-list::-webkit-scrollbar { width: 3px; }
      .conv-list::-webkit-scrollbar-thumb { background: #1a2844; border-radius: 2px; }

      .conv-item {
        width: 100%; text-align: left;
        display: flex; align-items: center; gap: 11px;
        padding: 11px 10px; border-radius: 12px;
        cursor: pointer; border: 1px solid transparent;
        background: transparent; color: inherit; font-family: inherit;
        transition: all .18s ease; margin-bottom: 2px;
      }
      .conv-item:hover { background: rgba(255,255,255,.04); }
      .conv-item.active {
        background: linear-gradient(90deg, rgba(37,99,235,.22), rgba(37,99,235,.08));
        border-color: rgba(59,130,246,.4);
        box-shadow: 0 2px 16px rgba(37,99,235,.18);
      }
      .conv-top { display: flex; justify-content: space-between; align-items: center; gap: 8px; }
      .conv-name { font-size: .87rem; font-weight: 700; color: #f1f5f9; }
      .conv-time { font-size: .68rem; color: #4a5568; white-space: nowrap; }
      .conv-preview { font-size: .77rem; color: #5a6a80; margin: 2px 0 0;
                      white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .conv-preview.unread { color: #94a3b8; font-weight: 600; }
      .unread-dot {
        min-width: 20px; height: 20px; padding: 0 6px; border-radius: 10px;
        background: #2563eb; color: #fff; font-size: .68rem; font-weight: 800;
        display: grid; place-items: center; flex-shrink: 0;
        box-shadow: 0 2px 8px rgba(37,99,235,.4);
      }

      .empty-list { text-align: center; padding: 48px 20px; color: ${C.muted}; }
      .empty-list-icon {
        width: 52px; height: 52px; border-radius: 50%;
        background: rgba(59,130,246,.08); border: 1px solid rgba(59,130,246,.15);
        color: ${C.blue}; display: grid; place-items: center; margin: 0 auto 12px;
      }
      .empty-list p { font-size: .85rem; margin: 0 0 4px; color: #94a3b8; font-weight: 600; }
      .empty-list span { font-size: .72rem; color: ${C.dim}; }

      /* Chat */
      .chat-header {
        padding: 14px 20px; border-bottom: 1px solid rgba(255,255,255,.06);
        display: flex; justify-content: space-between; align-items: center;
        background: rgba(5,8,22,.4); flex-shrink: 0; gap: 12px;
      }
      .chat-header-left { display: flex; align-items: center; gap: 12px; min-width: 0; }
      .chat-name { font-size: .95rem; font-weight: 700; color: #f1f5f9;
                   overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .chat-sub  { display: flex; align-items: center; gap: 6px; font-size: .72rem; color: ${C.muted}; margin-top: 2px; }
      .status-dot { width: 7px; height: 7px; border-radius: 50%; background: ${C.muted}; }
      .status-dot.on { background: ${C.green}; animation: pulse 2s ease-in-out infinite; }
      .dot-sep { color: ${C.dim}; }
      .chat-header-actions { display: flex; gap: 6px; flex-shrink: 0; }
      .back-btn { display: none; }

      .chat-body {
        flex: 1; overflow-y: auto; padding: 20px 24px 12px;
        display: flex; flex-direction: column; scroll-behavior: smooth;
      }
      .chat-body::-webkit-scrollbar { width: 4px; }
      .chat-body::-webkit-scrollbar-thumb { background: #1a2844; border-radius: 2px; }

      .chat-empty { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 24px; }
      .chat-empty-icon { margin-bottom: 16px; }
      .chat-empty h4 { margin: 0 0 8px; font-size: 1rem; color: #f1f5f9; font-weight: 700; }
      .chat-empty p  { margin: 0; color: ${C.muted}; font-size: .82rem; line-height: 1.6; }

      .day-sep { display: flex; align-items: center; gap: 12px; margin: 8px 0 20px; }
      .day-sep span { flex: 1; height: 1px; background: rgba(255,255,255,.06); }
      .day-sep small {
        font-size: .68rem; color: #3d5068; font-weight: 700;
        text-transform: uppercase; letter-spacing: .08em; white-space: nowrap;
      }

      /* Input */
      .chat-input-area {
        padding: 12px 16px; border-top: 1px solid rgba(255,255,255,.06);
        display: flex; align-items: flex-end; gap: 10px;
        flex-shrink: 0; background: rgba(5,8,22,.3);
      }
      .chat-input-wrapper {
        flex: 1; display: flex; align-items: flex-end;
        background: rgba(5,8,20,.7); border: 1px solid rgba(255,255,255,.08);
        border-radius: 14px; padding: 4px 6px; gap: 2px;
        position: relative;
        transition: border-color .18s, box-shadow .18s;
      }
      .chat-input-wrapper:focus-within {
        border-color: rgba(59,130,246,.4);
        box-shadow: 0 0 0 3px rgba(59,130,246,.07);
      }
      .chat-input {
        flex: 1; background: none; border: none; outline: none;
        color: ${C.text}; font-size: .875rem; font-family: inherit;
        padding: 10px 6px; resize: none; max-height: 140px; line-height: 1.55;
      }
      .chat-input::placeholder { color: ${C.dim}; }

      .chat-input-actions { display: flex; align-items: center; gap: 2px; flex-shrink: 0; position: relative; }
      .char-count { font-size: .68rem; color: ${C.orange}; padding: 0 6px; font-weight: 700; }

      .input-icon-btn {
        width: 34px; height: 34px; border-radius: 8px; border: none;
        background: none; color: ${C.dim}; cursor: pointer;
        display: grid; place-items: center; transition: all .15s;
      }
      .input-icon-btn:hover { color: #94a3b8; background: rgba(255,255,255,.05); }
      .input-icon-btn.active { color: ${C.blue}; background: rgba(59,130,246,.12); }
      .input-icon-btn.recording { color: ${C.red}; background: rgba(248,113,113,.15); animation: pulse 1s ease-in-out infinite; }

      .emoji-picker {
        position: absolute; bottom: calc(100% + 8px); right: 0;
        background: rgba(13,22,40,.98); border: 1px solid rgba(255,255,255,.1);
        border-radius: 12px; padding: 8px; width: 260px;
        display: grid; grid-template-columns: repeat(6, 1fr); gap: 2px;
        box-shadow: 0 12px 40px rgba(0,0,0,.5);
        z-index: 20; animation: fadeIn .15s ease;
      }
      .emoji-picker button {
        background: none; border: none; cursor: pointer;
        font-size: 1.2rem; padding: 6px; border-radius: 6px;
        transition: background .12s;
      }
      .emoji-picker button:hover { background: rgba(255,255,255,.08); }

      .send-btn {
        width: 46px; height: 46px; border-radius: 13px; border: none;
        background: rgba(255,255,255,.06); color: ${C.dim};
        display: grid; place-items: center; cursor: pointer;
        flex-shrink: 0; transition: all .2s ease;
      }
      .send-btn.active {
        background: linear-gradient(135deg, #2563eb, #3b82f6);
        color: #fff; box-shadow: 0 4px 18px rgba(37,99,235,.38);
      }
      .send-btn:disabled:not(.active) { cursor: not-allowed; }
      .send-btn.active:hover { transform: scale(1.05); box-shadow: 0 6px 24px rgba(37,99,235,.45); }

      .hint-line {
        text-align: center; font-size: .68rem;
        color: rgba(255,255,255,.14); margin: 6px 0 12px; user-select: none;
      }

      /* Partner panel */
      .partner-panel::-webkit-scrollbar { width: 3px; }
      .partner-panel::-webkit-scrollbar-thumb { background: #1a2844; border-radius: 2px; }
      .pp-section { padding: 18px; border-bottom: 1px solid rgba(255,255,255,.06); }
      .pp-profile { text-align: center; display: flex; flex-direction: column; align-items: center; gap: 6px; }
      .pp-profile h3 { margin: 10px 0 2px; font-size: 1.05rem; font-weight: 800; color: #f1f5f9; }
      .pp-role { margin: 0; font-size: .78rem; color: ${C.muted}; }
      .pp-loc  { margin: 4px 0 10px; font-size: .74rem; color: ${C.muted};
                 display: inline-flex; align-items: center; gap: 5px; }

      .pp-label {
        font-size: .68rem; font-weight: 800; color: #4a5568;
        text-transform: uppercase; letter-spacing: .08em; margin: 0 0 10px;
      }
      .pp-skill-list { display: flex; flex-wrap: wrap; gap: 6px; }
      .pp-skill { padding: 4px 10px; border-radius: 7px; font-size: .72rem; font-weight: 600; border: 1px solid; }

      .pp-btn {
        width: 100%; padding: 10px; border-radius: 10px; font-size: .8rem;
        font-weight: 700; font-family: inherit; cursor: pointer; text-decoration: none;
        display: flex; align-items: center; justify-content: center; gap: 7px;
        transition: all .18s; border: 1px solid transparent;
      }
      .pp-btn:disabled { opacity: .6; cursor: not-allowed; }
      .pp-btn-primary {
        background: linear-gradient(135deg, #1d4ed8, #2563eb);
        color: #fff; border-color: rgba(255,255,255,.08);
        box-shadow: 0 3px 12px rgba(37,99,235,.28);
      }
      .pp-btn-primary:hover:not(:disabled) { box-shadow: 0 5px 18px rgba(37,99,235,.4); transform: translateY(-1px); }
      .pp-btn-outline {
        background: rgba(255,255,255,.04); color: #94a3b8;
        border-color: rgba(255,255,255,.08); margin-top: 4px;
      }
      .pp-btn-outline:hover:not(:disabled) { background: rgba(255,255,255,.07); color: ${C.text}; }
      .pp-btn-danger { color: ${C.red}; border-color: rgba(248,113,113,.3); }
      .pp-btn-danger:hover:not(:disabled) { background: rgba(248,113,113,.08); color: ${C.red}; }

      .pp-status {
        display: flex; align-items: center; justify-content: center; gap: 8px;
        padding: 10px 14px; border-radius: 10px;
        fontWeight: 700; font-size: .82rem;
      }
      .pp-status-ok      { background: rgba(52,211,153,.1); border: 1px solid rgba(52,211,153,.25); color: ${C.green}; font-weight: 700; }
      .pp-status-pending { background: rgba(251,191,36,.08); border: 1px solid rgba(251,191,36,.25); color: ${C.orange}; font-weight: 700; }

      .icon-btn {
        width: 36px; height: 36px; border-radius: 9px;
        border: 1px solid rgba(255,255,255,.08);
        background: rgba(255,255,255,.04); color: ${C.muted}; cursor: pointer;
        display: grid; place-items: center; transition: all .18s;
      }
      .icon-btn:hover { background: rgba(255,255,255,.08); color: ${C.text}; }

      .empty-state { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 32px; }
      .empty-icon {
        width: 84px; height: 84px; border-radius: 50%;
        background: rgba(59,130,246,.08); border: 1px solid rgba(59,130,246,.15);
        color: ${C.blue};
        display: grid; place-items: center; margin-bottom: 20px;
      }
      .empty-state h3 { color: #f1f5f9; font-size: 1.1rem; font-weight: 800; margin: 0 0 8px; }
      .empty-state p  { color: ${C.muted}; font-size: .875rem; margin: 0; max-width: 300px; line-height: 1.6; }

      .msg-spinner {
        width: 32px; height: 32px; border-radius: 50%;
        border: 3px solid rgba(59,130,246,.15);
        border-top-color: #3b82f6; animation: spin .8s linear infinite;
      }
      .msg-spinner.small { width: 18px; height: 18px; border-width: 2px; }

      @media (max-width: 1200px) {
        .msg-layout, .msg-layout.show-partner { grid-template-columns: 280px 1fr; }
        .partner-panel { display: none; }
      }
      @media (max-width: 768px) {
        .msg-layout {
          width: calc(100% - 16px);
          grid-template-columns: 1fr !important;
          height: calc(100vh - 96px);
        }
        .msg-sidebar.mobile-hidden { display: none; }
        .msg-chat.mobile-hidden    { display: none; }
        .back-btn { display: grid; }
        .chat-header-actions .icon-btn:nth-child(3) { display: none; }
      }
    `}</style>
  );
}
