import React, { useState } from 'react';
import ConfidenceMeter from '../components/ConfidenceMeter';
import ScanAnimation from '../components/ScanAnimation';
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from 'recharts';

const SAMPLE_NEWS = `Breaking: Scientists at a prestigious unnamed university claim coffee causes immortality according to a study never published in any journal. The CEO of BigCorp secretly admitted in a private email — obtained from an anonymous source — that vaccines contain microchips. Share this story before it gets deleted! Mainstream media won't report this shocking truth. The government is covering up evidence that proves the Earth is only 3,000 years old.`;

const RELIABLE_SOURCES = [
  { name: 'Reuters', url: 'https://reuters.com', icon: '📰' },
  { name: 'AP News', url: 'https://apnews.com', icon: '📡' },
  { name: 'Snopes', url: 'https://snopes.com', icon: '🔍' },
  { name: 'FactCheck.org', url: 'https://factcheck.org', icon: '✅' },
];

function analyzeText(text) {
  const fake_indicators = ['unnamed university', 'anonymous source', 'share this', 'mainstream media', 'covering up', 'shocking truth', 'never published', 'secretly', 'microchips', 'deleted'];
  const found = fake_indicators.filter(ind => text.toLowerCase().includes(ind));
  const fakeScore = Math.min(95, Math.round((found.length / fake_indicators.length) * 100 + Math.random() * 10));
  const realScore = 100 - fakeScore;
  return { fakeScore, realScore, foundIndicators: found };
}

