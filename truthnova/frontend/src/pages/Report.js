import React, { useState, useEffect } from 'react';
import { Link, useParams, useLocation } from 'react-router-dom';
import ConfidenceMeter from '../components/ConfidenceMeter';
import { BarChart, Bar, XAxis, YAxis, Tooltip, Cell, ResponsiveContainer } from 'recharts';
import { getHistoryItem } from '../utils/api';
import { getLocalScans } from '../utils/history';
import { exportAnalysisPDF } from '../utils/pdfReport';

const SAMPLE_REPORT = {
  id: 'TNR-SAMPLE-001',
  date: new Date().toUTCString(),
  type: 'Fake News Detection (Sample)',
  content: 'Scientists at unnamed university claim coffee causes immortality according to an unpublished study...',
  prediction: 'FAKE',
  verdict: 'FAKE',
  fakeScore: 94,
  realScore: 6,
  confidence: 94,
  indicators: ['unnamed university', 'never published in any journal', 'causes immortality'],
  breakdown: [
    { name: 'Fake Probability', score: 94 },
    { name: 'Real Probability', score: 6 },
    { name: 'Model Confidence', score: 94 },
  ],
  aiExplanation: 'Run any scan from Fake News, Image, Video, Audio, or AI Text detectors to automatically view its live forensic report here.',
};

