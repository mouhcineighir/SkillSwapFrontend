import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';

const NAV = [
  { to: '/admin', end: true, icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>, label: 'Dashboard' },
  { to: '/admin/users', icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>, label: 'Users' },
  { to: '/admin/skills', icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>, label: 'Skills' },
  { to: '/admin/exchanges', icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>, label: 'Exchanges' },
  { to: '/admin/ratings', icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>, label: 'Ratings' },
  { to: '/admin/messages', icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>, label: 'Messages' },
];

const NAV_COLORS = {
  '/admin': '#3b82f6',
  '/admin/users': '#a78bfa',
  '/admin/skills': '#34d399',
  '/admin/exchanges': '#fbbf24',
  '/admin/ratings': '#fb923c',
  '/admin/messages': '#60a5fa',
};

export default function AdminLayout() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try { await api.post('/api/logout'); } catch {}
    logout();
    navigate('/');
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#060c1a', fontFamily: '"DM Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif' }}>
      <style>{`
        @keyframes fadeUp { from { opacity:0; transform:translateY(12px); } to { opacity:1; transform:translateY(0); } }
        .admin-fade { animation: fadeUp .4s ease both; }
        .admin-table-row { transition: background .12s; }
        .admin-table-row:hover { background: rgba(255,255,255,.03); }
        .admin-btn { cursor: pointer; border: none; font-weight: 600; border-radius: 7px; transition: all .15s; font-family: inherit; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #1e2d4a; border-radius: 2px; }
      `}</style>

      <aside style={{ width: 220, flexShrink: 0, background: '#0a0f1e', borderRight: '1px solid #1e2d4a', display: 'flex', flexDirection: 'column', position: 'sticky', top: 0, height: '100vh', overflowY: 'auto' }}>
        <div style={{ padding: '24px 20px 20px', borderBottom: '1px solid #1e2d4a' }}>
          <div style={{ fontSize: '1.1rem', fontWeight: 800, letterSpacing: '-.5px', marginBottom: 6 }}>
            <span style={{ color: '#f1f5f9' }}>Skill</span>
            <span style={{ color: '#3b82f6', textShadow: '0 0 16px rgba(59,130,246,.5)' }}>Swap</span>
          </div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 5, backgroundColor: 'rgba(59,130,246,.1)', border: '1px solid rgba(59,130,246,.2)', borderRadius: 20, padding: '2px 10px' }}>
            <span style={{ width: 5, height: 5, borderRadius: '50%', background: '#3b82f6', display: 'inline-block' }} />
            <span style={{ fontSize: '.65rem', fontWeight: 700, color: '#60a5fa', textTransform: 'uppercase', letterSpacing: '.08em' }}>Admin Panel</span>
          </div>
        </div>

        <nav style={{ flex: 1, padding: '16px 12px', display: 'flex', flexDirection: 'column', gap: 2 }}>
          <div style={{ fontSize: '.65rem', fontWeight: 700, color: '#2d3f5e', textTransform: 'uppercase', letterSpacing: '.1em', padding: '0 6px', marginBottom: 8 }}>Navigation</div>
          {NAV.map((item) => {
            const color = NAV_COLORS[item.to];
            return (
              <NavLink key={item.to} to={item.to} end={item.end}
                style={({ isActive }) => ({ display: 'flex', alignItems: 'center', gap: 10, padding: '9px 13px', borderRadius: 10, textDecoration: 'none', fontSize: '.875rem', fontWeight: isActive ? 600 : 500, transition: 'all .15s', background: isActive ? `${color}15` : 'transparent', color: isActive ? color : '#64748b', border: `1px solid ${isActive ? `${color}30` : 'transparent'}` })}>
                {({ isActive }) => (
                  <>
                    <span style={{ color: isActive ? color : '#475569', flexShrink: 0 }}>{item.icon}</span>
                    {item.label}
                    {isActive && <span style={{ marginLeft: 'auto', width: 5, height: 5, borderRadius: '50%', background: color, flexShrink: 0 }} />}
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        <div style={{ padding: '16px 12px', borderTop: '1px solid #1e2d4a' }}>
          <button onClick={handleLogout} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 10, padding: '9px 13px', borderRadius: 10, cursor: 'pointer', background: 'rgba(248,113,113,.06)', border: '1px solid rgba(248,113,113,.15)', color: '#f87171', fontSize: '.875rem', fontWeight: 500, fontFamily: 'inherit', transition: 'all .15s' }}
            onMouseEnter={e => e.currentTarget.style.background='rgba(248,113,113,.12)'}
            onMouseLeave={e => e.currentTarget.style.background='rgba(248,113,113,.06)'}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
            Logout
          </button>
        </div>
      </aside>

      <main style={{ flex: 1, minWidth: 0, padding: '32px 36px', overflowY: 'auto' }}>
        <Outlet />
      </main>
    </div>
  );
}