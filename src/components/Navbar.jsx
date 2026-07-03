import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { useState, useEffect } from 'react';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [showNotif, setShowNotif] = useState(false);

  const pendingCount = 0; // Will be updated per page

  useEffect(() => {
    const h = () => setShowNotif(false);
    document.addEventListener('click', h);
    return () => document.removeEventListener('click', h);
  }, []);

  const handleLogout = async () => {
    try { await api.post('/api/logout'); } catch {}
    finally { logout(); navigate('/'); }
  };

  const isActive = (path) => location.pathname === path;
  const firstName = user?.name?.split(' ')[0] || '';

  const linkStyle = (path) => ({
    display: 'flex', alignItems: 'center', gap: '6px',
    color: isActive(path) ? '#3b82f6' : '#64748b',
    fontWeight: isActive(path) ? 600 : 500,
    fontSize: '0.875rem',
    padding: '7px 12px', borderRadius: '9px',
    textDecoration: 'none', transition: 'all 0.2s',
    backgroundColor: isActive(path) ? 'rgba(59,130,246,0.12)' : 'transparent',
    boxShadow: isActive(path) ? '0 0 16px rgba(59,130,246,0.15)' : 'none',
  });

  return (
    <nav style={{
      position: 'sticky', top: 0, zIndex: 200,
      backgroundColor: 'rgba(5,8,22,0.85)',
      backdropFilter: 'blur(20px)',
      WebkitBackdropFilter: 'blur(20px)',
      borderBottom: '1px solid rgba(255,255,255,0.06)',
    }}>
      <style>{`
        .nb-link:hover { color: #f1f5f9 !important; background: rgba(255,255,255,0.06) !important; }
        .nb-logout:hover { color: #f87171 !important; border-color: rgba(248,113,113,0.3) !important; background: rgba(248,113,113,0.08) !important; }
      `}</style>

      <div className="container d-flex justify-content-between align-items-center py-2"
        style={{ maxWidth: '1220px' }}>

        {/* Logo */}
        <Link to="/" style={{ textDecoration: 'none', fontSize: '1.2rem', fontWeight: 800, letterSpacing: '-0.5px' }}>
          <span style={{ color: '#f1f5f9' }}>Skill</span>
          <span style={{ color: '#3b82f6', textShadow: '0 0 16px rgba(59,130,246,0.6)' }}>Swap</span>
        </Link>

        {/* Nav links */}
        {user ? (
          <div className="d-none d-md-flex align-items-center gap-1">
            <Link to="/browse"     className="nb-link" style={linkStyle('/browse')}>Browse</Link>
            <Link to="/dashboard"  className="nb-link" style={linkStyle('/dashboard')}>Dashboard</Link>
            <Link to="/messages"   className="nb-link" style={linkStyle('/messages')}>Messages</Link>
            <Link to="/profile/me" className="nb-link" style={linkStyle('/profile/me')}>Profile</Link>
          </div>
        ) : (
          <div className="d-none d-md-flex align-items-center gap-1">
            {[['Home', '/'], ['Browse', '/browse']].map(([label, href]) => (
              <Link key={href} to={href} className="nb-link" style={linkStyle(href)}>{label}</Link>
            ))}
          </div>
        )}

        {/* Right side */}
        <div className="d-flex align-items-center gap-2">
          {user ? (
            <>
              {/* Bell */}
              

              {/* User avatar */}
              <Link to="/profile/me" style={{ display: 'inline-flex', textDecoration: 'none' }} title="My profile">
                <div style={{
                  width: '26px', height: '26px', borderRadius: '8px',
                  overflow: 'hidden',
                  background: 'linear-gradient(135deg, #3b82f6, #a78bfa)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '11px', fontWeight: 700, color: '#fff',
                  border: isActive('/profile/me')
                    ? '1px solid rgba(59,130,246,0.6)'
                    : '1px solid rgba(255,255,255,0.08)',
                  boxShadow: isActive('/profile/me') ? '0 0 12px rgba(59,130,246,0.35)' : 'none',
                  cursor: 'pointer', transition: 'all 0.2s',
                  position: 'relative',
                }}>
                  <span>{user?.name?.[0]?.toUpperCase()}</span>
                  {user?.avatar_url && (
                    <img
                      src={user.avatar_url}
                      alt={user?.name || 'Profile'}
                      style={{
                        position: 'absolute', inset: 0, width: '100%', height: '100%',
                        objectFit: 'cover', zIndex: 1
                      }}
                      onError={(e) => { e.currentTarget.style.display = 'none'; }}
                    />
                  )}
                </div>
              </Link>


              {/* Logout */}
              <button onClick={handleLogout} className="nb-logout"
                style={{
                  display: 'flex', alignItems: 'center', gap: '5px',
                  backgroundColor: 'transparent',
                  border: '1px solid rgba(255,255,255,0.08)',
                  borderRadius: '10px', padding: '7px 12px',
                  color: '#64748b', cursor: 'pointer',
                  fontSize: '0.8rem', transition: 'all 0.15s',
                }}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                  <polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
                </svg>
                <span className="d-none d-md-inline">Log out</span>
              </button>
            </>
          ) : (
            <>
              <Link to="/login" style={{
                color: '#94a3b8', fontSize: '0.875rem', fontWeight: 500,
                padding: '7px 16px', borderRadius: '8px', textDecoration: 'none',
                border: '1px solid #1e2d4a', transition: 'all 0.15s',
              }}
              onMouseEnter={(e) => { e.currentTarget.style.color = '#f1f5f9'; e.currentTarget.style.borderColor = '#2d3f5e'; }}
              onMouseLeave={(e) => { e.currentTarget.style.color = '#94a3b8'; e.currentTarget.style.borderColor = '#1e2d4a'; }}>
                Log in
              </Link>
              <Link to="/register" style={{
                background: 'linear-gradient(135deg, #3b82f6, #2563eb)',
                color: '#fff', fontSize: '0.875rem', fontWeight: 600,
                padding: '7px 18px', borderRadius: '8px', textDecoration: 'none',
                boxShadow: '0 0 20px rgba(59,130,246,0.35)', transition: 'all 0.2s',
              }}
              onMouseEnter={(e) => { e.currentTarget.style.boxShadow = '0 0 32px rgba(59,130,246,0.55)'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.boxShadow = '0 0 20px rgba(59,130,246,0.35)'; e.currentTarget.style.transform = 'translateY(0)'; }}>
                Get started
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}