import { Link } from 'react-router-dom';
import { useEffect, useState, useRef } from 'react';

const Icons = {
  Users: () => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
      <circle cx="9" cy="7" r="4"/>
      <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
      <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
    </svg>
  ),
  Target: () => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"/>
      <circle cx="12" cy="12" r="6"/>
      <circle cx="12" cy="12" r="2"/>
    </svg>
  ),
  DollarOff: () => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <line x1="2" y1="2" x2="22" y2="22"/>
      <path d="M12 5V3m0 18v-2"/>
      <path d="M17 7H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 2.5 6H7"/>
    </svg>
  ),
  BookOpen: () => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/>
      <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>
    </svg>
  ),
  Star: () => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
    </svg>
  ),
  ArrowRight: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="5" y1="12" x2="19" y2="12"/>
      <polyline points="12 5 19 12 12 19"/>
    </svg>
  ),
  Github: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z"/>
    </svg>
  ),
  Linkedin: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
    </svg>
  ),
};

// ── Fade-in on scroll hook ───────────────────────────────────────────────────
function useFadeIn() {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setVisible(true); obs.disconnect(); } },
      { threshold: 0.12 }
    );
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);
  return [ref, visible];
}

function FadeIn({ children, delay = 0, style = {} }) {
  const [ref, visible] = useFadeIn();
  return (
    <div ref={ref} style={{
      opacity: visible ? 1 : 0,
      transform: visible ? 'translateY(0)' : 'translateY(28px)',
      transition: `opacity 0.7s ease ${delay}ms, transform 0.7s ease ${delay}ms`,
      ...style,
    }}>
      {children}
    </div>
  );
}

// ── Premium typography value card (icon-free) ───────────────────────────────
function ValueCard({ kicker, label, desc, color, delay = 0 }) {
  const [hovered, setHovered] = useState(false);
  return (
    <FadeIn delay={delay} style={{ height: '100%' }}>
      <div
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        style={{
          position: 'relative',
          height: '100%',
          padding: '38px 30px 32px',
          borderRadius: '24px',
          background: hovered
            ? 'linear-gradient(165deg, rgba(255,255,255,0.065), rgba(255,255,255,0.02))'
            : 'linear-gradient(165deg, rgba(255,255,255,0.035), rgba(255,255,255,0.012))',
          border: `1px solid ${hovered ? `${color}66` : 'rgba(255,255,255,0.09)'}`,
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          boxShadow: hovered
            ? `0 26px 60px -16px ${color}3d, 0 0 0 1px ${color}22, 0 10px 30px rgba(0,0,0,0.35)`
            : '0 10px 34px rgba(0,0,0,0.28)',
          transform: hovered ? 'translateY(-6px)' : 'translateY(0)',
          transition: 'transform 300ms cubic-bezier(0.16,1,0.3,1), box-shadow 300ms cubic-bezier(0.16,1,0.3,1), border-color 300ms ease, background 300ms ease',
          overflow: 'hidden',
        }}
      >
        {/* accent line */}
        <div style={{
          position: 'absolute', top: 0, left: '30px',
          height: '3px', borderRadius: '0 0 4px 4px',
          width: hovered ? '72px' : '34px',
          background: `linear-gradient(90deg, ${color}, ${color}00)`,
          boxShadow: hovered ? `0 0 16px ${color}80` : 'none',
          transition: 'width 300ms cubic-bezier(0.16,1,0.3,1), box-shadow 300ms ease',
        }} />

        <div style={{
          fontSize: '2.5rem', fontWeight: 800, color: '#f8fafc',
          letterSpacing: '-1.4px', lineHeight: 1,
          marginTop: '10px', marginBottom: '20px',
          transform: hovered ? 'scale(1.035)' : 'scale(1)',
          transformOrigin: 'left center',
          transition: 'transform 300ms cubic-bezier(0.16,1,0.3,1)',
        }}>
          {kicker}
        </div>

        <div style={{
          fontSize: '0.72rem', fontWeight: 700, color,
          letterSpacing: '0.13em', textTransform: 'uppercase',
          marginBottom: '14px',
        }}>
          {label}
        </div>

        <p style={{
          fontSize: '0.92rem', color: '#8b96ab', lineHeight: 1.65, margin: 0,
        }}>
          {desc}
        </p>
      </div>
    </FadeIn>
  );
}

