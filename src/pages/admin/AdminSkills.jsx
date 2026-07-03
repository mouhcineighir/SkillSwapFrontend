import { useEffect, useState } from 'react';
import api from '../../api/axios';

const CAT_COLORS = {
  Programming: { c: '#60a5fa', bg: 'rgba(59,130,246,.1)',  b: 'rgba(59,130,246,.2)' },
  Design:      { c: '#a78bfa', bg: 'rgba(139,92,246,.1)', b: 'rgba(139,92,246,.2)' },
  Data:        { c: '#34d399', bg: 'rgba(52,211,153,.1)',  b: 'rgba(52,211,153,.2)' },
  Languages:   { c: '#fbbf24', bg: 'rgba(245,158,11,.1)',  b: 'rgba(245,158,11,.2)' },
};
const catStyle = cat => CAT_COLORS[cat] || { c: '#94a3b8', bg: 'rgba(148,163,184,.1)', b: 'rgba(148,163,184,.2)' };

export default function AdminSkills() {
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ name: '', category: '' });
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');

  const load = () => {
    api.get('/api/admin/skills').then(res => setSkills(res.data)).catch(console.error).finally(() => setLoading(false));
  };
  useEffect(() => { document.title = 'Admin — Skills'; load(); }, []);

  const submit = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      if (editing) { await api.put(`/api/admin/skills/${editing}`, form); setEditing(null); }
      else { await api.post('/api/admin/skills', form); }
      setForm({ name: '', category: '' }); load();
    } catch(err) { console.error(err); } finally { setSaving(false); }
  };

  const startEdit = s => { setEditing(s.id); setForm({ name: s.name, category: s.category }); };
  const cancelEdit = () => { setEditing(null); setForm({ name: '', category: '' }); };
  const remove = async id => {
    if (!window.confirm('Delete this skill?')) return;
    try { await api.delete(`/api/admin/skills/${id}`); load(); } catch(e) { console.error(e); }
  };

  const filtered = skills.filter(s => s.name?.toLowerCase().includes(search.toLowerCase()) || s.category?.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="admin-fade">
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#f1f5f9', margin: '0 0 4px', letterSpacing: '-.5px' }}>Skills</h1>
        <p style={{ color: '#475569', fontSize: '.875rem', margin: 0 }}>{skills.length} skills in the platform</p>
      </div>

      <div style={{ background: 'rgba(255,255,255,.025)', border: `1px solid ${editing ? 'rgba(59,130,246,.25)' : 'rgba(255,255,255,.07)'}`, borderRadius: 16, padding: '20px 24px', marginBottom: 24 }}>
        <h2 style={{ fontSize: '.9rem', fontWeight: 700, color: '#f1f5f9', margin: '0 0 16px' }}>
          {editing ? '✏️ Editing skill' : '➕ Add new skill'}
        </h2>
        <form onSubmit={submit} style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <div style={{ flex: '1 1 200px' }}>
            <label style={{ display: 'block', fontSize: '.72rem', fontWeight: 600, color: '#475569', textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 6 }}>Skill Name</label>
            <input value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="e.g. React" required
              style={{ width: '100%', background: 'rgba(255,255,255,.04)', border: '1px solid rgba(255,255,255,.1)', borderRadius: 9, padding: '9px 13px', color: '#e2e8f0', fontSize: '.875rem', outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box' }} />
          </div>
          <div style={{ flex: '1 1 200px' }}>
            <label style={{ display: 'block', fontSize: '.72rem', fontWeight: 600, color: '#475569', textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 6 }}>Category</label>
            <select value={form.category} onChange={e => setForm({...form, category: e.target.value})} required
              style={{ width: '100%', background: '#0d1526', border: '1px solid rgba(255,255,255,.1)', borderRadius: 9, padding: '9px 13px', color: '#e2e8f0', fontSize: '.875rem', outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box' }}>
              <option value="">Select category…</option>
              <option value="Programming">Programming</option>
              <option value="Design">Design</option>
              <option value="Data">Data</option>
              <option value="Languages">Languages</option>
              <option value="Other">Other</option>
            </select>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="submit" disabled={saving} className="admin-btn" style={{ padding: '9px 20px', fontSize: '.875rem', background: editing ? 'linear-gradient(135deg,#3b82f6,#2563eb)' : 'linear-gradient(135deg,#059669,#34d399)', color: '#fff' }}>
              {saving ? '…' : editing ? 'Update' : 'Add Skill'}
            </button>
            {editing && <button type="button" onClick={cancelEdit} className="admin-btn" style={{ padding: '9px 16px', fontSize: '.875rem', background: 'rgba(255,255,255,.05)', border: '1px solid rgba(255,255,255,.1)', color: '#94a3b8' }}>Cancel</button>}
          </div>
        </form>
      </div>

      <div style={{ position: 'relative', marginBottom: 16, width: 280 }}>
        <svg style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#475569', pointerEvents: 'none' }} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search skills…" style={{ width: '100%', background: 'rgba(255,255,255,.04)', border: '1px solid rgba(255,255,255,.1)', borderRadius: 10, padding: '8px 14px 8px 36px', color: '#e2e8f0', fontSize: '.875rem', outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box' }} />
      </div>

      {loading ? (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '30vh' }}>
          <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
          <div style={{ width: 28, height: 28, border: '2px solid #1e2d4a', borderTopColor: '#34d399', borderRadius: '50%', animation: 'spin .8s linear infinite' }} />
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 12 }}>
          {filtered.map(s => {
            const cs = catStyle(s.category);
            return (
              <div key={s.id} style={{ background: 'rgba(255,255,255,.025)', border: '1px solid rgba(255,255,255,.06)', borderRadius: 14, padding: '16px 18px', transition: 'transform .15s, border-color .15s' }}
                onMouseEnter={e => { e.currentTarget.style.transform='translateY(-2px)'; e.currentTarget.style.borderColor='rgba(255,255,255,.12)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform=''; e.currentTarget.style.borderColor='rgba(255,255,255,.06)'; }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                  <div>
                    <div style={{ fontWeight: 700, color: '#e2e8f0', fontSize: '.925rem', marginBottom: 6 }}>{s.name}</div>
                    <span style={{ fontSize: '.68rem', fontWeight: 600, color: cs.c, background: cs.bg, border: `1px solid ${cs.b}`, padding: '2px 9px', borderRadius: 20 }}>{s.category}</span>
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button onClick={() => startEdit(s)} className="admin-btn" style={{ width: 28, height: 28, padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(59,130,246,.08)', border: '1px solid rgba(59,130,246,.2)', color: '#60a5fa' }}>✏️</button>
                    <button onClick={() => remove(s.id)} className="admin-btn" style={{ width: 28, height: 28, padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(239,68,68,.08)', border: '1px solid rgba(239,68,68,.2)', color: '#f87171' }}>🗑</button>
                  </div>
                </div>
                <div style={{ fontSize: '.75rem', color: '#3f5068' }}>👥 {s.user_skills_count ?? 0} users</div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}