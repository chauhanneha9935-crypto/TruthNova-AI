import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import ConfidenceMeter from '../components/ConfidenceMeter';
import ScanAnimation from '../components/ScanAnimation';
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer } from 'recharts';
import { analyzeNews, analyzeNewsUrl } from '../utils/api';
import { saveLocalScan } from '../utils/history';
import { exportAnalysisPDF } from '../utils/pdfReport';

const SAMPLE_NEWS = `Breaking: Scientists at a prestigious unnamed university claim coffee causes immortality according to a study never published in any journal. The CEO of BigCorp secretly admitted in a private email — obtained from an anonymous source — that vaccines contain microchips. Share this story before it gets deleted! Mainstream media won't report this shocking truth. The government is covering up evidence that proves the Earth is only 3,000 years old.`;

const SAMPLE_REAL = `WASHINGTON — The Federal Reserve announced on Wednesday that benchmark interest rates will remain unchanged following its two-day monetary policy meeting. According to the official statement, policymakers will continue monitoring inflation metrics and quarterly labor market data released by the Bureau of Labor Statistics.`;

const RELIABLE_SOURCES = [
  { name: 'Reuters', url: 'https://reuters.com', icon: '📰' },
  { name: 'AP News', url: 'https://apnews.com', icon: '📡' },
  { name: 'Snopes', url: 'https://snopes.com', icon: '🔍' },
  { name: 'FactCheck.org', url: 'https://factcheck.org', icon: '✅' },
];

