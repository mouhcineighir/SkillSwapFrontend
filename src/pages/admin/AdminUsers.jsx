import { useEffect, useState } from 'react';
import api from '../../api/axios';

function Avatar({ name, size = 34 }) {
  const colors = ['#3b82f6','#a78bfa','#34d399','#fbbf24','#f87171','#60a5fa'];
  const color = colors[(name?.charCodeAt(0) || 0) % colors.length];
  return (
    <div style={{ width: size, height: size, borderRadius: '50%', background: `${color}20`, color, fontWeight: 700, fontSize: '.8rem', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, border: `1px solid ${color}30` }}>
      {name?.[0]?.toUpperCase()}
    </div>
  );
}

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [actionId, setActionId] = useState(null);

  const load = () => {
    setLoading(true);
    api.get('/api/admin/users')
      .then(res => setUsers(res.data.data || res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { document.title = 'Admin — Users'; load(); }, []);

  const ban = async (id) => {
    setActionId(id);
    try { await api.post(`/api/admin/users/${id}/ban`); load(); } catch(e) { console.error(e); }
    finally { setActionId(null); }
  };

  const unban = async (id) => {
    setActionId(id);
    try { await api.post(`/api/admin/users/${id}/unban`); load(); } catch(e) { console.error(e); }
    finally { setActionId(null); }
  };

  const remove = async (id) => {
    if (!window.confirm('Delete this user permanently?')) return;
    setActionId(id);
    try { await api.delete(`/api/admin/users/${id}`); load(); } catch(e) { console.error(e); }
    finally { setActionId(null); }
  };

  const filtered = users.filter(u =>
    u.name?.toLowerCase().includes(search.toLowerCase()) ||
    u.email?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="admin-fade">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#f1f5f9', margin: '0 0 4px', letterSpacing: '-.5px' }}>Users</h1>
          <p style={{ color: '#475569', fontSize: '.875rem', margin: 0 }}>{users.length} registered users</p>
        </div>
        <div style={{ position: 'relative' }}>
          <svg style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#475569', pointerEvents: 'none' }} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search users…" style={{ background: 'rgba(255,255,255,.04)', border: '1px solid rgba(255,255,255,.1)', borderRadius: 10, padding: '9px 14px 9px 36px', color: '#e2e8f0', fontSize: '.875rem', outline: 'none', width: 240, fontFamily: 'inherit' }} />
        </div>
      </div>

      {loading ? (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '40vh', flexDirection: 'column', gap: 12 }}>
          <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
          <div style={{ width: 28, height: 28, border: '2px solid #1e2d4a', borderTopColor: '#a78bfa', borderRadius: '50%', animation: 'spin .8s linear infinite' }} />
        </div>
      ) : (
        <div style={{ background: 'rgba(255,255,255,.025)', border: '1px solid rgba(255,255,255,.06)', borderRadius: 16, overflow: 'hidden' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 2fr 80px 90px 120px 150px', padding: '12px 20px', borderBottom: '1px solid rgba(255,255,255,.06)', background: 'rgba(255,255,255,.02)' }}>
            {['User','Email','Admin','Status','Joined','Actions'].map(h => (
              <div key={h} style={{ fontSize: '.68rem', fontWeight: 700, color: '#2d3f5e', textTransform: 'uppercase', letterSpacing: '.08em' }}>{h}</div>
            ))}
          </div>

          {filtered.length === 0 ? (
            <div style={{ padding: '48px 20px', textAlign: 'center', color: '#3f5068', fontSize: '.875rem' }}>No users found.</div>
          ) : filtered.map(u => (
            <div key={u.id} className="admin-table-row" style={{ display: 'grid', gridTemplateColumns: '2fr 2fr 80px 90px 120px 150px', padding: '14px 20px', borderBottom: '1px solid rgba(255,255,255,.04)', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                <Avatar name={u.name} />
                <span style={{ fontWeight: 600, color: '#e2e8f0', fontSize: '.875rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{u.name}</span>
              </div>
              <div style={{ color: '#64748b', fontSize: '.82rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{u.email}</div>
              <div>
                {u.is_admin
                  ? <span style={{ fontSize: '.68rem', fontWeight: 700, color: '#3b82f6', background: 'rgba(59,130,246,.1)', border: '1px solid rgba(59,130,246,.2)', padding: '2px 8px', borderRadius: 20 }}>Admin</span>
                  : <span style={{ color: '#2d3f5e' }}>—</span>}
              </div>
              <div>
                {(() => {
                  const banned = u.is_banned;
                  return (
                    <span style={{ fontSize: '.68rem', fontWeight: 700, color: banned ? '#f87171' : '#34d399', background: banned ? 'rgba(239,68,68,.1)' : 'rgba(52,211,153,.1)', border: `1px solid ${banned ? 'rgba(239,68,68,.2)' : 'rgba(52,211,153,.2)'}`, padding: '3px 9px', borderRadius: 20, display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                      <span style={{ width: 5, height: 5, borderRadius: '50%', background: banned ? '#f87171' : '#34d399' }} />
                      {banned ? 'Banned' : 'Active'}
                    </span>
                  );
                })()}
              </div>
              <div style={{ color: '#475569', fontSize: '.8rem' }}>{new Date(u.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</div>
              <div style={{ display: 'flex', gap: 6 }}>
                {!u.is_admin && (
                  <>
                    {u.is_banned
                      ? <button disabled={actionId===u.id} onClick={() => unban(u.id)} className="admin-btn" style={{ fontSize: '.72rem', padding: '5px 11px', background: 'rgba(52,211,153,.08)', border: '1px solid rgba(52,211,153,.2)', color: '#34d399' }}>Unban</button>
                      : <button disabled={actionId===u.id} onClick={() => ban(u.id)} className="admin-btn" style={{ fontSize: '.72rem', padding: '5px 11px', background: 'rgba(245,158,11,.08)', border: '1px solid rgba(245,158,11,.2)', color: '#fbbf24' }}>Ban</button>
                    }
                    <button disabled={actionId===u.id} onClick={() => remove(u.id)} className="admin-btn" style={{ fontSize: '.72rem', padding: '5px 11px', background: 'rgba(239,68,68,.08)', border: '1px solid rgba(239,68,68,.2)', color: '#f87171' }}>Delete</button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}