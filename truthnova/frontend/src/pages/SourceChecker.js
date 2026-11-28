import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import ConfidenceMeter from '../components/ConfidenceMeter';
import ScanAnimation from '../components/ScanAnimation';
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer } from 'recharts';
import { analyzeSource } from '../utils/api';
import { saveLocalScan } from '../utils/history';

export default function SourceChecker() {
  const location = useLocation();
  const [url, setUrl] = useState('');
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState(null);
  const [domain, setDomain] = useState('');
  const [error, setError] = useState(null);

  useEffect(() => {
    if (location.state?.prefill) {
      setUrl(location.state.prefill);
      setResult(null);
      setError(null);
    }
  }, [location.state]);

  const handleAnalyze = async () => {
    if (!url.trim() || scanning) return;
    setScanning(true);
    setResult(null);
    setError(null);

    try {
      const data = await analyzeSource(url.trim());
      setDomain(data.domain || url.trim());
      const formatted = {
        trust: data.trust_score ?? 50,
        bias: data.bias_score ?? 50,
        category: data.category || 'General Media',
        reputation: data.reputation || 'Unknown',
        founded: data.founded || (data.in_database ? 'Registered Organization' : 'Independent Domain'),
        country: data.country || 'Global / Web',
        fact_check: data.fact_check || (data.in_database ? 'Verified in News Database' : 'Automated Algorithmic Assessment'),
        notes: data.in_database
          ? `Verified entry in TruthNova ${data.database_size || 105}+ domain index. Trust rating: ${data.trust_label}, political bias: ${data.bias_label}.`
          : `Heuristic domain evaluation for ${data.domain}. Evaluated based on TLD integrity, brand-spoof checks, and naming syntax.`,
        profile: data.credibility_profile || {},
      };
      setResult(formatted);

      saveLocalScan({
        id: data.id || `src-${Date.now()}`,
        media_type: 'source',
        target_label: data.domain || url.trim(),
        prediction: data.prediction || (formatted.trust >= 70 ? 'REAL' : formatted.trust <= 40 ? 'FAKE' : 'UNCERTAIN'),
        verdict: data.verdict || 'SOURCE CHECK',
        confidence: data.confidence ?? formatted.trust,
        fake_probability: data.fake_probability ?? (100 - formatted.trust),
        real_probability: data.real_probability ?? formatted.trust,
        created_at: data.timestamp || new Date().toISOString(),
        payload: { ...data, ...formatted },
      });
    } catch (err) {
      console.error('API analyzeSource error:', err);
      setError(err?.response?.data?.detail || 'Unable to connect to source verification service.');
    } finally {
      setScanning(false);
    }
  };

  const radarData = result ? [
    { subject: 'Trust Score', value: result.trust },
    { subject: 'Accuracy', value: result.profile?.accuracy ?? Math.max(10, result.trust - 5) },
    { subject: 'Transparency', value: result.profile?.transparency ?? Math.round(result.trust * 0.85) },
    { subject: 'Neutrality', value: result.profile?.neutrality ?? Math.max(5, 100 - result.bias) },
    { subject: 'Sourcing', value: result.profile?.sourcing ?? Math.round(result.trust * 0.9) },
  ] : [];

  const getTrustColor = (score) => score >= 80 ? '#10b981' : score >= 60 ? '#f59e0b' : '#ef4444';
  const getTrustLabel = (score) => score >= 80 ? 'HIGH TRUST' : score >= 60 ? 'MODERATE' : 'LOW TRUST';

  return (
    <div>
      <div className="page-hero">
        <div className="container">
          <div className="label-pill">🌐 Source Analysis</div>
          <h1>Source Credibility <span className="gradient-text">Checker</span></h1>
          <p style={{ maxWidth: 540, margin: '16px auto 0' }}>
            Enter any news website URL to get a trust score, bias rating, and brand-spoof check backed by 105+ verified journalistic records.
          </p>
        </div>
      </div>

      <div className="section">
        <div className="container">
          <div className="grid-2" style={{ gap: 40, alignItems: 'start' }}>
            <div>
              <div className="card" style={{ padding: 32 }}>
                <h3 style={{ marginBottom: 20 }}>🔗 Enter News Source URL</h3>
                {error && (
                  <div style={{ padding: '12px 16px', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 8, color: '#ef4444', marginBottom: 16, fontSize: '0.88rem' }}>
                    ⚠️ {error}
                  </div>
                )}
                <div className="form-group">
                  <label>Website URL or Domain</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. reuters.com or https://www.bbc.com"
                    value={url}
                    onChange={e => setUrl(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleAnalyze()}
                  />
                </div>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 20 }}>
                  <button className="btn btn-primary" onClick={handleAnalyze} disabled={!url.trim() || scanning}>
                    {scanning ? '⏳ Analyzing...' : '🌐 Check Source'}
                  </button>
                  <button className="btn btn-ghost btn-sm" onClick={() => { setUrl(''); setResult(null); setError(null); }}>Clear</button>
                </div>
                <div style={{ borderTop: '1.5px solid var(--border)', paddingTop: 16 }}>
                  <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text3)', marginBottom: 10 }}>Try these examples:</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {['reuters.com', 'apnews.com', 'bbc.com', 'snopes.com', 'theonion.com', 'infowars.com', 'reuters-breaking-alert.xyz'].map(s => (
                      <button key={s} onClick={() => setUrl(s)} style={{ padding: '4px 12px', borderRadius: 50, background: 'var(--bg2)', border: '1.5px solid var(--border)', fontSize: '0.78rem', cursor: 'pointer', fontFamily: 'var(--font-mono)' }}>
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {scanning && <ScanAnimation active label="Cross-referencing domain registry and fact-check records..." />}

              <div style={{ marginTop: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
                {[
                  { icon: '📊', title: 'Trust Score', desc: 'Based on historical accuracy, editorial standards, and peer reviews.' },
                  { icon: '⚖️', title: 'Bias Rating', desc: 'Political and ideological lean analysis across spectrum.' },
                  { icon: '🔍', title: 'Brand-Spoof Protection', desc: 'Flags suspicious TLDs and hyphenated fake lookalike news sites.' },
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

                  <div className="card" style={{ padding: 24 }}>
                    <h4 style={{ marginBottom: 20 }}>Credibility Scores</h4>
                    <div style={{ display: 'flex', justifyContent: 'space-around' }}>
                      <ConfidenceMeter value={result.trust} label="Trust Score" color={getTrustColor(result.trust)} />
                      <ConfidenceMeter value={result.bias} label="Bias Level" color={result.bias > 50 ? '#ef4444' : result.bias > 25 ? '#f59e0b' : '#10b981'} />
                    </div>
                  </div>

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
                            ['Founded', result.founded],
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
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
