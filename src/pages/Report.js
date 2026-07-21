import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import ConfidenceMeter from '../components/ConfidenceMeter';
import { BarChart, Bar, XAxis, YAxis, Tooltip, Cell, ResponsiveContainer, PieChart, Pie } from 'recharts';

const SAMPLE_REPORT = {
  id: 'TNR-2025-001847',
  date: 'January 14, 2025, 14:32 UTC',
  type: 'Fake News Detection',
  content: 'Scientists at unnamed university claim coffee causes immortality...',
  verdict: 'FAKE',
  fakeScore: 87,
  realScore: 13,
  indicators: ['Vague sourcing', 'Sensational claims', 'No peer review', 'Anonymous sources', 'Share-bait language', 'Conspiracy framing'],
  breakdown: [
    { name: 'Sensationalism', score: 92 },
    { name: 'Source Quality', score: 78 },
    { name: 'Factual Accuracy', score: 85 },
    { name: 'Emotional Language', score: 88 },
    { name: 'Claim Verifiability', score: 81 },
  ],
  aiExplanation: 'The article scores extremely high on misinformation indicators due to (1) vague sourcing — "unnamed university" with no citation; (2) extraordinary unverified medical claims; (3) urgency/fear language designed to prompt sharing; (4) no author attribution; and (5) absence of any corroborating sources from established scientific or medical databases.',
};

