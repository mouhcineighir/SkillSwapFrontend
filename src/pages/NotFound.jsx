import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div style={{
      minHeight: '100vh', backgroundColor: '#f8fafc',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}>
      <div style={{ textAlign: 'center', maxWidth: '400px', padding: '24px' }}>
        <div style={{
          fontSize: '5rem', fontWeight: 800, color: '#185FA5',
          lineHeight: 1, marginBottom: '16px',
        }}>
          404
        </div>
        <h2 style={{ fontWeight: 700, color: '#0f172a', marginBottom: '10px' }}>
          Page not found
        </h2>
        <p style={{ color: '#64748b', fontSize: '0.95rem', marginBottom: '28px', lineHeight: 1.6 }}>
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="d-flex gap-3 justify-content-center">
          <Link to="/" style={{
            backgroundColor: '#185FA5', color: '#fff',
            borderRadius: '8px', padding: '10px 22px',
            fontSize: '0.875rem', fontWeight: 600,
            textDecoration: 'none', border: 'none',
          }}>
            Go home
          </Link>
          <Link to="/browse" style={{
            backgroundColor: '#fff', color: '#185FA5',
            borderRadius: '8px', padding: '10px 22px',
            fontSize: '0.875rem', fontWeight: 500,
            textDecoration: 'none', border: '1px solid #e2e8f0',
          }}>
            Browse members
          </Link>
        </div>
      </div>
    </div>
  );
}