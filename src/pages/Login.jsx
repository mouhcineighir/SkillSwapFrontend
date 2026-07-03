import { useState } from 'react';
import { Link, useNavigate, Navigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function Login() {
  const { login, user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  if (user) return <Navigate to="/dashboard" replace />;

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await api.post('/api/login', form);
      login(res.data.token, res.data.user);
      showToast(`Welcome back, ${res.data.user.name.split(' ')[0]}! 👋`, 'success');
      navigate('/dashboard');
    } catch (err) {
      const status = err.response?.status;
      const data = err.response?.data;

      if (status === 422) {
        const messages = data?.errors;
        setError(messages ? Object.values(messages)[0][0] : data?.message || 'Validation failed.');
      } else if (status === 401) {
        setError('Invalid email or password.');
      } else if (status === 429) {
        setError('Too many attempts. Please wait 1 minute and try again.');
      } else if (!err.response) {
        setError('Cannot reach the server. Is your Laravel backend running?');
      } else {
        setError(data?.message || `Error ${status}: Something went wrong.`);
      }
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    width: '100%',
    padding: '12px 14px',
    backgroundColor: '#111827',
    border: '1px solid #1e2d4a',
    borderRadius: '12px',
    color: '#f1f5f9',
    fontSize: '0.92rem',
    outline: 'none',
    transition: 'all 0.25s ease',
  };

  const focusInput = (e) => {
    e.target.style.borderColor = '#3b82f6';
    e.target.style.boxShadow = '0 0 18px rgba(59,130,246,0.28)';
  };

  const blurInput = (e) => {
    e.target.style.borderColor = '#1e2d4a';
    e.target.style.boxShadow = 'none';
  };

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: '#0a0f1e',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    }}>



      <div className="container-fluid">
        <div className="row" style={{ minHeight: '100vh' }}>

          {/* LEFT IMAGE SIDE */}
          <div className="col-lg-6 d-none d-lg-flex" style={{
            position: 'relative',
            backgroundImage: 'url("/loginImage.png")',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            alignItems: 'center',
            padding: '4rem',
            overflow: 'hidden',
          }}>