export default function Report() {
  const [printing, setPrinting] = useState(false);
  const report = SAMPLE_REPORT;

  const handlePrint = () => {
    setPrinting(true);
    setTimeout(() => { window.print(); setPrinting(false); }, 300);
  };

  const getColor = (v) => v > 70 ? '#ef4444' : v > 40 ? '#f59e0b' : '#10b981';

  return (
    <div>
      <div className="page-hero">
        <div className="container">
          <div className="label-pill">📋 Verification Report</div>
          <h1>Analysis <span className="gradient-text">Report</span></h1>
          <p style={{ maxWidth: 520, margin: '16px auto 0' }}>Comprehensive AI-generated verification report with confidence scores, evidence, and explanations.</p>
        </div>
      </div>

      <div className="section">
        <div className="container-sm">
          {/* Report Header */}
          <div className="card" style={{ padding: 32, marginBottom: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 20 }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: '#94a3b8', background: 'var(--bg2)', padding: '4px 12px', borderRadius: 50, border: '1px solid var(--border)' }}>
                    Report #{report.id}
                  </div>
                  <span className="badge badge-danger">{report.verdict}</span>
                </div>
                <h2 style={{ marginBottom: 8 }}>{report.type}</h2>
                <p style={{ fontSize: '0.86rem' }}>Generated: {report.date}</p>
              </div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button className="btn btn-primary" onClick={handlePrint} disabled={printing}>
                  {printing ? '⏳ Preparing...' : '🖨️ Print Report'}
                </button>
                <button className="btn btn-secondary" onClick={() => alert('Download feature available in Pro plan')}>
                  📥 Download PDF
                </button>
                <button className="btn btn-ghost btn-sm" onClick={() => navigator.clipboard?.writeText(window.location.href).then(() => alert('Link copied!'))}>
                  🔗 Share
                </button>
              </div>
            </div>
          </div>

          {/* Content summary */}
          <div className="card" style={{ padding: 28, marginBottom: 24 }}>
            <h3 style={{ marginBottom: 14 }}>📄 Content Summary</h3>
            <div style={{ background: 'var(--bg2)', borderRadius: 10, padding: '16px 20px', fontSize: '0.9rem', lineHeight: 1.7, fontStyle: 'italic', color: 'var(--text2)', borderLeft: '4px solid var(--primary)' }}>
              "{report.content}"
            </div>
          </div>

          {/* Verdict banner */}
          <div className={`result-box fake`} style={{ marginBottom: 24 }}>
            <div style={{ fontSize: '3rem', marginBottom: 12 }}>🚨</div>
            <h2 style={{ color: 'var(--danger)', marginBottom: 8, fontSize: '2rem' }}>VERDICT: {report.verdict}</h2>
            <p>This content has been classified as likely misinformation with {report.fakeScore}% confidence.</p>
          </div>

          {/* Scores */}
          <div className="card" style={{ padding: 28, marginBottom: 24 }}>
            <h3 style={{ marginBottom: 24 }}>📊 Detection Scores</h3>
            <div style={{ display: 'flex', justifyContent: 'space-around', flexWrap: 'wrap', gap: 20 }}>
              <ConfidenceMeter value={report.fakeScore} label="FAKE Score" color="#ef4444" />
              <ConfidenceMeter value={report.realScore} label="REAL Score" color="#10b981" />
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: '2.4rem', color: '#ef4444', marginBottom: 4 }}>HIGH</div>
                <div style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: 600 }}>RISK LEVEL</div>
              </div>
            </div>
          </div>

          {/* Factor breakdown chart */}
          <div className="card" style={{ padding: 28, marginBottom: 24 }}>
            <h3 style={{ marginBottom: 20 }}>🔬 Risk Factor Breakdown</h3>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={report.breakdown} layout="vertical" margin={{ left: 10, right: 20, top: 0, bottom: 0 }}>
                <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11 }} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} width={130} />
                <Tooltip formatter={v => [`${v}%`, 'Risk Score']} />
                <Bar dataKey="score" radius={[0, 4, 4, 0]}>
                  {report.breakdown.map((entry, i) => <Cell key={i} fill={getColor(entry.score)} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* AI Explanation */}
          <div className="card" style={{ padding: 28, marginBottom: 24, borderColor: 'rgba(14,165,233,0.25)', background: 'linear-gradient(135deg,rgba(14,165,233,0.04),rgba(99,102,241,0.04))' }}>
            <h3 style={{ marginBottom: 14 }}>🧠 Explainable AI — Why Is This Fake?</h3>
            <p style={{ lineHeight: 1.8, fontSize: '0.95rem' }}>{report.aiExplanation}</p>
          </div>

          {/* Indicators */}
          <div className="card" style={{ padding: 28, marginBottom: 24 }}>
            <h3 style={{ marginBottom: 16 }}>⚠️ Detected Indicators</h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              {report.indicators.map(ind => (
                <div key={ind} style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'rgba(239,68,68,0.07)', border: '1.5px solid rgba(239,68,68,0.2)', borderRadius: 8, padding: '8px 14px', fontSize: '0.85rem', fontWeight: 600, color: '#dc2626' }}>
                  🔴 {ind}
                </div>
              ))}
            </div>
          </div>

          {/* Recommendations */}
          <div className="card" style={{ padding: 28, marginBottom: 24 }}>
            <h3 style={{ marginBottom: 16 }}>✅ Recommendations</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {[
                'Do not share or republish this content without independent verification.',
                'Cross-reference claims with Reuters, AP News, or dedicated fact-checkers.',
                'Look for the original primary source of any statistical claims.',
                'Check if peer-reviewed research exists to support extraordinary claims.',
                'Report this content to platform moderators if encountered on social media.',
              ].map((rec, i) => (
                <div key={i} style={{ display: 'flex', gap: 12, padding: '12px 16px', background: 'rgba(16,185,129,0.06)', borderRadius: 8, border: '1px solid rgba(16,185,129,0.15)', fontSize: '0.88rem' }}>
                  <span style={{ color: '#10b981', fontWeight: 700, flexShrink: 0 }}>{i + 1}.</span>
                  <span>{rec}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Footer */}
          <div style={{ textAlign: 'center', padding: '24px 0', borderTop: '1.5px solid var(--border)', color: '#94a3b8', fontSize: '0.8rem' }}>
            <p>Generated by TruthNova AI · Report ID: {report.id} · {report.date}</p>
            <p style={{ marginTop: 6 }}>This report is for informational purposes. Always consult multiple sources for critical decisions.</p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 14, marginTop: 20 }}>
              <Link to="/dashboard" className="btn btn-secondary btn-sm">← Dashboard</Link>
              <Link to="/detect/news" className="btn btn-primary btn-sm">New Analysis</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
