import { useEffect, useState } from 'react';
import api from '../../api/axios';

const STATUS_STYLE = {
  pending:  { color: '#fbbf24', bg: 'rgba(245,158,11,.1)',  border: 'rgba(245,158,11,.2)'  },
  accepted: { color: '#34d399', bg: 'rgba(52,211,153,.1)',  border: 'rgba(52,211,153,.2)'  },
  rejected: { color: '#f87171', bg: 'rgba(239,68,68,.1)',   border: 'rgba(239,68,68,.2)'   },
};

function Avatar({ name }) {
  const colors = ['#3b82f6','#a78bfa','#34d399','#fbbf24','#f87171','#60a5fa'];
  const color = colors[(name?.charCodeAt(0) || 0) % colors.length];
  return (
    <div style={{ width: 28, height: 28, borderRadius: '50%', background: `${color}20`, color, fontWeight: 700, fontSize: '.72rem', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, border: `1px solid ${color}30` }}>
      {name?.[0]?.toUpperCase()}
    </div>
  );
}

export default function AdminExchanges() {
  const [exchanges, setExchanges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [actionId, setActionId] = useState(null);

  const load = () => {
    setLoading(true);
    api.get(`/api/admin/exchanges${filter ? `?status=${filter}` : ''}`)
      .then(res => setExchanges(res.data.data || res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  };
  useEffect(() => { document.title = 'Admin — Exchanges'; load(); }, [filter]);

  const remove = async id => {
    if (!window.confirm('Delete this exchange?')) return;
    setActionId(id);
    try { await api.delete(`/api/admin/exchanges/${id}`); load(); } catch(e) { console.error(e); } finally { setActionId(null); }
  };

  const FILTERS = [{ val: '', label: 'All' }, { val: 'pending', label: 'Pending' }, { val: 'accepted', label: 'Accepted' }, { val: 'rejected', label: 'Rejected' }];
  const counts = { '': exchanges.length, pending: exchanges.filter(e=>e.status==='pending').length, accepted: exchanges.filter(e=>e.status==='accepted').length, rejected: exchanges.filter(e=>e.status==='rejected').length };

  return (
    <div className="admin-fade">
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#f1f5f9', margin: '0 0 4px', letterSpacing: '-.5px' }}>Exchanges</h1>
        <p style={{ color: '#475569', fontSize: '.875rem', margin: 0 }}>All skill exchange requests between users</p>
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
        {FILTERS.map(f => {
          const active = filter === f.val;
          const s = f.val ? STATUS_STYLE[f.val] : { color: '#3b82f6', bg: 'rgba(59,130,246,.08)', border: 'rgba(59,130,246,.2)' };
          return (
            <button key={f.val} onClick={() => setFilter(f.val)} className="admin-btn" style={{ padding: '7px 16px', fontSize: '.8rem', background: active ? s.bg : 'rgba(255,255,255,.04)', border: `1px solid ${active ? s.border : 'rgba(255,255,255,.08)'}`, color: active ? s.color : '#64748b' }}>
              {f.label} <span style={{ marginLeft: 4, opacity: .6 }}>({counts[f.val]})</span>
            </button>
          );
        })}
      </div>

      {loading ? (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '40vh' }}>
          <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
          <div style={{ width: 28, height: 28, border: '2px solid #1e2d4a', borderTopColor: '#fbbf24', borderRadius: '50%', animation: 'spin .8s linear infinite' }} />
        </div>
      ) : (
        <div style={{ background: 'rgba(255,255,255,.025)', border: '1px solid rgba(255,255,255,.06)', borderRadius: 16, overflow: 'hidden' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1.5fr 100px 2fr 110px 60px', padding: '12px 20px', borderBottom: '1px solid rgba(255,255,255,.06)', background: 'rgba(255,255,255,.02)' }}>
            {['From','To','Status','Message','Date','Del'].map(h => (
              <div key={h} style={{ fontSize: '.68rem', fontWeight: 700, color: '#2d3f5e', textTransform: 'uppercase', letterSpacing: '.08em' }}>{h}</div>
            ))}
          </div>
          {exchanges.length === 0 ? (
            <div style={{ padding: '48px 20px', textAlign: 'center', color: '#3f5068', fontSize: '.875rem' }}>No exchanges found.</div>
          ) : exchanges.map(ex => {
            const st = STATUS_STYLE[ex.status] || STATUS_STYLE.pending;
            return (
              <div key={ex.id} className="admin-table-row" style={{ display: 'grid', gridTemplateColumns: '1.5fr 1.5fr 100px 2fr 110px 60px', padding: '13px 20px', borderBottom: '1px solid rgba(255,255,255,.04)', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                  <Avatar name={ex.sender?.name} />
                  <span style={{ fontSize: '.875rem', color: '#e2e8f0', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{ex.sender?.name}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                  <Avatar name={ex.receiver?.name} />
                  <span style={{ fontSize: '.875rem', color: '#e2e8f0', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{ex.receiver?.name}</span>
                </div>
                <div><span style={{ fontSize: '.7rem', fontWeight: 700, color: st.color, background: st.bg, border: `1px solid ${st.border}`, padding: '3px 9px', borderRadius: 20 }}>{ex.status}</span></div>
                <div style={{ fontSize: '.8rem', color: '#475569', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{ex.message || '—'}</div>
                <div style={{ fontSize: '.78rem', color: '#475569' }}>{new Date(ex.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</div>
                <div>
                  <button disabled={actionId===ex.id} onClick={() => remove(ex.id)} className="admin-btn" style={{ width: 28, height: 28, padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(239,68,68,.08)', border: '1px solid rgba(239,68,68,.2)', color: '#f87171' }}>🗑</button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}