export default function Report() {
  const { id } = useParams();
  const location = useLocation();
  const [report, setReport] = useState(SAMPLE_REPORT);
  const [printing, setPrinting] = useState(false);

  useEffect(() => {
    const buildFromData = (data, fallbackLabel) => {
      const pred = data.prediction || 'UNCERTAIN';
      const fakeScore = Math.round(data.fake_probability ?? data.fake_score ?? data.fakeScore ?? 50);
      const realScore = Math.round(data.real_probability ?? data.real_score ?? data.realScore ?? (100 - fakeScore));
      const conf = Math.round(data.confidence ?? Math.max(fakeScore, realScore));
      const artifacts = data.artifacts_detected || data.artifacts || data.found_indicators || data.found_ai_phrases || [];

      setReport({
        id: data.id || id || 'TNR-LIVE',
        date: data.timestamp || data.created_at || new Date().toUTCString(),
        type: `${(data.type || data.media_type || 'Media').toUpperCase()} Forensic Analysis`,
        content: fallbackLabel || data.target_label || data.filename || data.domain || 'Analyzed Submission',
        prediction: pred,
        verdict: data.verdict || pred,
        fakeScore,
        realScore,
        confidence: conf,
        indicators: artifacts,
        breakdown: [
          { name: 'Fake Risk', score: fakeScore },
          { name: 'Authentic Score', score: realScore },
          { name: 'Confidence', score: conf },
        ],
        aiExplanation: data.explanation || 'Evaluated using TruthNova AI calibrated multi-modal ensemble.',
      });
    };

    if (location.state?.scan) {
      const s = location.state.scan;
      buildFromData(s.payload || s, s.target_label);
      return;
    }

    if (id) {
      getHistoryItem(id)
        .then(data => buildFromData(data, data.target_label))
        .catch(() => {
          const local = getLocalScans().find(item => item.id === id);
          if (local) buildFromData(local.payload || local, local.target_label);
        });
    } else {
      const local = getLocalScans()[0];
      if (local) buildFromData(local.payload || local, local.target_label);
    }
  }, [id, location.state]);

  const handlePrint = () => {
    setPrinting(true);
    setTimeout(() => { window.print(); setPrinting(false); }, 300);
  };

  const handleDownloadPDF = () => {
    exportAnalysisPDF({
      mediaType: report.type,
      filename: report.content,
      verdict: report.verdict,
      prediction: report.prediction,
      realScore: report.realScore,
      fakeScore: report.fakeScore,
      confidence: report.confidence,
      explanation: report.aiExplanation,
      artifacts: report.indicators,
      reportId: report.id,
    });
  };

  const getColor = (v) => v > 60 ? '#ef4444' : v > 40 ? '#f59e0b' : '#10b981';
  const isFake = report.prediction === 'FAKE';
  const isReal = report.prediction === 'REAL';

  return (
    <div>
      <div className="page-hero">
        <div className="container">
          <div className="label-pill">📋 Verification Report</div>
          <h1>Analysis <span className="gradient-text">Report</span></h1>
          <p style={{ maxWidth: 520, margin: '16px auto 0' }}>Comprehensive AI-generated forensic report with confidence scores, evidence, and PDF export.</p>
        </div>
      </div>

      <div className="section">
        <div className="container-sm">
          <div className="card" style={{ padding: 32, marginBottom: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 20 }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: '#94a3b8', background: 'var(--bg2)', padding: '4px 12px', borderRadius: 50, border: '1px solid var(--border)' }}>
                    Report #{report.id.slice(0, 14)}
                  </div>
                  <span className={`badge ${isFake ? 'badge-danger' : isReal ? 'badge-success' : 'badge-warning'}`}>{report.verdict}</span>
                </div>
                <h2 style={{ marginBottom: 8 }}>{report.type}</h2>
                <p style={{ fontSize: '0.86rem' }}>Generated: {report.date}</p>
              </div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button className="btn btn-primary" onClick={handlePrint} disabled={printing}>
                  {printing ? '⏳ Preparing...' : '🖨️ Print Report'}
                </button>
                <button className="btn btn-secondary" onClick={handleDownloadPDF}>
                  📥 Download PDF
                </button>
              </div>
            </div>
          </div>

          <div className="card" style={{ padding: 28, marginBottom: 24 }}>
            <h3 style={{ marginBottom: 14 }}>📄 Target Content</h3>
            <div style={{ background: 'var(--bg2)', borderRadius: 10, padding: '16px 20px', fontSize: '0.9rem', lineHeight: 1.7, fontStyle: 'italic', color: 'var(--text2)', borderLeft: '4px solid var(--primary)' }}>
              "{report.content}"
            </div>
          </div>

          <div className={`result-box ${isFake ? 'fake' : isReal ? 'real' : 'uncertain'}`} style={{ marginBottom: 24 }}>
            <div style={{ fontSize: '3rem', marginBottom: 12 }}>{isFake ? '🚨' : isReal ? '✅' : '⚠️'}</div>
            <h2 style={{ color: isFake ? 'var(--danger)' : isReal ? 'var(--success)' : 'var(--warning)', marginBottom: 8, fontSize: '2rem' }}>VERDICT: {report.verdict}</h2>
            <p>Calibrated ensemble confidence: {report.confidence}%.</p>
          </div>

          <div className="card" style={{ padding: 28, marginBottom: 24 }}>
            <h3 style={{ marginBottom: 24 }}>📊 Detection Scores</h3>
            <div style={{ display: 'flex', justifyContent: 'space-around', flexWrap: 'wrap', gap: 20 }}>
              <ConfidenceMeter value={report.fakeScore} label="FAKE Score" color="#ef4444" />
              <ConfidenceMeter value={report.realScore} label="REAL Score" color="#10b981" />
            </div>
          </div>

          <div className="card" style={{ padding: 28, marginBottom: 24 }}>
            <h3 style={{ marginBottom: 20 }}>🔬 Score Distribution</h3>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={report.breakdown} layout="vertical" margin={{ left: 10, right: 20, top: 0, bottom: 0 }}>
                <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11 }} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} width={130} />
                <Tooltip formatter={v => [`${v}%`, 'Score']} />
                <Bar dataKey="score" radius={[0, 4, 4, 0]}>
                  {report.breakdown.map((entry, i) => <Cell key={i} fill={getColor(entry.score)} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="card" style={{ padding: 28, marginBottom: 24, borderColor: 'rgba(14,165,233,0.25)', background: 'linear-gradient(135deg,rgba(14,165,233,0.04),rgba(99,102,241,0.04))' }}>
            <h3 style={{ marginBottom: 14 }}>🧠 Explainable AI Summary</h3>
            <p style={{ lineHeight: 1.8, fontSize: '0.95rem' }}>{report.aiExplanation}</p>
          </div>

          {report.indicators && report.indicators.length > 0 && (
            <div className="card" style={{ padding: 28, marginBottom: 24 }}>
              <h3 style={{ marginBottom: 16 }}>🔬 Detected Evidence & Indicators</h3>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                {report.indicators.map((ind, idx) => (
                  <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: 6, background: isFake ? 'rgba(239,68,68,0.07)' : 'rgba(16,185,129,0.07)', border: `1.5px solid ${isFake ? 'rgba(239,68,68,0.2)' : 'rgba(16,185,129,0.2)'}`, borderRadius: 8, padding: '8px 14px', fontSize: '0.85rem', fontWeight: 600, color: isFake ? '#dc2626' : '#059669' }}>
                    {isFake ? '🔴' : '🟢'} {ind}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div style={{ textAlign: 'center', padding: '24px 0', borderTop: '1.5px solid var(--border)', color: '#94a3b8', fontSize: '0.8rem' }}>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 14 }}>
              <Link to="/dashboard" className="btn btn-secondary btn-sm">← Dashboard</Link>
              <Link to="/detect/auto" className="btn btn-primary btn-sm">New Analysis</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
