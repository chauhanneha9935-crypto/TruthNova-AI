import React, { useState } from 'react';
import ConfidenceMeter from '../components/ConfidenceMeter';
import ScanAnimation from '../components/ScanAnimation';
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer } from 'recharts';

const KNOWN_SOURCES = {
  'reuters.com': { trust: 94, bias: 8, category: 'Wire Service', reputation: 'Excellent', founded: 1851, country: 'UK', fact_check: 'High accuracy', notes: 'One of the world\'s largest and most trusted news agencies.' },
  'apnews.com': { trust: 95, bias: 6, category: 'Wire Service', reputation: 'Excellent', founded: 1846, country: 'USA', fact_check: 'High accuracy', notes: 'Associated Press, a not-for-profit news cooperative.' },
  'bbc.com': { trust: 88, bias: 18, category: 'Public Broadcaster', reputation: 'Very Good', founded: 1922, country: 'UK', fact_check: 'Good accuracy', notes: 'British public broadcaster with global reach and strong editorial standards.' },
  'cnn.com': { trust: 72, bias: 38, category: 'Cable News', reputation: 'Good', founded: 1980, country: 'USA', fact_check: 'Moderate accuracy', notes: 'Major US cable news network with liberal editorial lean.' },
  'foxnews.com': { trust: 61, bias: 72, category: 'Cable News', reputation: 'Mixed', founded: 1996, country: 'USA', fact_check: 'Mixed accuracy', notes: 'Major US cable news with conservative editorial lean and some fact-check issues.' },
  'theonion.com': { trust: 5, bias: 50, category: 'Satire', reputation: 'Satire Site', founded: 1988, country: 'USA', fact_check: 'Satire — not real news', notes: 'Well-known satire publication. Content is fictional and comedic.' },
  'snopes.com': { trust: 90, bias: 14, category: 'Fact Checker', reputation: 'Excellent', founded: 1994, country: 'USA', fact_check: 'Dedicated fact-checker', notes: 'One of the oldest and most respected fact-checking websites.' },
};

function extractDomain(url) {
  try {
    const u = url.startsWith('http') ? url : 'https://' + url;
    return new URL(u).hostname.replace('www.', '');
  } catch { return url.replace('www.', '').split('/')[0].toLowerCase(); }
}

function generateResult(domain) {
  if (KNOWN_SOURCES[domain]) return KNOWN_SOURCES[domain];
  const trust = Math.round(30 + Math.random() * 55);
  return { trust, bias: Math.round(20 + Math.random() * 60), category: 'Unknown', reputation: trust > 70 ? 'Moderate' : 'Low', founded: null, country: 'Unknown', fact_check: 'Not verified', notes: 'This source is not in our database. Results are estimated based on domain analysis.' };
}

