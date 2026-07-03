import { useState } from 'react';
import { Link, useNavigate, Navigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

function PasswordStrengthBar({ password }) {
  const getStrength = (pwd) => {
    if (!pwd) return { score: 0, label: '', color: '' };

    let score = 0;

    if (pwd.length >= 8) score++;
    if (pwd.length >= 12) score++;
    if (/[A-Z]/.test(pwd)) score++;
    if (/[0-9]/.test(pwd)) score++;
    if (/[^A-Za-z0-9]/.test(pwd)) score++;

    if (score <= 1) return { score, label: 'Weak', color: '#f87171' };
    if (score <= 3) return { score, label: 'Medium', color: '#fbbf24' };

    return { score, label: 'Strong', color: '#34d399' };
  };

  const { score, label, color } = getStrength(password);

  if (!password) return null;

  return (
    <div style={{ marginTop: '8px' }}>
      <div style={{ display: 'flex', gap: '4px', marginBottom: '5px' }}>
        {[1, 2, 3, 4, 5].map((i) => (
          <div
            key={i}
            style={{
              flex: 1,
              height: '3px',
              borderRadius: '2px',
              backgroundColor: i <= score ? color : '#1e2d4a',
            }}
          />
        ))}
      </div>

      <span style={{
        fontSize: '0.75rem',
        color,
        fontWeight: 600,
      }}>
        {label} password
      </span>
    </div>
  );
}

export default function Register() {
  const { login, user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    password_confirmation: '',
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  if (user) return <Navigate to="/dashboard" replace />;
  
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });

    setErrors({
      ...errors,
      [e.target.name]: null,
      general: null,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setErrors({});
    setLoading(true);

    try {
      const res = await api.post('/api/register', form);

      login(res.data.token, res.data.user);

      showToast('Account created successfully! Welcome 🎉', 'success');

      navigate('/dashboard');

    } catch (err) {

      if (err.response?.status === 422) {
        setErrors(err.response.data.errors || {});
      } else {
        setErrors({
          general:
            err.response?.data?.message ||
            'Something went wrong. Please try again.',
        });
      }

    } finally {
      setLoading(false);
    }
  };

  const passwordsMatch =
    form.password_confirmation &&
    form.password === form.password_confirmation;

  const passwordsMismatch =
    form.password_confirmation &&
    form.password !== form.password_confirmation;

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
      fontFamily:
        '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    }}>

      {/* TOP BAR */}
      

      <div className="container-fluid">
        <div className="row" style={{ minHeight: '100vh' }}>

          {/* LEFT SIDE */}
          <div
            className="col-lg-6 d-none d-lg-flex"
            style={{
              position: 'relative',
              backgroundImage: 'url("/registerImage1.png")',
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              alignItems: 'center',
              padding: '4rem',
              overflow: 'hidden',
            }}
          >

            {/* DARK OVERLAY */}
            <div style={{
              position: 'absolute',
              inset: 0,
              background:
                'linear-gradient(to right, rgba(5,10,25,0.72), rgba(5,10,25,0.35))',
            }} />

            {/* CONTENT */}
            <div style={{
              position: 'relative',
              zIndex: 2,
              maxWidth: '520px',
            }}>

              <div style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                backgroundColor: 'rgba(255,255,255,0.1)',
                border: '1px solid rgba(255,255,255,0.15)',
                borderRadius: '999px',
                padding: '7px 16px',
                marginBottom: '24px',
                color: '#fff',
                fontSize: '0.8rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
              }}>
                ● Join SkillSwap
              </div>

              <h1 style={{
                color: '#fff',
                fontSize: '3.3rem',
                fontWeight: 900,
                lineHeight: 1.08,
                marginBottom: '22px',
                letterSpacing: '-1.5px',
              }}>
                Start exchanging skills today.
              </h1>

              <p style={{
                color: '#dbeafe',
                fontSize: '1.08rem',
                lineHeight: 1.8,
                marginBottom: '30px',
              }}>
                Teach what you know, learn what you need, and connect with motivated learners around the world.
              </p>

              <div style={{
                display: 'flex',
                gap: '12px',
                flexWrap: 'wrap',
              }}>
                {[
                  'Free forever',
                  'Real people',
                  'Skill matching',
                ].map((item) => (
                  <span
                    key={item}
                    style={{
                      background: 'rgba(255,255,255,0.12)',
                      border: '1px solid rgba(255,255,255,0.18)',
                      color: '#fff',
                      padding: '8px 14px',
                      borderRadius: '999px',
                      fontSize: '0.85rem',
                      backdropFilter: 'blur(10px)',
                    }}
                  >
                    ✓ {item}
                  </span>
                ))}
              </div>

            </div>
          </div>

          {/* RIGHT SIDE */}
          <div
            className="col-lg-6 d-flex justify-content-center align-items-center px-3 py-5"
            style={{
              background:
                'radial-gradient(circle at top, rgba(59,130,246,0.12), transparent 45%), #0a0f1e',
            }}
          >

            <div style={{ width: '100%', maxWidth: '450px' }}>

              {/* CARD */}
              <div style={{
                backgroundColor: 'rgba(13,21,38,0.84)',
                border: '1px solid rgba(59,130,246,0.22)',
                borderRadius: '24px',
                padding: '2.5rem',
                backdropFilter: 'blur(16px)',
                boxShadow:
                  '0 0 60px rgba(59,130,246,0.15), 0 30px 80px rgba(0,0,0,0.35)',
              }}>

                {/* HEADER */}
                <div style={{ marginBottom: '28px' }}>

                  <div style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    backgroundColor: 'rgba(52,211,153,0.1)',
                    border: '1px solid rgba(52,211,153,0.2)',
                    borderRadius: '20px',
                    padding: '5px 13px',
                    marginBottom: '16px',
                  }}>
                    <div style={{
                      width: '6px',
                      height: '6px',
                      borderRadius: '50%',
                      backgroundColor: '#34d399',
                    }} />

                    <span style={{
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      color: '#34d399',
                      letterSpacing: '0.06em',
                      textTransform: 'uppercase',
                    }}>
                      Free forever
                    </span>
                  </div>

                  <h2 style={{
                    fontWeight: 850,
                    color: '#f1f5f9',
                    fontSize: '1.75rem',
                    marginBottom: '8px',
                  }}>
                    Create your account
                  </h2>

                  <p style={{
                    color: '#64748b',
                    fontSize: '0.92rem',
                    margin: 0,
                  }}>
                    Already have an account?{' '}
                    <Link
                      to="/login"
                      style={{
                        color: '#3b82f6',
                        fontWeight: 600,
                        textDecoration: 'none',
                      }}
                    >
                      Log in
                    </Link>
                  </p>
                </div>

                {/* ERROR */}
                {errors.general && (
                  <div style={{
                    backgroundColor: 'rgba(239,68,68,0.1)',
                    color: '#f87171',
                    border: '1px solid rgba(239,68,68,0.2)',
                    borderRadius: '12px',
                    padding: '12px 16px',
                    fontSize: '0.875rem',
                    marginBottom: '20px',
                  }}>
                    {errors.general}
                  </div>
                )}

                <form onSubmit={handleSubmit}>

                  {/* NAME */}
                  <div style={{ marginBottom: '18px' }}>
                    <label style={{
                      fontSize: '0.8rem',
                      fontWeight: 700,
                      color: '#94a3b8',
                      display: 'block',
                      marginBottom: '8px',
                    }}>
                      FULL NAME
                    </label>

                    <input
                      type="text"
                      name="name"
                      placeholder="Your full name"
                      value={form.name}
                      onChange={handleChange}
                      required
                      style={inputStyle}
                      onFocus={focusInput}
                      onBlur={blurInput}
                    />
                  </div>

                  {/* EMAIL */}
                  <div style={{ marginBottom: '18px' }}>
                    <label style={{
                      fontSize: '0.8rem',
                      fontWeight: 700,
                      color: '#94a3b8',
                      display: 'block',
                      marginBottom: '8px',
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

                  {/* PASSWORD */}
                  <div style={{ marginBottom: '18px' }}>
                    <label style={{
                      fontSize: '0.8rem',
                      fontWeight: 700,
                      color: '#94a3b8',
                      display: 'block',
                      marginBottom: '8px',
                    }}>
                      PASSWORD
                    </label>

                    <div style={{ position: 'relative' }}>
                      <input
                        type={showPassword ? 'text' : 'password'}
                        name="password"
                        placeholder="Minimum 8 characters"
                        value={form.password}
                        onChange={handleChange}
                        required
                        style={{
                          ...inputStyle,
                          paddingRight: '52px',
                        }}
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

                    <PasswordStrengthBar password={form.password} />
                  </div>

                  {/* CONFIRM PASSWORD */}
                  <div style={{ marginBottom: '28px' }}>
                    <label style={{
                      fontSize: '0.8rem',
                      fontWeight: 700,
                      color: '#94a3b8',
                      display: 'block',
                      marginBottom: '8px',
                    }}>
                      CONFIRM PASSWORD
                    </label>

                    <div style={{ position: 'relative' }}>
                      <input
                        type={showConfirm ? 'text' : 'password'}
                        name="password_confirmation"
                        placeholder="Repeat your password"
                        value={form.password_confirmation}
                        onChange={handleChange}
                        required
                        style={{
                          ...inputStyle,
                          paddingRight: '52px',
                        }}
                        onFocus={focusInput}
                        onBlur={blurInput}
                      />

                      <button
                        type="button"
                        onClick={() => setShowConfirm(!showConfirm)}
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
                        {showConfirm ? 'Hide' : 'Show'}
                      </button>
                    </div>

                    {passwordsMatch && (
                      <div style={{
                        color: '#34d399',
                        fontSize: '0.78rem',
                        marginTop: '6px',
                      }}>
                        ✓ Passwords match
                      </div>
                    )}

                    {passwordsMismatch && (
                      <div style={{
                        color: '#f87171',
                        fontSize: '0.78rem',
                        marginTop: '6px',
                      }}>
                        ⚠ Passwords do not match
                      </div>
                    )}
                  </div>

                  {/* BUTTON */}
                  <button
                    type="submit"
                    disabled={loading}
                    style={{
                      width: '100%',
                      padding: '13px',
                      background:
                        'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
                      color: '#fff',
                      border: 'none',
                      borderRadius: '12px',
                      fontWeight: 800,
                      fontSize: '0.96rem',
                      cursor: loading ? 'not-allowed' : 'pointer',
                      transition: 'all 0.25s ease',
                      boxShadow:
                        '0 18px 38px rgba(37,99,235,0.35)',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'translateY(-2px)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'translateY(0)';
                    }}
                  >
                    {loading
                      ? 'Creating account...'
                      : 'Create free account →'}
                  </button>

                </form>

              </div>

              <p style={{
                textAlign: 'center',
                marginTop: '18px',
                fontSize: '0.8rem',
                color: '#334155',
              }}>
                By creating an account you agree to our terms of use.
              </p>

            </div>
          </div>

        </div>
      </div>
    </div>
  );
}