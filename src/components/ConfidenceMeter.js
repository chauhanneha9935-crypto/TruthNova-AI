import React, { useEffect, useState } from 'react';

export default function ConfidenceMeter({ value = 0, label = 'Confidence', color }) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    let frame;
    const start = Date.now();
    const duration = 1200;
    const animate = () => {
      const elapsed = Date.now() - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(eased * value));
      if (progress < 1) frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [value]);

  const getColor = () => {
    if (color) return color;
    if (value >= 70) return '#ef4444';
    if (value >= 40) return '#f59e0b';
    return '#10b981';
  };

  const c = getColor();
  const r = 54;
  const circ = 2 * Math.PI * r;
  const dash = (display / 100) * circ * 0.75;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
      <div style={{ position: 'relative', width: 140, height: 140 }}>
        <svg viewBox="0 0 120 120" width={140} height={140}>
          <circle cx="60" cy="60" r={r} fill="none" stroke="#e2e8f0" strokeWidth="10"
            strokeDasharray={`${circ * 0.75} ${circ * 0.25}`}
            strokeDashoffset={circ * 0.125} strokeLinecap="round" transform="rotate(135 60 60)" />
          <circle cx="60" cy="60" r={r} fill="none" stroke={c} strokeWidth="10"
            strokeDasharray={`${dash} ${circ - dash}`}
            strokeDashoffset={circ * 0.125} strokeLinecap="round"
            transform="rotate(135 60 60)"
            style={{ transition: 'stroke-dasharray 0.05s', filter: `drop-shadow(0 0 6px ${c}60)` }} />
          <text x="60" y="56" textAnchor="middle" fontSize="20" fontWeight="800" fill={c} fontFamily="'Syne',sans-serif">{display}%</text>
          <text x="60" y="74" textAnchor="middle" fontSize="9" fill="#94a3b8" fontFamily="'Space Grotesk',sans-serif">SCORE</text>
        </svg>
      </div>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontWeight: 700, fontSize: '0.9rem', color: c }}>{label}</div>
      </div>
    </div>
  );
}
