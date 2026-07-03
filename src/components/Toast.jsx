import { useEffect, useState } from 'react';

export function Toast({ message, type = 'success', onClose }) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false);
      setTimeout(onClose, 300);
    }, 3500);
    return () => clearTimeout(timer);
  }, []);

  const colors = {
    success: { bg: '#0d1f1a', border: 'rgba(52,211,153,0.3)', color: '#34d399', icon: '✓' },
    error:   { bg: '#1f0d0d', border: 'rgba(239,68,68,0.3)',   color: '#f87171', icon: '✕' },
    info:    { bg: '#0d1526', border: 'rgba(59,130,246,0.3)',  color: '#60a5fa', icon: 'ℹ' },
  };
  const c = colors[type] || colors.info;

  return (
    <div style={{
      position: 'fixed', bottom: '24px', right: '24px',
      zIndex: 9999, transition: 'all 0.3s ease',
      opacity: visible ? 1 : 0,
      transform: visible ? 'translateY(0)' : 'translateY(20px)',
    }}>
      <div style={{
        backgroundColor: '#0d1526',
        border: `1px solid ${c.border}`,
        borderRadius: '12px',
        padding: '14px 20px',
        display: 'flex', alignItems: 'center', gap: '12px',
        minWidth: '280px', maxWidth: '400px',
        boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
      }}>
        <div style={{
          width: '28px', height: '28px', borderRadius: '50%',
          backgroundColor: c.border, color: c.color,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '13px', fontWeight: 700, flexShrink: 0,
        }}>
          {c.icon}
        </div>
        <span style={{ fontSize: '0.875rem', color: '#f1f5f9', flex: 1 }}>{message}</span>
        <button onClick={() => { setVisible(false); setTimeout(onClose, 300); }}
          style={{
            background: 'none', border: 'none', color: '#475569',
            cursor: 'pointer', fontSize: '16px', padding: '0', flexShrink: 0,
          }}>×</button>
      </div>
    </div>
  );
}