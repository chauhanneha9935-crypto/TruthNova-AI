import React from 'react';

export default function LoadingScreen() {
  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(240,247,255,0.92)',
      backdropFilter: 'blur(8px)', display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center', zIndex: 9999
    }}>
      <div style={{ position: 'relative', width: 64, height: 64, marginBottom: 24 }}>
        <div style={{
          width: 64, height: 64, border: '3px solid #dbeafe',
          borderTop: '3px solid #0ea5e9', borderRadius: '50%',
          animation: 'spin 0.8s linear infinite'
        }} />
        <div style={{
          position: 'absolute', inset: 12, background: 'linear-gradient(135deg,#0ea5e9,#6366f1)',
          borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: 'white', fontSize: '1.2rem', fontWeight: 700
        }}>T</div>
      </div>
      <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 700, fontSize: '1.1rem', color: '#0f172a' }}>
        TruthNova AI
      </div>
      <div style={{ color: '#64748b', fontSize: '0.85rem', marginTop: 6 }}>Loading...</div>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}