// ════════════════════════════════════════════════════════════════════════════
export default function Home() {
  const [activeCategory, setActiveCategory] = useState('Web Development');

  useEffect(() => {
    document.title = 'SkillSwap — Exchange Skills, Build Your Future';
  }, []);

  const skillCategories = {
    'Web Development': ['React', 'Laravel', 'JavaScript', 'PHP', 'HTML', 'CSS', 'Bootstrap', 'Tailwind'],
    'Design':  ['UI/UX Design', 'Figma', 'Canva', 'Adobe XD', 'Photoshop'],
    'Data':    ['MySQL', 'MongoDB', 'SQL', 'Excel', 'Power BI', 'Python'],
    'Languages': ['English', 'French', 'Arabic', 'Spanish', 'German'],
  };
  const categoryColors = {
    'Web Development': { color: '#3b82f6', bg: 'rgba(59,130,246,0.1)',  border: 'rgba(59,130,246,0.25)' },
    'Design':          { color: '#a78bfa', bg: 'rgba(139,92,246,0.1)', border: 'rgba(139,92,246,0.25)' },
    'Data':            { color: '#34d399', bg: 'rgba(52,211,153,0.1)', border: 'rgba(52,211,153,0.25)' },
    'Languages':       { color: '#fbbf24', bg: 'rgba(245,158,11,0.1)', border: 'rgba(245,158,11,0.25)' },
  };

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: '#0a0f1e',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", "Inter", sans-serif',
      overflowX: 'hidden',
    }}>

      <style>{`
        @keyframes float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-12px)} }
        @keyframes slideUp { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
        .hover-lift { transition: transform 0.25s, box-shadow 0.25s !important; }
        .hover-lift:hover { transform: translateY(-5px) !important; box-shadow: 0 20px 60px rgba(0,0,0,0.4) !important; }
        
      `}</style>

      {/* ═══════════════════════════════════════
          NAVBAR
      ═══════════════════════════════════════ */}
      <nav style={{
        backgroundColor: 'rgba(10,15,30,0.85)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        borderBottom: '1px solid rgba(30,45,74,0.8)',
        position: 'sticky', top: 0, zIndex: 100,
      }}>
        <div className="container d-flex justify-content-between align-items-center py-3"
          style={{ maxWidth: '1140px' }}>
          <Link to="/" style={{ textDecoration: 'none', fontSize: '1.25rem', fontWeight: 800, letterSpacing: '-0.5px' }}>
            <span style={{ color: '#f1f5f9' }}>Skill</span>
            <span style={{
              color: '#3b82f6',
              textShadow: '0 0 20px rgba(59,130,246,0.6)',
            }}>Swap</span>
          </Link>

          <div className="d-none d-md-flex align-items-center gap-1">
            {[['Home', '/'], ['How it works', '#how-it-works'], ['Browse', '/browse'], ['Skills', '#skills']].map(([label, href]) => (
              <a key={label} href={href} style={{
                color: '#94a3b8', fontSize: '0.875rem', fontWeight: 500,
                padding: '7px 14px', borderRadius: '8px',
                textDecoration: 'none', transition: 'all 0.15s',
              }}
              onMouseEnter={(e) => { e.currentTarget.style.color = '#f1f5f9'; e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.06)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.color = '#94a3b8'; e.currentTarget.style.backgroundColor = 'transparent'; }}>
                {label}
              </a>
            ))}
          </div>

          <div className="d-flex align-items-center gap-2">
            <Link to="/login" style={{
              color: '#94a3b8', fontSize: '0.875rem', fontWeight: 500,
              padding: '7px 16px', borderRadius: '8px',
              textDecoration: 'none', border: '1px solid #1e2d4a',
              transition: 'all 0.15s',
            }}
            onMouseEnter={(e) => { e.currentTarget.style.color = '#f1f5f9'; e.currentTarget.style.borderColor = '#2d3f5e'; }}
            onMouseLeave={(e) => { e.currentTarget.style.color = '#94a3b8'; e.currentTarget.style.borderColor = '#1e2d4a'; }}>
              Log in
            </Link>
            <Link to="/register" style={{
              background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
              color: '#fff', fontSize: '0.875rem', fontWeight: 600,
              padding: '7px 18px', borderRadius: '8px',
              textDecoration: 'none', transition: 'all 0.2s',
              boxShadow: '0 0 20px rgba(59,130,246,0.35)',
            }}
            onMouseEnter={(e) => { e.currentTarget.style.boxShadow = '0 0 32px rgba(59,130,246,0.55)'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.boxShadow = '0 0 20px rgba(59,130,246,0.35)'; e.currentTarget.style.transform = 'translateY(0)'; }}>
              Get started
            </Link>
          </div>
        </div>
      </nav>

      {/* ═══════════════════════════════════════
          HERO SECTION — VIDEO BACKGROUND
          (poster image shows instantly while video loads —
          see /public/images/hero-poster.jpg in the asset list above)
      ═══════════════════════════════════════ */}
      <section style={{
        position: 'relative',
        minHeight: '88vh',
        display: 'flex',
        alignItems: 'center',
        overflow: 'hidden',
      }}>

        <video
          autoPlay
          muted
          loop
          playsInline
          poster="/images/hero-poster.jpg"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            zIndex: 0,
          }}
        >
          <source src="/images/hero-video.mp4" type="video/mp4" />
        </video>

        <div style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(90deg, rgba(5,10,25,0.88), rgba(5,10,25,0.68), rgba(5,10,25,0.88))',
          zIndex: 1,
        }} />

        <div style={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(circle at center, rgba(59,130,246,0.18), transparent 55%)',
          zIndex: 2,
        }} />

        <div className="container text-center" style={{
          maxWidth: '900px',
          position: 'relative',
          zIndex: 3,
          paddingTop: '90px',
          paddingBottom: '90px',
        }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            backgroundColor: 'rgba(59,130,246,0.15)',
            border: '1px solid rgba(96,165,250,0.35)',
            borderRadius: '30px',
            padding: '7px 18px',
            marginBottom: '24px',
            backdropFilter: 'blur(10px)',
          }}>
            <span style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              backgroundColor: '#60a5fa',
              boxShadow: '0 0 12px #60a5fa',
            }} />
            <span style={{
              fontSize: '0.8rem',
              fontWeight: 700,
              color: '#bfdbfe',
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
            }}>
              Learn. Teach. Grow Together.
            </span>
          </div>

          <h1 style={{
            fontSize: 'clamp(2.6rem, 6vw, 5rem)',
            fontWeight: 800,
            lineHeight: 1.08,
            color: '#fff',
            marginBottom: '24px',
            letterSpacing: '-2px',
            textShadow: '0 8px 40px rgba(0,0,0,0.55)',
          }}>
            Exchange skills. <br />
            <span style={{
              background: 'linear-gradient(135deg, #60a5fa 0%, #a78bfa 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}>
              Build your future.
            </span>
          </h1>

          <p style={{
            fontSize: '1.15rem',
            color: '#dbeafe',
            lineHeight: 1.8,
            maxWidth: '680px',
            margin: '0 auto 38px',
            textShadow: '0 4px 20px rgba(0,0,0,0.5)',
          }}>
            SkillSwap helps students and learners exchange knowledge for free.
            Teach what you know, learn what you need, and grow with real people.
          </p>

          <div className="d-flex gap-3 justify-content-center flex-wrap mb-5">
            <Link to="/register" style={{
              background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
              color: '#fff',
              borderRadius: '12px',
              padding: '14px 32px',
              fontSize: '1rem',
              fontWeight: 700,
              textDecoration: 'none',
              boxShadow: '0 18px 45px rgba(37,99,235,0.45)',
            }}>
              Get started free
            </Link>

            <a href="#how-it-works" style={{
              backgroundColor: 'rgba(255,255,255,0.1)',
              color: '#fff',
              borderRadius: '12px',
              padding: '14px 32px',
              fontSize: '1rem',
              fontWeight: 600,
              textDecoration: 'none',
              border: '1px solid rgba(255,255,255,0.25)',
              backdropFilter: 'blur(10px)',
            }}>
              Browse skills
            </a>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════
          VALUE CARDS — premium typography, no icons
          Continuation of the hero: same dark backdrop,
          soft radial glow, no hard section borders.
      ═══════════════════════════════════════ */}
      <section style={{
        position: 'relative',
        padding: '100px 0 0',
        overflow: 'hidden',
      }}>
        <div className="value-glow" />

        <div className="container" style={{ maxWidth: '1180px', position: 'relative', zIndex: 2 }}>
          <div className="value-grid">
            <ValueCard
              kicker="100%"
              label="Free Forever"
              desc="Learn and teach without subscription fees."
              color="#3b82f6"
              delay={0}
            />
            <ValueCard
              kicker="Smart"
              label="Matching"
              desc="Connect with people whose skills complement yours."
              color="#a78bfa"
              delay={80}
            />
            <ValueCard
              kicker="Live"
              label="Conversations"
              desc="Chat, schedule sessions, and learn together."
              color="#34d399"
              delay={160}
            />
            <ValueCard
              kicker="4.9★"
              label="Community Trust"
              desc="Earn ratings and grow your learning profile."
              color="#fb923c"
              delay={240}
            />
          </div>
        </div>

        <style>{`
          .value-glow {
            position: absolute;
            top: -260px;
            left: 50%;
            transform: translateX(-50%);
            width: 960px;
            height: 560px;
            background: radial-gradient(ellipse at center, rgba(59,130,246,0.14) 0%, rgba(167,139,250,0.09) 45%, transparent 72%);
            filter: blur(50px);
            pointer-events: none;
            z-index: 0;
          }
          .value-grid {
            display: grid;
            grid-template-columns: repeat(4, 1fr);
            gap: 20px;
          }
          @media (max-width: 991px) {
            .value-grid { grid-template-columns: repeat(2, 1fr); gap: 18px; }
          }
          @media (max-width: 575px) {
            .value-grid { grid-template-columns: 1fr; gap: 16px; }
          }
        `}</style>
      </section>

      {/* ═══════════════════════════════════════
    PROBLEM SECTION
═══════════════════════════════════════ */}
<section style={{
  backgroundColor: '#0a0f1e',
  padding: '100px 0',
  position: 'relative',
  overflow: 'hidden',
}}>
  <div className="container" style={{ maxWidth: '1140px', position: 'relative', zIndex: 2 }}>
    <div className="row g-5 align-items-stretch">

      {/* LEFT — image */}
      <div className="col-lg-5 d-flex">
        <FadeIn
  style={{
    width: "100%",
    display: "flex",
  }}
>
          <div
  style={{
    width: "100%",
    flex: 1,
    position: "relative",
    borderRadius: "28px",
    overflow: "hidden",
    border: "1px solid rgba(248,113,113,.22)",
    boxShadow: "0 30px 80px rgba(0,0,0,.35)",
  }}
>
            <img
  src="/problem/problem3.jpeg"
  alt="Student feeling overwhelmed studying alone"
  loading="lazy"
  style={{
    position: "absolute",
    inset: 0,
    width: "100%",
    height: "100%",
    objectFit: "cover",
  }}
/>
            <div style={{
              position: 'absolute',
              inset: 0,
              background: 'linear-gradient(0deg, rgba(10,15,30,0.55) 0%, transparent 45%)',
            }} />
          </div>
        </FadeIn>
      </div>

      {/* RIGHT — content */}
      <div className="col-lg-7">
        <FadeIn>
          <div style={{
            display: 'inline-block',
            backgroundColor: 'rgba(248,113,113,0.1)',
            border: '1px solid rgba(248,113,113,0.25)',
            borderRadius: '999px',
            padding: '6px 18px',
            marginBottom: '18px',
          }}>
            <span style={{
              fontSize: '0.78rem',
              fontWeight: 700,
              color: '#fca5a5',
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
            }}>
              The problem
            </span>
          </div>

          <h2 style={{
            fontSize: 'clamp(1.9rem, 3.4vw, 2.6rem)',
            fontWeight: 800,
            color: '#f8fafc',
            marginBottom: '16px',
            letterSpacing: '-1px',
            lineHeight: 1.15,
          }}>
            Learning should not be expensive or lonely.
          </h2>

          <p style={{
            fontSize: '1.02rem',
            color: '#94a3b8',
            lineHeight: 1.8,
            marginBottom: '36px',
            maxWidth: '560px',
          }}>
            Many students want to learn new skills, but courses can be expensive,
            boring, or too general. SkillSwap gives learners another way:
            exchange knowledge directly with real people.
          </p>
        </FadeIn>

        {[
  {
    number: "01",
    title: "Courses are expensive",
    desc: "Many quality courses are not affordable for students. SkillSwap gives them another way to learn without paying.",
    color: "#f87171",
  },
  {
    number: "02",
    title: "Learning alone is difficult",
    desc: "Watching videos alone is not enough. Learners need feedback, motivation, and real communication.",
    color: "#fbbf24",
  },
  {
    number: "03",
    title: "Finding the right person is hard",
    desc: "It is not easy to find someone who has the skill you need and can learn with you.",
    color: "#a78bfa",
  },
].map((item, i) => (
  <FadeIn key={item.title} delay={i * 120}>
    <div
      style={{
        position: "relative",
        display: "flex",
        gap: "24px",
        padding: "28px 0",
        borderTop:
          i === 0 ? "none" : "1px solid rgba(255,255,255,.08)",
      }}
    >
      {/* Large Background Number */}
      <div
        style={{
          position: "absolute",
          right: 0,
          top: "50%",
          transform: "translateY(-50%)",
          fontSize: "4.5rem",
          fontWeight: 900,
          color: "rgba(255,255,255,.04)",
          userSelect: "none",
          lineHeight: 1,
          pointerEvents: "none",
        }}
      >
        {item.number}
      </div>

      {/* Accent Line */}
      <div
        style={{
          width: "5px",
          borderRadius: "999px",
          background: item.color,
          flexShrink: 0,
        }}
      />

      {/* Text */}
<div
  style={{
    position: "relative",
    zIndex: 2,
    width: "100%",
    paddingRight: "120px", // Space reserved for the large number
  }}
>
  <h3
    style={{
      color: "#fff",
      fontSize: "1.18rem",
      fontWeight: 700,
      marginBottom: "10px",
    }}
  >
    {item.title}
  </h3>

  <p
    style={{
      color: "#94a3b8",
      lineHeight: 1.8,
      margin: 0,
    }}
  >
    {item.desc}
  </p>
</div>
    </div>
  </FadeIn>
))}
      </div>
    </div>
  </div>
</section>

      {/* ═══════════════════════════════════════
    HOW IT WORKS — Alternating Zigzag
    teach.jpeg / match.jpeg / exchange.jpeg
  ═══════════════════════════════════════ */}
<section id="how-it-works" style={{
  backgroundColor: '#0d1526', padding: '100px 0 100px',
  borderTop: '1px solid #1e2d4a', position: 'relative', overflow: 'hidden',
}}>
  <style>{`
    /* ── ambient background orbs ── */
    .hiw-orb {
      position: absolute; border-radius: 50%;
      filter: blur(120px); pointer-events: none; z-index: 0;
    }

    /* ── step rows ── */
    .hiw-row {
      display: flex; align-items: center; gap: 64px;
      position: relative; z-index: 1;
    }
    .hiw-row + .hiw-row { margin-top: 100px; }
    .hiw-row.reverse { flex-direction: row-reverse; }

    .hiw-text-col { flex: 1 1 0; min-width: 0; }
    .hiw-img-col  { flex: 1 1 0; min-width: 0; }

    /* ── image card ── */
    .hiw-img-card {
      position: relative; border-radius: 24px; overflow: hidden;
      border: 1px solid rgba(255,255,255,0.07);
      box-shadow: 0 24px 80px rgba(0,0,0,0.45);
      transition: transform 360ms ease, box-shadow 360ms ease;
      aspect-ratio: 4/3;
      background: #111c32;
    }
    .hiw-img-card:hover {
      transform: translateY(-8px) scale(1.015);
      box-shadow: 0 36px 100px rgba(0,0,0,0.55);
    }
    .hiw-img-card img {
      width: 100%; height: 100%; object-fit: cover; display: block;
    }
    /* subtle overlay so image doesn't fight the text */
    .hiw-img-card::after {
      content: ''; position: absolute; inset: 0;
      background: linear-gradient(135deg, rgba(13,21,38,0.35) 0%, transparent 60%);
      pointer-events: none;
    }
    /* colored accent frame that glows on its own side */
    .hiw-img-card .hiw-img-accent {
      position: absolute; inset: 0; border-radius: 24px;
      box-shadow: inset 0 0 0 1px rgba(255,255,255,0.06);
      pointer-events: none; transition: box-shadow 360ms ease;
    }
    .hiw-img-card:hover .hiw-img-accent { box-shadow: inset 0 0 0 1px var(--accent-color, rgba(59,130,246,0.5)); }

    /* ── step number badge ── */
    .hiw-badge {
      display: inline-flex; align-items: center; gap: 8px;
      padding: 5px 14px 5px 5px;
      background: rgba(255,255,255,0.04);
      border: 1px solid rgba(255,255,255,0.08);
      border-radius: 99px; margin-bottom: 22px;
    }
    .hiw-badge-num {
      width: 28px; height: 28px; border-radius: 50%;
      display: flex; align-items: center; justify-content: center;
      font-size: 0.72rem; font-weight: 800; letter-spacing: 0.02em;
    }
    .hiw-badge-label {
      font-size: 0.72rem; font-weight: 600;
      letter-spacing: 0.08em; text-transform: uppercase;
    }

    /* ── heading ── */
    .hiw-heading {
      font-size: 2rem; font-weight: 700; color: #f1f5f9;
      letter-spacing: -0.5px; line-height: 1.2; margin-bottom: 16px;
    }
    .hiw-heading span { display: block; }

    /* ── body ── */
    .hiw-body {
      font-size: 0.96rem; color: #94a3b8; line-height: 1.8;
      max-width: 420px; margin-bottom: 28px;
    }

    /* ── pill tags ── */
    .hiw-tags { display: flex; flex-wrap: wrap; gap: 8px; }
    .hiw-tag {
      font-size: 0.75rem; font-weight: 600; padding: 5px 13px;
      border-radius: 99px;
    }

    /* ── connector line between rows ── */
    .hiw-connector {
      display: flex; justify-content: center; align-items: center;
      margin: 0 auto; position: relative; z-index: 1;
      width: 2px; height: 56px;
      margin-top: 0; margin-bottom: 0;
    }
    .hiw-connector-line {
      width: 2px; height: 100%; border-radius: 1px;
    }

    /* ── responsive ── */
    @media (max-width: 767px) {
      .hiw-row, .hiw-row.reverse {
        flex-direction: column; gap: 36px;
      }
      .hiw-row + .hiw-row { margin-top: 56px; }
      .hiw-heading { font-size: 1.6rem; }
      .hiw-body { max-width: 100%; }
      .hiw-connector { height: 36px; }
    }
  `}</style>

  {/* ambient orbs */}
  <div className="hiw-orb" style={{ width: 500, height: 500, background: 'rgba(59,130,246,0.07)', top: '5%', left: '-15%' }} />
  <div className="hiw-orb" style={{ width: 400, height: 400, background: 'rgba(167,139,250,0.06)', top: '40%', right: '-12%' }} />
  <div className="hiw-orb" style={{ width: 450, height: 450, background: 'rgba(52,211,153,0.06)', bottom: '0%', left: '20%' }} />

  <div className="container" style={{ maxWidth: '1080px', position: 'relative', zIndex: 1 }}>

    {/* ── Header ── */}
    <FadeIn>
      <div className="text-center" style={{ marginBottom: '80px' }}>
        <div style={{
          display: 'inline-block',
          backgroundColor: 'rgba(52,211,153,0.08)',
          border: '1px solid rgba(52,211,153,0.2)',
          borderRadius: '20px', padding: '4px 14px', marginBottom: '20px',
        }}>
          <span style={{ fontSize: '0.72rem', fontWeight: 600, color: '#34d399', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
            How it works
          </span>
        </div>
        <h2 style={{
          fontSize: '2.4rem', fontWeight: 700, color: '#f1f5f9',
          letterSpacing: '-0.5px', marginBottom: '14px', lineHeight: 1.2,
        }}>
          A simple way to learn by exchange.
        </h2>
        <p style={{ color: '#64748b', fontSize: '1rem', maxWidth: '440px', margin: '0 auto', lineHeight: 1.8 }}>
          Three steps from signup to your first skill exchange session.
        </p>
      </div>
    </FadeIn>

    {/* ═══════════════════════
        STEP 01 — Teach
        text left / image right
    ═══════════════════════ */}
    <FadeIn delay={80}>
      <div className="hiw-row">

        {/* Text */}
        <div className="hiw-text-col">
          <div className="hiw-badge">
            <div className="hiw-badge-num" style={{ background: 'rgba(59,130,246,0.15)', color: '#3b82f6' }}>01</div>
            <span className="hiw-badge-label" style={{ color: '#3b82f6' }}>Teach</span>
          </div>
          <h3 className="hiw-heading">
            <span>Share what</span>
            <span style={{ color: '#3b82f6' }}>you already know.</span>
          </h3>
          <p className="hiw-body">
            Build your profile in minutes. List the skills you can teach — whether it's coding, design, a language, or an instrument — and set your own pace. No hourly rates, no invoices. Your knowledge is your currency.
          </p>
          <div className="hiw-tags">
            {['Takes 2 minutes', 'Any skill counts', 'Your pace'].map(t => (
              <span key={t} className="hiw-tag" style={{ background: 'rgba(59,130,246,0.08)', border: '1px solid rgba(59,130,246,0.2)', color: '#3b82f6' }}>{t}</span>
            ))}
          </div>
        </div>

        {/* Image */}
        <div className="hiw-img-col">
          <div className="hiw-img-card" style={{ '--accent-color': 'rgba(59,130,246,0.5)' }}>
            <img src="/images/teach.jpg" alt="Person sharing a skill on their profile" />
            <div className="hiw-img-accent" />
          </div>
        </div>

      </div>
    </FadeIn>

    {/* Connector */}
    <FadeIn delay={100}>
      <div className="hiw-connector" style={{ height: 72, margin: '0 auto' }}>
        <div className="hiw-connector-line" style={{ background: 'linear-gradient(to bottom, #3b82f6, #a78bfa)' }} />
      </div>
    </FadeIn>

    {/* ═══════════════════════
        STEP 02 — Match
        image left / text right
    ═══════════════════════ */}
    <FadeIn delay={120}>
      <div className="hiw-row reverse">

        {/* Text */}
        <div className="hiw-text-col">
          <div className="hiw-badge">
            <div className="hiw-badge-num" style={{ background: 'rgba(167,139,250,0.15)', color: '#a78bfa' }}>02</div>
            <span className="hiw-badge-label" style={{ color: '#a78bfa' }}>Match</span>
          </div>
          <h3 className="hiw-heading">
            <span>Find someone who</span>
            <span style={{ color: '#a78bfa' }}>fits perfectly.</span>
          </h3>
          <p className="hiw-body">
            Our algorithm pairs you with people whose skills and learning goals are complementary to yours. No endless searching, no cold outreach. We surface the right person so you can focus on learning.
          </p>
          <div className="hiw-tags">
            {['Smart matching', 'Mutual benefit', 'Curated suggestions'].map(t => (
              <span key={t} className="hiw-tag" style={{ background: 'rgba(167,139,250,0.08)', border: '1px solid rgba(167,139,250,0.2)', color: '#a78bfa' }}>{t}</span>
            ))}
          </div>
        </div>

        {/* Image */}
        <div className="hiw-img-col">
          <div className="hiw-img-card" style={{ '--accent-color': 'rgba(167,139,250,0.5)' }}>
            <img src="/images/match.jpg" alt="Two profiles being matched by the algorithm" />
            <div className="hiw-img-accent" />
          </div>
        </div>

      </div>
    </FadeIn>

    {/* Connector */}
    <FadeIn delay={140}>
      <div className="hiw-connector" style={{ height: 72, margin: '0 auto' }}>
        <div className="hiw-connector-line" style={{ background: 'linear-gradient(to bottom, #a78bfa, #34d399)' }} />
      </div>
    </FadeIn>

    {/* ═══════════════════════
        STEP 03 — Exchange
        text left / image right
    ═══════════════════════ */}
    <FadeIn delay={160}>
      <div className="hiw-row">

        {/* Text */}
        <div className="hiw-text-col">
          <div className="hiw-badge">
            <div className="hiw-badge-num" style={{ background: 'rgba(52,211,153,0.15)', color: '#34d399' }}>03</div>
            <span className="hiw-badge-label" style={{ color: '#34d399' }}>Exchange</span>
          </div>
          <h3 className="hiw-heading">
            <span>Learn together,</span>
            <span style={{ color: '#34d399' }}>completely free.</span>
          </h3>
          <p className="hiw-body">
            Chat directly, agree on a schedule, and start your sessions. Both of you teach, both of you learn. No subscriptions, no fees, no credits — just two people exchanging knowledge at their own pace.
          </p>
          <div className="hiw-tags">
            {['100% free', 'Live sessions', 'Grow together'].map(t => (
              <span key={t} className="hiw-tag" style={{ background: 'rgba(52,211,153,0.08)', border: '1px solid rgba(52,211,153,0.2)', color: '#34d399' }}>{t}</span>
            ))}
          </div>
        </div>

        {/* Image */}
        <div className="hiw-img-col">
          <div className="hiw-img-card" style={{ '--accent-color': 'rgba(52,211,153,0.5)' }}>
            <img src="/images/exchange.jpg" alt="Two people on a video call exchanging skills" />
            <div className="hiw-img-accent" />
          </div>
        </div>

      </div>
    </FadeIn>

  </div>
</section>

      {/* ═══════════════════════════════════════
          PLATFORM PREVIEW
      Real screenshots — see asset list at top of file
          (browse.png / profile.png / messages.png / dashboard.png)
      ═══════════════════════════════════════ */}
  <section style={{
        background: 'radial-gradient(ellipse at top, #0d1730 0%, #070b18 70%)',
        padding: '100px 0 100px',
        borderTop: '1px solid rgba(59,130,246,0.08)',
        position: 'relative',
        overflow: 'hidden',
      }}>
        <div style={{
          position: 'absolute', inset: 0,
          backgroundImage: 'linear-gradient(rgba(59,130,246,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(59,130,246,0.04) 1px, transparent 1px)',
          backgroundSize: '60px 60px',
          maskImage: 'radial-gradient(ellipse at center, black 30%, transparent 75%)',
          pointerEvents: 'none',
        }} />

        <div className="container" style={{ maxWidth: '1200px', position: 'relative' }}>
          <FadeIn>
            <div className="text-center" style={{ marginBottom: '72px' }}>
              <div style={{
                display: 'inline-flex', alignItems: 'center', gap: '8px',
                background: 'rgba(59,130,246,0.08)',
                border: '1px solid rgba(59,130,246,0.25)',
                borderRadius: '999px', padding: '6px 16px', marginBottom: '24px',
              }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#60a5fa', boxShadow: '0 0 10px #60a5fa' }} />
                <span style={{ fontSize: '0.72rem', fontWeight: 600, color: '#93c5fd', letterSpacing: '0.12em', textTransform: 'uppercase' }}>
                  Platform Preview
                </span>
              </div>
              <h2 style={{
                fontSize: 'clamp(2rem, 4vw, 3rem)', fontWeight: 700,
                color: '#f8fafc', marginBottom: '18px',
                letterSpacing: '-1.2px', lineHeight: 1.1,
              }}>
                Everything you need,<br />
                <span style={{
                  background: 'linear-gradient(90deg, #60a5fa, #a78bfa)',
                  WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                }}>in one platform.</span>
              </h2>
              <p style={{ color: '#94a3b8', fontSize: '1.05rem', maxWidth: '520px', margin: '0 auto', lineHeight: 1.7 }}>
                Built to make skill exchange simple, organized, and enjoyable.
              </p>
            </div>
          </FadeIn>

          <div className="row g-4">
            {[
              { path: '/screenshots/browse.png',    title: 'Browse learners',      desc: 'Discover people by skills and level. Filter by availability.', accent: '#3b82f6' },
              { path: '/screenshots/profile.png',   title: 'Manage your profile',  desc: 'Add what you teach and what you want to learn.',              accent: '#a78bfa' },
              { path: '/screenshots/messages.png',  title: 'Chat directly',        desc: 'Contact learners and organize exchanges in real time.',       accent: '#34d399' },
              { path: '/screenshots/dashboard.png', title: 'Build your reputation', desc: 'Receive ratings and track your progress on the dashboard.', accent: '#fbbf24' },
            ].map((card, i) => (
              <div className="col-sm-6 col-lg-3" key={card.title}>
                <FadeIn delay={i * 90}>
                  <div
                    className="preview-card"
                    style={{
                      background: 'linear-gradient(180deg, rgba(20,28,48,0.9), rgba(13,18,32,0.9))',
                      border: '1px solid rgba(148,163,184,0.1)',
                      borderRadius: '18px',
                      overflow: 'hidden',
                      height: '100%',
                      display: 'flex', flexDirection: 'column',
                      backdropFilter: 'blur(8px)',
                      transition: 'transform .35s ease, border-color .35s ease, box-shadow .35s ease',
                      '--accent': card.accent,
                    }}
                  >
                    <div style={{
                      display: 'flex', alignItems: 'center', gap: '6px',
                      padding: '10px 14px',
                      background: 'rgba(8,12,24,0.6)',
                      borderBottom: '1px solid rgba(148,163,184,0.08)',
                    }}>
                      <span style={{ width: 9, height: 9, borderRadius: '50%', background: '#ef4444aa' }} />
                      <span style={{ width: 9, height: 9, borderRadius: '50%', background: '#f59e0baa' }} />
                      <span style={{ width: 9, height: 9, borderRadius: '50%', background: '#10b981aa' }} />
                    </div>

                    <div style={{
                      position: 'relative',
                      aspectRatio: '16 / 10',
                      background: '#0a0f1e',
                      overflow: 'hidden',
                    }}>
                      <img
                        src={card.path}
                        alt={card.title}
                        loading="lazy"
                        style={{
                          width: '100%', height: '100%',
                          objectFit: 'cover', objectPosition: 'top center',
                          display: 'block',
                          transition: 'transform .6s ease',
                        }}
                      />
                      <div style={{
                        position: 'absolute', inset: 0,
                        background: `linear-gradient(180deg, transparent 55%, rgba(8,12,24,0.85) 100%)`,
                        pointerEvents: 'none',
                      }} />
                    </div>

                    <div style={{ padding: '22px 22px 24px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                      <div style={{
                        width: 32, height: 2, background: card.accent,
                        borderRadius: 2, marginBottom: 14, opacity: 0.9,
                      }} />
                      <h3 style={{
                        fontWeight: 700, color: '#f1f5f9',
                        fontSize: '1.02rem', marginBottom: '8px', letterSpacing: '-0.2px',
                      }}>
                        {card.title}
                      </h3>
                      <p style={{ fontSize: '0.88rem', color: '#94a3b8', lineHeight: 1.6, margin: 0 }}>
                        {card.desc}
                      </p>
                    </div>
                  </div>
                </FadeIn>
              </div>
            ))}
          </div>
        </div>

        <style>{`
          .preview-card:hover {
            transform: translateY(-6px);
            border-color: color-mix(in oklab, var(--accent) 45%, transparent) !important;
            box-shadow: 0 30px 60px -20px color-mix(in oklab, var(--accent) 35%, transparent),
                        0 0 0 1px color-mix(in oklab, var(--accent) 20%, transparent);
          }
          .preview-card:hover img { transform: scale(1.04); }
        `}</style>
      </section>

      {/* ═══════════════════════════════════════
          SKILLS CATEGORIES
      ═══════════════════════════════════════ */}
      <section id="skills" style={{
        backgroundColor: '#0d1526', padding: '100px 0 100px', borderTop: '1px solid #1e2d4a',
      }}>
        <div className="container" style={{ maxWidth: '1140px' }}>
          <FadeIn>
            <div className="text-center mb-5">
              <div style={{
                display: 'inline-block',
                backgroundColor: 'rgba(251,191,36,0.08)',
                border: '1px solid rgba(251,191,36,0.2)',
                borderRadius: '20px', padding: '4px 14px', marginBottom: '18px',
              }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#fbbf24', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                  Skills
                </span>
              </div>
              <h2 style={{
                fontSize: '2.2rem', fontWeight: 700, color: '#f1f5f9',
                marginBottom: '14px', letterSpacing: '-0.5px',
              }}>
                Exchange more than coding skills.
              </h2>
              <p style={{ color: '#94a3b8', fontSize: '1rem', maxWidth: '440px', margin: '0 auto', lineHeight: 1.75 }}>
                Any knowledge is valuable. Browse across four major categories.
              </p>
            </div>
          </FadeIn>

          <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', marginBottom: '32px', flexWrap: 'wrap' }}>
            {Object.keys(skillCategories).map((cat) => {
              const c = categoryColors[cat];
              const isActive = activeCategory === cat;
              return (
                <button key={cat} onClick={() => setActiveCategory(cat)} style={{
                  padding: '8px 22px', borderRadius: '20px', cursor: 'pointer',
                  border: `1px solid ${isActive ? c.border : '#1e2d4a'}`,
                  backgroundColor: isActive ? c.bg : 'transparent',
                  color: isActive ? c.color : '#64748b',
                  fontWeight: isActive ? 600 : 400, fontSize: '0.875rem',
                  transition: 'all 0.2s',
                  boxShadow: isActive ? `0 0 20px ${c.color}25` : 'none',
                }}
                onMouseEnter={(e) => { if (!isActive) { e.currentTarget.style.borderColor = c.border; e.currentTarget.style.color = c.color; }}}
                onMouseLeave={(e) => { if (!isActive) { e.currentTarget.style.borderColor = '#1e2d4a'; e.currentTarget.style.color = '#64748b'; }}}>
                  {cat}
                </button>
              );
            })}
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', justifyContent: 'center', minHeight: '52px' }}>
            {skillCategories[activeCategory].map((skill) => {
              const c = categoryColors[activeCategory];
              return (
                <span key={skill} style={{
                  fontSize: '0.9rem', fontWeight: 500,
                  padding: '9px 22px', borderRadius: '20px',
                  backgroundColor: c.bg, color: c.color,
                  border: `1px solid ${c.border}`,
                  boxShadow: `0 0 16px ${c.color}18`,
                  transition: 'all 0.15s', cursor: 'default',
                }}
                onMouseEnter={(e) => { e.currentTarget.style.boxShadow = `0 0 28px ${c.color}35`; e.currentTarget.style.transform = 'translateY(-2px)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.boxShadow = `0 0 16px ${c.color}18`; e.currentTarget.style.transform = 'translateY(0)'; }}>
                  {skill}
                </span>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════
          FINAL CTA
      ═══════════════════════════════════════ */}
      <section style={{
        backgroundColor: '#0d1526',
        borderTop: '1px solid #1e2d4a',
        padding: '100px 0 100px',
        backgroundImage: 'radial-gradient(ellipse at 50% 0%, rgba(59,130,246,0.1) 0%, transparent 65%)',
        position: 'relative', overflow: 'hidden',
      }}>
        <div style={{
          position: 'absolute', top: '-100px', left: '50%', transform: 'translateX(-50%)',
          width: '500px', height: '300px', borderRadius: '50%',
          background: 'radial-gradient(ellipse, rgba(59,130,246,0.15) 0%, transparent 70%)',
          pointerEvents: 'none',
        }} />

        <div className="container text-center" style={{ maxWidth: '640px', position: 'relative', zIndex: 1 }}>
          <FadeIn>
            <h2 style={{
              fontSize: '2.6rem', fontWeight: 700, color: '#f1f5f9',
              marginBottom: '18px', letterSpacing: '-0.8px', lineHeight: 1.15,
            }}>
              Ready to start{' '}
              <span style={{
                background: 'linear-gradient(135deg, #3b82f6 0%, #a78bfa 100%)',
                WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
              }}>learning differently?</span>
            </h2>
            <p style={{ color: '#94a3b8', fontSize: '1.05rem', marginBottom: '40px', lineHeight: 1.75 }}>
              Create your free profile, add your skills, and start exchanging knowledge
              with learners like you. No credit card required.
            </p>
            <div className="d-flex gap-3 justify-content-center flex-wrap">
              <Link to="/register" style={{
                background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
                color: '#fff', borderRadius: '10px', padding: '14px 36px',
                fontSize: '1rem', fontWeight: 700, textDecoration: 'none',
                boxShadow: '0 0 40px rgba(59,130,246,0.4)',
                display: 'flex', alignItems: 'center', gap: '8px',
                transition: 'all 0.2s',
              }}
              onMouseEnter={(e) => { e.currentTarget.style.boxShadow = '0 0 60px rgba(59,130,246,0.6)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.boxShadow = '0 0 40px rgba(59,130,246,0.4)'; e.currentTarget.style.transform = 'translateY(0)'; }}>
                Create free account <Icons.ArrowRight />
              </Link>
              <Link to="/browse" style={{
                backgroundColor: 'transparent', color: '#94a3b8',
                borderRadius: '10px', padding: '14px 36px',
                fontSize: '1rem', fontWeight: 500, textDecoration: 'none',
                border: '1px solid #2d3f5e', transition: 'all 0.2s',
              }}
              onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#3b82f6'; e.currentTarget.style.color = '#f1f5f9'; }}
              onMouseLeave={(e) => { e.currentTarget.style.borderColor = '#2d3f5e'; e.currentTarget.style.color = '#94a3b8'; }}>
                Browse members
              </Link>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* ═══════════════════════════════════════
          FOOTER
      ═══════════════════════════════════════ */}
      <footer style={{ backgroundColor: '#0a0f1e', borderTop: '1px solid #1e2d4a', padding: '72px 0 36px' }}>
        <div className="container" style={{ maxWidth: '1140px' }}>
          <div className="row g-4 mb-5">

            <div className="col-lg-4">
              <div style={{ fontSize: '1.3rem', fontWeight: 800, marginBottom: '14px', letterSpacing: '-0.5px' }}>
                <span style={{ color: '#f1f5f9' }}>Skill</span>
                <span style={{ color: '#3b82f6', textShadow: '0 0 16px rgba(59,130,246,0.5)' }}>Swap</span>
              </div>
              <p style={{ color: '#475569', fontSize: '0.875rem', lineHeight: 1.75, maxWidth: '260px', marginBottom: '20px' }}>
                A free skill exchange platform for students and learners.
                Teach what you know, learn what you need.
              </p>
              <div style={{ display: 'flex', gap: '10px' }}>
                {[
                  { icon: <Icons.Github />, label: 'GitHub', href: 'https://github.com/mouhcineighir' },
                  { icon: <Icons.Linkedin />, label: 'LinkedIn', href: 'https://linkedin.com/in/mouhcineighir' },
                ].map((s) => (
                  <a key={s.label} href={s.href} target="_blank" rel="noreferrer" style={{
                    width: '38px', height: '38px', borderRadius: '9px',
                    backgroundColor: '#0d1526', border: '1px solid #1e2d4a',
                    color: '#64748b', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    textDecoration: 'none', transition: 'all 0.15s',
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.color = '#3b82f6'; e.currentTarget.style.borderColor = 'rgba(59,130,246,0.3)'; e.currentTarget.style.backgroundColor = 'rgba(59,130,246,0.08)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.color = '#64748b'; e.currentTarget.style.borderColor = '#1e2d4a'; e.currentTarget.style.backgroundColor = '#0d1526'; }}>
                    {s.icon}
                  </a>
                ))}
              </div>
            </div>

            <div className="col-6 col-lg-2">
              <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#2d3f5e', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '16px' }}>
                Platform
              </div>
              {[['Browse', '/browse'], ['How it works', '#how-it-works'], ['Skills', '#skills']].map(([label, href]) => (
                <div key={label} style={{ marginBottom: '10px' }}>
                  <a href={href} style={{
                    color: '#64748b', fontSize: '0.875rem', textDecoration: 'none', transition: 'color 0.15s',
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.color = '#94a3b8'}
                  onMouseLeave={(e) => e.currentTarget.style.color = '#64748b'}>
                    {label}
                  </a>
                </div>
              ))}
            </div>

            <div className="col-6 col-lg-2">
              <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#2d3f5e', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '16px' }}>
                Account
              </div>
              {[['Log in', '/login'], ['Sign up', '/register']].map(([label, href]) => (
                <div key={label} style={{ marginBottom: '10px' }}>
                  <Link to={href} style={{
                    color: '#64748b', fontSize: '0.875rem', textDecoration: 'none', transition: 'color 0.15s',
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.color = '#94a3b8'}
                  onMouseLeave={(e) => e.currentTarget.style.color = '#64748b'}>
                    {label}
                  </Link>
                </div>
              ))}
            </div>

            <div className="col-6 col-lg-2">
              <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#2d3f5e', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '16px' }}>
                Project
              </div>
              {[['About', '#'], ['Contact', '#'], ['GitHub', 'https://github.com']].map(([label, href]) => (
                <div key={label} style={{ marginBottom: '10px' }}>
                  <a href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noreferrer"
                    style={{ color: '#64748b', fontSize: '0.875rem', textDecoration: 'none', transition: 'color 0.15s' }}
                    onMouseEnter={(e) => e.currentTarget.style.color = '#94a3b8'}
                    onMouseLeave={(e) => e.currentTarget.style.color = '#64748b'}>
                    {label}
                  </a>
                </div>
              ))}
            </div>

          </div>

          <div style={{
            paddingTop: '28px', borderTop: '1px solid #1e2d4a',
            display: 'flex', justifyContent: 'space-between',
            alignItems: 'center', flexWrap: 'wrap', gap: '12px',
          }}>
            <span style={{ fontSize: '0.8rem', color: '#2d3f5e' }}>
              © 2026 SkillSwap. Built by{' '}
              <span style={{ color: '#3b82f6' }}>Mouhcine Ighir</span>.
            </span>
            <div style={{ display: 'flex', gap: '6px' }}>
              {['React', 'Laravel', 'MySQL'].map((t) => (
                <span key={t} style={{
                  fontSize: '0.72rem', padding: '3px 10px', borderRadius: '20px',
                  backgroundColor: 'rgba(59,130,246,0.06)', color: '#2d3f5e',
                  border: '1px solid #1e2d4a',
                }}>{t}</span>
              ))}
            </div>
          </div>
        </div>
      </footer>

    </div>
  );
}