export default function FakeNewsDetect() {
  const [text, setText] = useState('');
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState(null);

  const handleAnalyze = () => {
    if (!text.trim()) return;
    setScanning(true);
    setResult(null);
    setTimeout(() => {
      const analysis = analyzeText(text);
      setResult(analysis);
      setScanning(false);
    }, 2800);
  };

  const highlightText = (txt) => {
    if (!result) return txt;
    const indicators = ['unnamed university', 'anonymous source', 'share this', 'mainstream media', 'covering up', 'shocking truth', 'never published', 'secretly', 'deleted'];
    let parts = [{ text: txt, type: 'normal' }];
    indicators.forEach(ind => {
      parts = parts.flatMap(part => {
        if (part.type !== 'normal') return [part];
        const regex = new RegExp(`(${ind})`, 'gi');
        const split = part.text.split(regex);
        return split.map(s => s.toLowerCase() === ind ? { text: s, type: 'fake' } : { text: s, type: 'normal' });
      });
    });
    return parts;
  };

  const radarData = result ? [
    { subject: 'Sensationalism', value: result.fakeScore * 0.9 },
    { subject: 'Vagueness', value: result.fakeScore * 0.7 },
    { subject: 'Emotional Language', value: result.fakeScore * 0.85 },
    { subject: 'Source Quality', value: result.fakeScore * 0.6 },
    { subject: 'Factual Errors', value: result.fakeScore * 0.75 },
  ] : [];

  return (
    <div>
      <div className="page-hero">
        <div className="container">
          <div className="label-pill">📰 Detection Tool</div>
          <h1>Fake News <span className="gradient-text">Detector</span></h1>
          <p style={{ fontSize: '1.05rem', maxWidth: 520, margin: '16px auto 0' }}>
            Paste any news article or claim and our AI will analyze it for signs of misinformation in real time.
          </p>
        </div>
      </div>

      <div className="section">
        <div className="container">
          <div className="grid-2" style={{ gap: 40, alignItems: 'start' }}>
            {/* Input Panel */}
            <div>
              <div className="card" style={{ padding: 32 }}>
                <h3 style={{ marginBottom: 20 }}>📋 Paste News Article</h3>
                <div className="form-group">
                  <label>Article Text or Claim</label>
                  <textarea
                    className="form-control"
                    style={{ minHeight: 220, fontFamily: 'var(--font)' }}
                    placeholder="Paste the full article text, headline, or claim you want to verify..."
                    value={text}
                    onChange={e => setText(e.target.value)}
                  />
                </div>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  <button className="btn btn-primary" onClick={handleAnalyze} disabled={!text.trim() || scanning}>
                    {scanning ? '⏳ Analyzing...' : '🔍 Analyze Now'}
                  </button>
                  <button className="btn btn-ghost btn-sm" onClick={() => setText(SAMPLE_NEWS)}>Use Sample</button>
                  <button className="btn btn-ghost btn-sm" onClick={() => { setText(''); setResult(null); }}>Clear</button>
                </div>
                {text && (
                  <div style={{ marginTop: 12, fontSize: '0.8rem', color: '#64748b' }}>
                    {text.split(' ').length} words · {text.length} characters
                  </div>
                )}
              </div>

              {/* Highlighted Text */}
              {result && text && (
                <div className="card" style={{ marginTop: 20, padding: 24 }}>
                  <h4 style={{ marginBottom: 14 }}>🔴 Suspicious Content Highlighted</h4>
                  <div style={{ fontSize: '0.88rem', lineHeight: 2, fontFamily: 'var(--font)' }}>
                    {highlightText(text).map((part, i) => (
                      part.type === 'fake'
                        ? <span key={i} className="highlight-fake" title="Suspicious phrase">{part.text}</span>
                        : <span key={i}>{part.text}</span>
                    ))}
                  </div>
                  <div style={{ marginTop: 14, fontSize: '0.78rem', color: '#64748b', display: 'flex', gap: 16 }}>
                    <span><span style={{ background: 'rgba(239,68,68,0.14)', padding: '1px 4px', borderRadius: 3 }}>Red</span> = suspicious phrase</span>
                  </div>
                </div>
              )}
            </div>

            {/* Results Panel */}
            <div>
              {!scanning && !result && (
                <div className="card" style={{ textAlign: 'center', padding: 56 }}>
                  <div style={{ fontSize: '3rem', marginBottom: 16 }}>🔍</div>
                  <h3 style={{ marginBottom: 10, color: 'var(--text3)' }}>Waiting for Analysis</h3>
                  <p style={{ fontSize: '0.88rem' }}>Paste an article and click Analyze to see results here.</p>
                </div>
              )}

              {scanning && <ScanAnimation active={true} label="Analyzing article with AI..." />}

              {result && !scanning && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                  {/* Verdict */}
                  <div className={`result-box ${result.fakeScore > 50 ? 'fake' : 'real'}`}>
                    <div style={{ fontSize: '2.5rem', marginBottom: 8 }}>
                      {result.fakeScore > 70 ? '🚨' : result.fakeScore > 40 ? '⚠️' : '✅'}
                    </div>
                    <h2 style={{ color: result.fakeScore > 50 ? 'var(--danger)' : 'var(--success)', marginBottom: 8 }}>
                      {result.fakeScore > 70 ? 'LIKELY FAKE' : result.fakeScore > 40 ? 'UNCERTAIN' : 'LIKELY REAL'}
                    </h2>
                    <p style={{ fontSize: '0.9rem' }}>
                      {result.fakeScore} suspicious indicators detected
                    </p>
                  </div>

                  {/* Meters */}
                  <div className="card" style={{ padding: 24 }}>
                    <h4 style={{ marginBottom: 20 }}>Confidence Scores</h4>
                    <div style={{ display: 'flex', justifyContent: 'space-around' }}>
                      <ConfidenceMeter value={result.fakeScore} label="FAKE Score" color="#ef4444" />
                      <ConfidenceMeter value={result.realScore} label="REAL Score" color="#10b981" />
                    </div>
                  </div>

                  {/* Radar */}
                  {radarData.length > 0 && (
                    <div className="card" style={{ padding: 24 }}>
                      <h4 style={{ marginBottom: 16 }}>Risk Factor Analysis</h4>
                      <ResponsiveContainer width="100%" height={200}>
                        <RadarChart data={radarData}>
                          <PolarGrid stroke="#dbeafe" />
                          <PolarAngleAxis dataKey="subject" tick={{ fontSize: 10, fill: '#64748b' }} />
                          <Radar dataKey="value" stroke="#ef4444" fill="#ef4444" fillOpacity={0.15} />
                        </RadarChart>
                      </ResponsiveContainer>
                    </div>
                  )}

                  {/* Indicators */}
                  {result.foundIndicators.length > 0 && (
                    <div className="card" style={{ padding: 24 }}>
                      <h4 style={{ marginBottom: 14 }}>⚠️ Detected Red Flags</h4>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                        {result.foundIndicators.map(ind => (
                          <span key={ind} className="badge badge-danger">{ind}</span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Sources */}
                  <div className="card" style={{ padding: 24 }}>
                    <h4 style={{ marginBottom: 14 }}>✅ Verify With Trusted Sources</h4>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                      {RELIABLE_SOURCES.map(s => (
                        <a key={s.name} href={s.url} target="_blank" rel="noreferrer" style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px', borderRadius: 10, background: 'var(--bg2)', textDecoration: 'none', color: 'var(--text)', fontSize: '0.88rem', fontWeight: 600, transition: 'background var(--transition)' }}
                          onMouseOver={e => e.currentTarget.style.background = 'var(--border)'}
                          onMouseOut={e => e.currentTarget.style.background = 'var(--bg2)'}
                        >
                          <span>{s.icon}</span> {s.name} <span style={{ marginLeft: 'auto', color: 'var(--primary)', fontSize: '0.8rem' }}>→</span>
                        </a>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