<div style={{
  position: 'absolute',
  inset: 0,
  background: 'linear-gradient(to right, rgba(5,10,25,0.72), rgba(5,10,25,0.35))',
}} />

            <div style={{
              position: 'relative',
              zIndex: 2,
              maxWidth: '520px',
            }}>
              <div style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                backgroundColor: 'rgba(59,130,246,0.18)',
                border: '1px solid rgba(147,197,253,0.25)',
                borderRadius: '999px',
                padding: '7px 16px',
                marginBottom: '24px',
                color: '#bfdbfe',
                fontSize: '0.8rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
              }}>
                ● Welcome back
              </div>

              <h1 style={{
                color: '#fff',
                fontSize: '3.4rem',
                fontWeight: 900,
                lineHeight: 1.08,
                marginBottom: '22px',
                letterSpacing: '-1.5px',
              }}>
                Continue your learning journey.
              </h1>

              <p style={{
                color: '#dbeafe',
                fontSize: '1.1rem',
                lineHeight: 1.8,
                marginBottom: '30px',
              }}>
                Log in, find compatible learners, exchange skills, and keep growing with real people.
              </p>

              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                {['Free forever', 'Real people', 'Smart matching'].map((item) => (
                  <span key={item} style={{
                    background: 'rgba(255,255,255,0.12)',
                    border: '1px solid rgba(255,255,255,0.18)',
                    color: '#fff',
                    padding: '8px 14px',
                    borderRadius: '999px',
                    fontSize: '0.85rem',
                    backdropFilter: 'blur(10px)',
                  }}>
                    ✓ {item}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT FORM SIDE */}
          <div className="col-lg-6 d-flex justify-content-center align-items-center px-3 py-5" style={{
            background: 'radial-gradient(circle at top, rgba(59,130,246,0.13), transparent 45%), #0a0f1e',
          }}>
            <div style={{ width: '100%', maxWidth: '430px' }}>

              <div style={{
                backgroundColor: 'rgba(13,21,38,0.84)',
                border: '1px solid rgba(59,130,246,0.22)',
                borderRadius: '24px',
                padding: '2.5rem',
                backdropFilter: 'blur(16px)',
                boxShadow: '0 0 60px rgba(59,130,246,0.15), 0 30px 80px rgba(0,0,0,0.35)',
              }}>

                <div style={{ marginBottom: '28px' }}>
                  <div style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    backgroundColor: 'rgba(59,130,246,0.1)',
                    border: '1px solid rgba(59,130,246,0.2)',
                    borderRadius: '20px',
                    padding: '5px 13px',
                    marginBottom: '16px',
                  }}>
                    <div style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#3b82f6' }} />
                    <span style={{
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      color: '#60a5fa',
                      letterSpacing: '0.06em',
                      textTransform: 'uppercase',
                    }}>
                      Welcome back
                    </span>
                  </div>

                  <h2 style={{
                    fontWeight: 850,
                    color: '#f1f5f9',
                    fontSize: '1.75rem',
                    marginBottom: '8px',
                    letterSpacing: '-0.7px',
                  }}>
                    Log in to SkillSwap
                  </h2>

                  <p style={{ color: '#64748b', fontSize: '0.92rem', margin: 0 }}>
                    Don&apos;t have an account?{' '}
                    <Link to="/register" style={{ color: '#3b82f6', fontWeight: 600, textDecoration: 'none' }}>
                      Sign up free
                    </Link>
                  </p>
                </div>

                {error && (
                  <div style={{
                    backgroundColor: 'rgba(239,68,68,0.1)',
                    color: '#f87171',
                    border: '1px solid rgba(239,68,68,0.2)',
                    borderRadius: '12px',
                    padding: '12px 16px',
                    fontSize: '0.875rem',
                    marginBottom: '20px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                  }}>
                    <span>⚠</span>
                    <span>{error}</span>
                  </div>
                )}

                <form onSubmit={handleSubmit}>

                  <div style={{ marginBottom: '18px' }}>
                    <label style={{
                      fontSize: '0.8rem',
                      fontWeight: 700,
                      color: '#94a3b8',
                      display: 'block',
                      marginBottom: '8px',
                      letterSpacing: '0.04em',
                    }}>
                      EMAIL ADDRESS
                    </label>

                    <input
                      type="email"
                      name="email"
                      placeholder="you@example.com"
                      value={form.email}
                      onChange={handleChange}
                      required
                      style={inputStyle}
                      onFocus={focusInput}
                      onBlur={blurInput}
                    />
                  </div>

                  <div style={{ marginBottom: '26px' }}>
                    <label style={{
                      fontSize: '0.8rem',
                      fontWeight: 700,
                      color: '#94a3b8',
                      display: 'block',
                      marginBottom: '8px',
                      letterSpacing: '0.04em',
                    }}>
                      PASSWORD
                    </label>

                    <div style={{ position: 'relative' }}>
                      <input
                        type={showPassword ? 'text' : 'password'}
                        name="password"
                        placeholder="••••••••"
                        value={form.password}
                        onChange={handleChange}
                        required
                        style={{ ...inputStyle, paddingRight: '52px' }}
                        onFocus={focusInput}
                        onBlur={blurInput}
                      />

                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        style={{
                          position: 'absolute',
                          right: '12px',
                          top: '50%',
                          transform: 'translateY(-50%)',
                          background: 'none',
                          border: 'none',
                          color: '#64748b',
                          cursor: 'pointer',
                          fontSize: '12px',
                          fontWeight: 600,
                        }}
                      >
                        {showPassword ? 'Hide' : 'Show'}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    style={{
                      width: '100%',
                      padding: '13px',
                      background: loading
                        ? '#1d4ed8'
                        : 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
                      color: '#fff',
                      border: 'none',
                      borderRadius: '12px',
                      fontWeight: 800,
                      fontSize: '0.96rem',
                      cursor: loading ? 'not-allowed' : 'pointer',
                      transition: 'all 0.25s ease',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                      boxShadow: '0 18px 38px rgba(37,99,235,0.35)',
                    }}
                    onMouseEnter={(e) => {
                      if (!loading) {
                        e.currentTarget.style.transform = 'translateY(-2px)';
                        e.currentTarget.style.boxShadow = '0 22px 45px rgba(37,99,235,0.5)';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (!loading) {
                        e.currentTarget.style.transform = 'translateY(0)';
                        e.currentTarget.style.boxShadow = '0 18px 38px rgba(37,99,235,0.35)';
                      }
                    }}
                  >
                    {loading && <span className="spinner-border spinner-border-sm" />}
                    {loading ? 'Logging in...' : 'Log in →'}
                  </button>

                </form>
              </div>

              <p style={{
                textAlign: 'center',
                marginTop: '18px',
                fontSize: '0.8rem',
                color: '#334155',
              }}>
                Free forever · No credit card required
              </p>

            </div>
          </div>

        </div>
      </div>
    </div>
  );
}