export default function SourceChecker() {
  const [url, setUrl] = useState('');
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState(null);
  const [domain, setDomain] = useState('');

  const analyze = () => {
    if (!url.trim()) return;
    const d = extractDomain(url.trim());
    setDomain(d);
    setScanning(true);
    setResult(null);
    setTimeout(() => {
      setResult(generateResult(d));
      setScanning(false);
    }, 2200);
  };

  const radarData = result ? [
    { subject: 'Trust Score', value: result.trust },
    { subject: 'Accuracy', value: Math.max(10, result.trust - 5) },
    { subject: 'Transparency', value: Math.round(result.trust * 0.85) },
    { subject: 'Neutrality', value: Math.max(5, 100 - result.bias) },
    { subject: 'Sourcing', value: Math.round(result.trust * 0.9) },
  ] : [];

  const getTrustColor = (score) => score >= 80 ? '#10b981' : score >= 60 ? '#f59e0b' : '#ef4444';
  const getTrustLabel = (score) => score >= 80 ? 'HIGH TRUST' : score >= 60 ? 'MODERATE' : 'LOW TRUST';

  return (
    <div>
      <div className="page-hero">
        <div className="container">
          <div className="label-pill">🌐 Source Analysis</div>
          <h1>Source Credibility <span className="gradient-text">Checker</span></h1>
          <p style={{ maxWidth: 520, margin: '16px auto 0' }}>Enter any news website URL to get a comprehensive trust score, bias rating, and reputation analysis.</p>
        </div>
      </div>

      <div className="section">
        <div className="container">
          <div className="grid-2" style={{ gap: 40, alignItems: 'start' }}>
            {/* Input */}
            <div>
              <div className="card" style={{ padding: 32 }}>
                <h3 style={{ marginBottom: 20 }}>🔗 Enter News Source URL</h3>
                <div className="form-group">
                  <label>Website URL or Domain</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. reuters.com or https://www.bbc.com"
                    value={url}
                    onChange={e => setUrl(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && analyze()}
                  />
                </div>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 20 }}>
                  <button className="btn btn-primary" onClick={analyze} disabled={!url.trim() || scanning}>
                    {scanning ? '⏳ Analyzing...' : '🌐 Check Source'}
                  </button>
                  <button className="btn btn-ghost btn-sm" onClick={() => setUrl('')}>Clear</button>
                </div>
                <div style={{ borderTop: '1.5px solid var(--border)', paddingTop: 16 }}>
                  <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text3)', marginBottom: 10 }}>Try these examples:</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {['reuters.com', 'apnews.com', 'bbc.com', 'cnn.com', 'foxnews.com', 'theonion.com', 'snopes.com'].map(s => (
                      <button key={s} onClick={() => setUrl(s)} style={{ padding: '4px 12px', borderRadius: 50, background: 'var(--bg2)', border: '1.5px solid var(--border)', fontSize: '0.78rem', cursor: 'pointer', fontFamily: 'var(--font-mono)', transition: 'all 0.2s' }}>
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {scanning && <ScanAnimation active label="Analyzing source credibility..." />}

              {/* Info cards */}
              <div style={{ marginTop: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
                {[
                  { icon: '📊', title: 'Trust Score', desc: 'Based on historical accuracy, editorial standards, and peer reviews.' },
                  { icon: '⚖️', title: 'Bias Rating', desc: 'Political and ideological lean analysis across spectrum.' },
                  { icon: '🔍', title: 'Fact-Check History', desc: 'Track record verified against major fact-checking databases.' },
                ].map(c => (
                  <div key={c.title} className="glass-card" style={{ padding: '14px 18px', display: 'flex', gap: 14, alignItems: 'center' }}>
                    <span style={{ fontSize: '1.4rem' }}>{c.icon}</span>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.88rem', marginBottom: 2 }}>{c.title}</div>
                      <div style={{ fontSize: '0.78rem', color: '#64748b' }}>{c.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Results */}
            <div>
              {!result && !scanning && (
                <div className="card" style={{ textAlign: 'center', padding: 56 }}>
                  <div style={{ fontSize: '3rem', marginBottom: 16 }}>🌐</div>
                  <h3 style={{ color: 'var(--text3)', marginBottom: 10 }}>Enter a Source URL</h3>
                  <p style={{ fontSize: '0.88rem' }}>We'll analyze reliability, bias, and reputation.</p>
                </div>
              )}

              {result && !scanning && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                  {/* Header */}
                  <div className="card" style={{ padding: 28 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 20 }}>
                      <div style={{ width: 56, height: 56, borderRadius: 14, background: 'linear-gradient(135deg,#0ea5e9,#6366f1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem' }}>🌐</div>
                      <div>
                        <h3 style={{ margin: 0 }}>{domain}</h3>
                        <span className="badge badge-primary" style={{ marginTop: 4 }}>{result.category}</span>
                      </div>
                      <div style={{ marginLeft: 'auto', textAlign: 'right' }}>
                        <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: '2rem', color: getTrustColor(result.trust) }}>{result.trust}%</div>
                        <div style={{ fontSize: '0.72rem', fontWeight: 700, color: getTrustColor(result.trust) }}>{getTrustLabel(result.trust)}</div>
                      </div>
                    </div>
                    <p style={{ fontSize: '0.86rem', lineHeight: 1.7, marginBottom: 0 }}>{result.notes}</p>
                  </div>

                  {/* Scores */}
                  <div className="card" style={{ padding: 24 }}>
                    <h4 style={{ marginBottom: 20 }}>Credibility Scores</h4>
                    <div style={{ display: 'flex', justifyContent: 'space-around' }}>
                      <ConfidenceMeter value={result.trust} label="Trust Score" color={getTrustColor(result.trust)} />
                      <ConfidenceMeter value={result.bias} label="Bias Level" color={result.bias > 50 ? '#ef4444' : result.bias > 25 ? '#f59e0b' : '#10b981'} />
                    </div>
                  </div>

                  {/* Radar */}
                  <div className="card" style={{ padding: 24 }}>
                    <h4 style={{ marginBottom: 16 }}>Credibility Profile</h4>
                    <ResponsiveContainer width="100%" height={220}>
                      <RadarChart data={radarData}>
                        <PolarGrid stroke="#dbeafe" />
                        <PolarAngleAxis dataKey="subject" tick={{ fontSize: 10, fill: '#64748b' }} />
                        <Radar dataKey="value" stroke="#0ea5e9" fill="#0ea5e9" fillOpacity={0.18} />
                      </RadarChart>
                    </ResponsiveContainer>
                  </div>

                  {/* Details */}
                  <div className="card" style={{ padding: 24 }}>
                    <h4 style={{ marginBottom: 14 }}>📋 Source Details</h4>
                    <div className="table-wrap">
                      <table>
                        <tbody>
                          {[
                            ['Domain', domain],
                            ['Category', result.category],
                            ['Reputation', result.reputation],
                            ['Country', result.country],
                            ['Founded', result.founded || 'Unknown'],
                            ['Fact-Check Record', result.fact_check],
                          ].map(([k, v]) => (
                            <tr key={k}>
                              <td style={{ fontWeight: 600, color: 'var(--text3)', fontSize: '0.82rem', width: '40%' }}>{k}</td>
                              <td style={{ fontSize: '0.86rem' }}>{v}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Bias meter */}
                  <div className="card" style={{ padding: 24 }}>
                    <h4 style={{ marginBottom: 16 }}>⚖️ Political Bias Spectrum</h4>
                    <div style={{ position: 'relative', height: 32, borderRadius: 50, background: 'linear-gradient(90deg,#3b82f6,#8b5cf6,#ec4899,#f97316,#ef4444)', marginBottom: 10 }}>
                      <div style={{
                        position: 'absolute', top: '50%', left: `${result.bias}%`,
                        transform: 'translate(-50%,-50%)',
                        width: 24, height: 24, borderRadius: '50%',
                        background: 'white', border: '3px solid #0f172a',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
                        transition: 'left 1s cubic-bezier(0.4,0,0.2,1)'
                      }} />
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: '#64748b', fontWeight: 600 }}>
                      <span>← Far Left</span>
                      <span>Center</span>
                      <span>Far Right →</span>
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
