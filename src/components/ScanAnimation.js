import React from 'react';

export default function ScanAnimation({ active, label = 'Analyzing...' }) {
  if (!active) return null;
  return (
    <div style={{ textAlign: 'center', padding: '40px 20px' }}>
      <div style={{ position: 'relative', width: 80, height: 80, margin: '0 auto 20px' }}>
        {[0, 1, 2].map(i => (
          <div key={i} style={{
            position: 'absolute', inset: 0, borderRadius: '50%',
            border: '2px solid #0ea5e9', opacity: 0,
            animation: `ripple 1.8s ${i * 0.6}s ease-out infinite`
          }} />
        ))}
        <div style={{
          position: 'absolute', inset: 12,
          background: 'linear-gradient(135deg,#0ea5e9,#6366f1)',
          borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '1.6rem'
        }}>🔍</div>
      </div>
      <div style={{ fontWeight: 700, color: '#0f172a', marginBottom: 8 }}>{label}</div>
      <div style={{ display: 'flex', justifyContent: 'center', gap: 6 }}>
        {['Fetching data', 'Running AI model', 'Computing scores'].map((s, i) => (
          <span key={s} style={{
            background: 'rgba(14,165,233,0.08)', border: '1px solid rgba(14,165,233,0.2)',
            borderRadius: 50, padding: '3px 10px', fontSize: '0.75rem', color: '#0ea5e9',
            animation: `pulse 1.2s ${i * 0.2}s ease-in-out infinite`
          }}>{s}</span>
        ))}
      </div>
      <style>{`
        @keyframes ripple { 0% { transform: scale(0.8); opacity: 0.8; } 100% { transform: scale(2.5); opacity: 0; } }
        @keyframes pulse { 0%,100% { opacity: 0.5; } 50% { opacity: 1; } }
      `}</style>
    </div>
  );
}