export default function FakeNewsDetect() {
  const location = useLocation();
  const [inputMode, setInputMode] = useState('text');
  const [text, setText] = useState('');
  const [articleUrl, setArticleUrl] = useState('');
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (location.state?.prefillUrl) {
      setInputMode('url');
      setArticleUrl(location.state.prefillUrl);
      setResult(null);
      setError(null);
    } else if (location.state?.prefill) {
      setInputMode('text');
      setText(location.state.prefill);
      setResult(null);
      setError(null);
    }
  }, [location.state]);

  const handleAnalyze = async () => {
    if (scanning) return;
    if (inputMode === 'text' && !text.trim()) return;
    if (inputMode === 'url' && !articleUrl.trim()) return;

    setScanning(true);
    setResult(null);
    setError(null);

    try {
      const data = inputMode === 'url'
        ? await analyzeNewsUrl(articleUrl.trim())
        : await analyzeNews(text);

      const fakePct = data.fake_probability !== undefined ? data.fake_probability : (data.fake_score ?? 50);
      const realPct = data.real_probability !== undefined ? data.real_probability : (data.real_score ?? 50);
      const pred = data.prediction || (fakePct >= 58 ? 'FAKE' : fakePct <= 42 ? 'REAL' : 'UNCERTAIN');
      const conf = data.confidence !== undefined ? data.confidence : Math.max(fakePct, realPct);

      if (data.extracted_text && inputMode === 'url') {
        setText(data.extracted_text);
      }

      const formatted = {
        prediction: pred,
        verdict: data.verdict || (pred === 'FAKE' ? 'LIKELY FAKE / MISLEADING' : pred === 'REAL' ? 'LIKELY FACTUAL / AUTHENTIC' : 'UNCERTAIN / UNVERIFIED'),
        fakeScore: fakePct,
        realScore: realPct,
        confidence: conf,
        foundIndicators: data.found_indicators || data.foundIndicators || [],
        riskFactors: data.risk_factors || {},
        modelBreakdown: data.model_breakdown || {},
        explanation: data.explanation || '',
        sentenceAnalysis: data.sentence_analysis || [],
        extractedTitle: data.extracted_title || null,
        sourceCredibility: data.source_credibility || null,
      };
      setResult(formatted);

      saveLocalScan({
        id: data.id || `news-${Date.now()}`,
        media_type: 'fake_news',
        target_label: formatted.extractedTitle || (inputMode === 'url' ? articleUrl.trim() : text.trim().slice(0, 90)),
        prediction: pred,
        verdict: formatted.verdict,
        confidence: conf,
        fake_probability: fakePct,
        real_probability: realPct,
        created_at: data.timestamp || new Date().toISOString(),
        payload: { ...data, ...formatted },
      });
    } catch (err) {
      console.error('API analyzeNews error:', err);
      setError(err?.response?.data?.detail || 'Unable to connect to AI server. Please make sure the backend is running.');
    } finally {
      setScanning(false);
    }
  };

  const handleDownloadPDF = () => {
    if (!result) return;
    exportAnalysisPDF({
      mediaType: 'NEWS',
      filename: result.extractedTitle || 'news_claim.txt',
      verdict: result.verdict,
      prediction: result.prediction,
      realScore: result.realScore,
      fakeScore: result.fakeScore,
      confidence: result.confidence,
      explanation: result.explanation || 'NLP semantic integrity analysis evaluated sensationalism, author attribution verifiability, and emotional outrage signals.',
      artifacts: result.foundIndicators,
      metrics: {
        'Suspicious Indicators Count': `${result.foundIndicators?.length || 0}`,
        'Sensationalism Score': `${result.riskFactors?.sensationalism || 0}%`,
        'Verifiability Index': `${result.modelBreakdown?.verifiability_index ?? 0}%`,
        'Factual Accuracy': `${result.riskFactors?.factual_accuracy || 0}%`,
      },
    });
  };

  const highlightText = (txt) => {
    if (!result || !result.foundIndicators || result.foundIndicators.length === 0) {
      return [{ text: txt, type: 'normal' }];
    }
    const indicators = result.foundIndicators.filter(ind => ind.length < 60 && !ind.startsWith('Matches active'));
    let parts = [{ text: txt, type: 'normal' }];
    indicators.forEach(ind => {
      parts = parts.flatMap(part => {
        if (part.type !== 'normal') return [part];
        const regex = new RegExp(`(${ind.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
        const split = part.text.split(regex);
        return split.map(s => s.toLowerCase() === ind.toLowerCase() ? { text: s, type: 'fake' } : { text: s, type: 'normal' });
      });
    });
    return parts;
  };

  const radarData = result ? [
    { subject: 'Sensationalism', value: result.riskFactors?.sensationalism ?? (result.fakeScore * 0.9) },
    { subject: 'Vagueness', value: result.riskFactors?.vague_sourcing ?? (result.fakeScore * 0.7) },
    { subject: 'Emotional', value: result.riskFactors?.emotional_language ?? (result.fakeScore * 0.85) },
    { subject: 'Verifiability', value: result.riskFactors?.factual_accuracy ?? (100 - result.fakeScore) },
  ] : [];

  return (
    <div>
      <div className="page-hero">
        <div className="container">
          <div className="label-pill">📰 Detection Tool</div>
          <h1>Fake News <span className="gradient-text">Detector</span></h1>
          <p style={{ fontSize: '1.05rem', maxWidth: 560, margin: '16px auto 0' }}>
            Paste any news article, viral claim, or news URL to verify factual attribution, detect manipulation cues, and cross-check today’s daily hoax alerts.
          </p>
        </div>
      </div>

      <div className="section">
        <div className="container">
          <div className="grid-2" style={{ gap: 40, alignItems: 'start' }}>
            {/* Input Panel */}
            <div>
              <div className="card" style={{ padding: 32 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18, flexWrap: 'wrap', gap: 10 }}>
                  <h3 style={{ margin: 0 }}>📋 News Input</h3>
                  <div className="tabs">
                    <button type="button" className={`tab-btn ${inputMode === 'text' ? 'active' : ''}`} onClick={() => setInputMode('text')}>Paste Text</button>
                    <button type="button" className={`tab-btn ${inputMode === 'url' ? 'active' : ''}`} onClick={() => setInputMode('url')}>Analyze URL</button>
                  </div>
                </div>

                {error && (
                  <div style={{ padding: '12px 16px', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 8, color: '#ef4444', marginBottom: 16, fontSize: '0.88rem' }}>
                    ⚠️ {error}
                  </div>
                )}

                {inputMode === 'text' ? (
                  <div className="form-group">
                    <label>Article Text, Headline, or Viral Claim</label>
                    <textarea
                      className="form-control"
                      style={{ minHeight: 220, fontFamily: 'var(--font)' }}
                      placeholder="Paste the full article text, headline, or claim you want to verify..."
                      value={text}
                      onChange={e => setText(e.target.value)}
                    />
                  </div>
                ) : (
                  <div className="form-group">
                    <label>News Article URL</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="https://www.reuters.com/world/..."
                      value={articleUrl}
                      onChange={e => setArticleUrl(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && handleAnalyze()}
                    />
                    <span style={{ fontSize: '0.78rem', color: '#64748b' }}>
                      Automatically extracts article text and checks publisher domain credibility.
                    </span>
                  </div>
                )}

                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <button
                    className="btn btn-primary"
                    onClick={handleAnalyze}
                    disabled={(inputMode === 'text' ? !text.trim() : !articleUrl.trim()) || scanning}
                  >
                    {scanning ? '⏳ Analyzing with AI...' : '🔍 Analyze Now'}
                  </button>
                  {inputMode === 'text' && (
                    <>
                      <button className="btn btn-ghost btn-sm" onClick={() => setText(SAMPLE_NEWS)}>Sample Fake</button>
                      <button className="btn btn-ghost btn-sm" onClick={() => setText(SAMPLE_REAL)}>Sample Real</button>
                    </>
                  )}
                  <button className="btn btn-ghost btn-sm" onClick={() => { setText(''); setArticleUrl(''); setResult(null); setError(null); }}>Clear</button>
                </div>

                {inputMode === 'text' && text && (
                  <div style={{ marginTop: 12, fontSize: '0.8rem', color: '#64748b' }}>
                    {text.split(/\s+/).filter(Boolean).length} words · {text.length} characters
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
                        ? <span key={i} className="highlight-fake" title="Misinformation pattern">{part.text}</span>
                        : <span key={i}>{part.text}</span>
                    ))}
                  </div>
                  <div style={{ marginTop: 14, fontSize: '0.78rem', color: '#64748b', display: 'flex', gap: 16 }}>
                    <span><span style={{ background: 'rgba(239,68,68,0.14)', padding: '1px 4px', borderRadius: 3 }}>Red</span> = suspicious phrase detected</span>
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
                  <p style={{ fontSize: '0.88rem' }}>Paste an article or URL and click Analyze to run neural & fact-check verification.</p>
                </div>
              )}

              {scanning && <ScanAnimation active={true} label="Running AI fact-checking and NLP attribution analysis..." />}

              {result && !scanning && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                  <div className={`result-box ${result.prediction === 'FAKE' ? 'fake' : result.prediction === 'REAL' ? 'real' : 'uncertain'}`}>
                    <div style={{ fontSize: '2.5rem', marginBottom: 8 }}>
                      {result.prediction === 'FAKE' ? '🚨' : result.prediction === 'REAL' ? '✅' : '⚠️'}
                    </div>
                    <h2 style={{ color: result.prediction === 'FAKE' ? 'var(--danger)' : result.prediction === 'REAL' ? 'var(--success)' : 'var(--warning)', marginBottom: 8 }}>
                      {result.verdict === 'FAKE' ? 'LIKELY FAKE / MISLEADING' : result.verdict === 'REAL' ? 'LIKELY FACTUAL / AUTHENTIC' : result.verdict}
                    </h2>
                    <p style={{ fontSize: '0.88rem', marginBottom: 12 }}>
                      Calibrated Model Confidence: <strong>{result.confidence}%</strong>
                    </p>
                    <button className="btn btn-sm btn-secondary" onClick={handleDownloadPDF} style={{ margin: '0 auto' }}>
                      📥 Download PDF Forensic Report
                    </button>
                    {result.explanation && (
                      <p style={{ fontSize: '0.88rem', maxWidth: 480, margin: '14px auto 0', color: 'var(--text2)', lineHeight: 1.6 }}>
                        {result.explanation}
                      </p>
                    )}
                  </div>

                  {result.sourceCredibility && (
                    <div className="card" style={{ padding: 20 }}>
                      <h4 style={{ marginBottom: 10 }}>🌐 Publisher Domain Credibility</h4>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <div style={{ fontWeight: 700 }}>{result.sourceCredibility.domain}</div>
                          <div style={{ fontSize: '0.8rem', color: '#64748b' }}>{result.sourceCredibility.category} · {result.sourceCredibility.reputation}</div>
                        </div>
                        <span className={`badge ${result.sourceCredibility.trust_score >= 70 ? 'badge-success' : 'badge-danger'}`}>
                          Trust: {result.sourceCredibility.trust_score}%
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Meters */}
                  <div className="card" style={{ padding: 24 }}>
                    <h4 style={{ marginBottom: 20 }}>Confidence Scores</h4>
                    <div style={{ display: 'flex', justifyContent: 'space-around', marginBottom: 18 }}>
                      <ConfidenceMeter value={result.fakeScore} label="FAKE Risk Score" color="#ef4444" />
                      <ConfidenceMeter value={result.realScore} label="REAL Credibility Score" color="#10b981" />
                    </div>
                    <div className="progress-bar">
                      <div
                        className={`progress-fill ${result.prediction === 'FAKE' ? 'danger' : result.prediction === 'REAL' ? 'success' : 'primary'}`}
                        style={{ width: `${result.confidence}%` }}
                      />
                    </div>
                  </div>

                  {/* Radar */}
                  {radarData.length > 0 && (
                    <div className="card" style={{ padding: 24 }}>
                      <h4 style={{ marginBottom: 16 }}>Risk Factor Profile</h4>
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
                  {result.foundIndicators && result.foundIndicators.length > 0 && (
                    <div className="card" style={{ padding: 24 }}>
                      <h4 style={{ marginBottom: 14 }}>⚠️ Detected Red Flags</h4>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                        {result.foundIndicators.map((ind, i) => (
                          <span key={i} className="badge badge-danger">{ind}</span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Sources */}
                  <div className="card" style={{ padding: 24 }}>
                    <h4 style={{ marginBottom: 14 }}>✅ Verify With Trusted Sources</h4>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                      {RELIABLE_SOURCES.map(s => (
                        <a key={s.name} href={s.url} target="_blank" rel="noreferrer" style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px', borderRadius: 10, background: 'var(--bg2)', textDecoration: 'none', color: 'var(--text)', fontSize: '0.88rem', fontWeight: 600 }}>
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
