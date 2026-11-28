import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import ConfidenceMeter from '../components/ConfidenceMeter';
import ScanAnimation from '../components/ScanAnimation';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { analyzeAIText } from '../utils/api';
import { saveLocalScan } from '../utils/history';
import { exportAnalysisPDF } from '../utils/pdfReport';

const SAMPLE_AI_TEXT = `Artificial intelligence has revolutionized numerous industries and continues to shape our technological landscape in unprecedented ways. The multifaceted nature of these advancements necessitates a comprehensive understanding of their implications. Furthermore, it is important to note that while these technologies offer significant benefits, they also present certain challenges that must be addressed. In conclusion, the integration of AI into various sectors represents a paradigm shift that warrants careful consideration of both opportunities and potential risks.`;

export default function AITextDetect() {
  const location = useLocation();
  const [text, setText] = useState('');
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (location.state?.prefill) {
      setText(location.state.prefill);
      setResult(null);
      setError(null);
    }
  }, [location.state]);

  const handleAnalyze = async () => {
    if (!text.trim() || scanning) return;
    setScanning(true);
    setResult(null);
    setError(null);

    try {
      const data = await analyzeAIText(text);
      const fakePct = data.fake_probability !== undefined ? data.fake_probability : (data.ai_score ?? 50);
      const realPct = data.real_probability !== undefined ? data.real_probability : (data.human_score ?? 50);
      const pred = data.prediction || (fakePct >= 58 ? 'FAKE' : fakePct <= 42 ? 'REAL' : 'UNCERTAIN');
      const conf = data.confidence !== undefined ? data.confidence : Math.max(fakePct, realPct);

      const formatted = {
        prediction: pred,
        aiScore: fakePct,
        humanScore: realPct,
        confidence: conf,
        verdict: data.verdict || (pred === 'FAKE' ? 'AI GENERATED CONTENT' : pred === 'REAL' ? 'HUMAN WRITTEN CONTENT' : 'UNCERTAIN / MIXED ORIGIN'),
        found: data.found_ai_phrases || [],
        perplexity: data.metrics?.perplexity ?? 45,
        burstiness: data.metrics?.burstiness ?? 50,
        phraseDensity: data.metrics?.phrase_density ?? 0,
        sentenceUniformity: data.metrics?.sentence_uniformity ?? 50,
        modelBreakdown: data.model_breakdown || {},
        explanation: data.explanation || '',
        sentenceScores: (data.sentence_scores || []).map((s, i) => ({
          index: i,
          label: s.label || `S${i + 1}`,
          score: s.ai_score ?? s.score ?? 50,
          text: s.text,
        })),
        wordCount: data.word_count || text.split(/\s+/).filter(Boolean).length,
      };
      setResult(formatted);

      saveLocalScan({
        id: data.id || `txt-${Date.now()}`,
        media_type: 'ai_text',
        target_label: text.trim().slice(0, 90),
        prediction: pred,
        verdict: formatted.verdict,
        confidence: conf,
        fake_probability: fakePct,
        real_probability: realPct,
        created_at: data.timestamp || new Date().toISOString(),
        payload: { ...data, ...formatted },
      });
    } catch (err) {
      console.error('API analyzeAIText error:', err);
      setError(err?.response?.data?.detail || 'Unable to analyze text with AI model. Ensure backend server is running.');
    } finally {
      setScanning(false);
    }
  };

  const handleDownloadPDF = () => {
    if (!result) return;
    exportAnalysisPDF({
      mediaType: 'AI_TEXT',
      filename: 'sample_document.txt',
      verdict: result.verdict,
      prediction: result.prediction,
      realScore: result.humanScore,
      fakeScore: result.aiScore,
      confidence: result.confidence,
      explanation: result.explanation || 'Multi-model RoBERTa ensemble and linguistic burstiness analysis.',
      artifacts: result.found,
      metrics: {
        'Word Count': `${result.wordCount} words`,
        'Perplexity Score': `${result.perplexity}/100`,
        'Burstiness Variance': `${result.burstiness}/100`,
        'Sentence Uniformity': `${result.sentenceUniformity}/100`,
      },
    });
  };

  const highlightAI = (txt) => {
    if (!result || !result.found || result.found.length === 0) return [{ text: txt, ai: false }];
    let parts = [{ text: txt, ai: false }];
    result.found.forEach(phrase => {
      parts = parts.flatMap(p => {
        if (p.ai) return [p];
        const regex = new RegExp(`(${phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
        const split = p.text.split(regex);
        return split.map(s => s.toLowerCase() === phrase.toLowerCase() ? { text: s, ai: true } : { text: s, ai: false });
      });
    });
    return parts;
  };

  return (
    <div>
      <div className="page-hero">
        <div className="container">
          <div className="label-pill">🤖 AI Content Detection</div>
          <h1>AI Text <span className="gradient-text">Detector</span></h1>
          <p style={{ maxWidth: 540, margin: '16px auto 0' }}>
            Detect whether content was written by a human or ChatGPT/LLM using our ChatGPT-RoBERTa + OpenAI-RoBERTa neural ensemble, entropy, and burstiness cadence.
          </p>
        </div>
      </div>

      <div className="section">
        <div className="container">
          <div className="grid-2" style={{ gap: 40, alignItems: 'start' }}>
            <div>
              <div className="card" style={{ padding: 32 }}>
                <h3 style={{ marginBottom: 20 }}>✍️ Paste Text to Analyze</h3>
                {error && (
                  <div style={{ padding: '12px 16px', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 8, color: '#ef4444', marginBottom: 16, fontSize: '0.88rem' }}>
                    ⚠️ {error}
                  </div>
                )}
                <div className="form-group">
                  <label>Text Content</label>
                  <textarea
                    className="form-control"
                    style={{ minHeight: 260, fontFamily: 'var(--font)' }}
                    placeholder="Paste any text — article, essay, email, social post — to check if it was AI-generated..."
                    value={text}
                    onChange={e => setText(e.target.value)}
                  />
                </div>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 12 }}>
                  <button className="btn btn-primary" onClick={handleAnalyze} disabled={!text.trim() || scanning}>
                    {scanning ? '⏳ Analyzing with RoBERTa Ensemble...' : '🤖 Detect AI Content'}
                  </button>
                  <button className="btn btn-ghost btn-sm" onClick={() => setText(SAMPLE_AI_TEXT)}>Sample AI Text</button>
                  <button className="btn btn-ghost btn-sm" onClick={() => { setText(''); setResult(null); setError(null); }}>Clear</button>
                </div>
                {text && (
                  <div style={{ fontSize: '0.78rem', color: '#64748b' }}>
                    {text.split(/\s+/).filter(Boolean).length} words · {text.length} chars
                  </div>
                )}
              </div>

              {result && text && (
                <div className="card" style={{ marginTop: 20, padding: 24 }}>
                  <h4 style={{ marginBottom: 14 }}>🤖 AI-Like Patterns Highlighted</h4>
                  <div style={{ fontSize: '0.88rem', lineHeight: 2 }}>
                    {highlightAI(text).map((p, i) => (
                      p.ai
                        ? <span key={i} style={{ background: 'rgba(99,102,241,0.15)', borderBottom: '2px solid #6366f1', padding: '1px 2px', borderRadius: 3, color: '#4f46e5' }} title="Identified AI Transition Phrase">{p.text}</span>
                        : <span key={i}>{p.text}</span>
                    ))}
                  </div>
                </div>
              )}

              {scanning && <ScanAnimation active label="Computing text entropy, burstiness, and RoBERTa neural probability..." />}
            </div>

            <div>
              {!result && !scanning && (
                <div className="card" style={{ textAlign: 'center', padding: 56 }}>
                  <div style={{ fontSize: '3rem', marginBottom: 16 }}>🤖</div>
                  <h3 style={{ color: 'var(--text3)', marginBottom: 10 }}>Awaiting Text</h3>
                  <p style={{ fontSize: '0.88rem' }}>Paste text and analyze to see AI vs human probability.</p>
                </div>
              )}

              {result && !scanning && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                  <div className={`result-box ${result.prediction === 'FAKE' ? 'fake' : result.prediction === 'REAL' ? 'real' : 'uncertain'}`}>
                    <div style={{ fontSize: '2.5rem', marginBottom: 8 }}>
                      {result.prediction === 'FAKE' ? '🤖' : result.prediction === 'REAL' ? '✍️' : '🤔'}
                    </div>
                    <h2 style={{ color: result.prediction === 'FAKE' ? 'var(--danger)' : result.prediction === 'REAL' ? 'var(--success)' : 'var(--warning)', marginBottom: 8 }}>
                      {result.verdict}
                    </h2>
                    <p style={{ fontSize: '0.88rem', marginBottom: 12 }}>
                      Calibrated Model Confidence: <strong>{result.confidence}%</strong> · {result.wordCount} words
                    </p>
                    <button className="btn btn-sm btn-secondary" onClick={handleDownloadPDF} style={{ margin: '0 auto' }}>
                      📥 Download PDF Forensic Report
                    </button>
                  </div>

                  <div className="card" style={{ padding: 24 }}>
                    <h4 style={{ marginBottom: 20 }}>Probability Distribution</h4>
                    <div style={{ display: 'flex', justifyContent: 'space-around', marginBottom: 18 }}>
                      <ConfidenceMeter value={result.aiScore} label="AI Probability" color="#ef4444" />
                      <ConfidenceMeter value={result.humanScore} label="Human Probability" color="#10b981" />
                    </div>
                    <div className="progress-bar">
                      <div
                        className={`progress-fill ${result.prediction === 'FAKE' ? 'danger' : result.prediction === 'REAL' ? 'success' : 'primary'}`}
                        style={{ width: `${result.confidence}%` }}
                      />
                    </div>
                  </div>

                  {result.modelBreakdown && (
                    <div className="card" style={{ padding: 24 }}>
                      <h4 style={{ marginBottom: 14 }}>🧠 Model Ensemble Breakdown</h4>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                        {[
                          ['ChatGPT RoBERTa', `${result.modelBreakdown.chatgpt_roberta_ai_pct ?? 0}% AI`],
                          ['OpenAI RoBERTa', `${result.modelBreakdown.openai_roberta_ai_pct ?? 0}% AI`],
                          ['Stylometric Model', `${result.modelBreakdown.stylometric_ai_pct ?? 0}% AI`],
                          ['Lexical Diversity', `${result.modelBreakdown.lexical_diversity ?? 0}`],
                        ].map(([k, v]) => (
                          <div key={k} style={{ padding: '10px 12px', borderRadius: 10, background: 'var(--bg2)', border: '1px solid var(--border)' }}>
                            <div style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600 }}>{k}</div>
                            <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: '0.88rem' }}>{v}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="card" style={{ padding: 24 }}>
                    <h4 style={{ marginBottom: 16 }}>📊 Statistical & Linguistic Metrics</h4>
                    {[
                      { label: 'Perplexity Score', value: result.perplexity, max: 100, desc: 'Lower = more predictable (AI-like)', fill: 'primary' },
                      { label: 'Burstiness Metric', value: result.burstiness, max: 100, desc: 'Lower = uniform cadence (AI-like)', fill: 'primary' },
                      { label: 'Sentence Uniformity', value: result.sentenceUniformity, max: 100, desc: 'Higher = consistent sentence structure', fill: result.sentenceUniformity > 60 ? 'danger' : 'success' },
                    ].map(m => (
                      <div key={m.label} style={{ marginBottom: 18 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: '0.85rem' }}>
                          <span style={{ fontWeight: 600 }}>{m.label}</span>
                          <span style={{ color: '#64748b' }}>{m.value}/{m.max}</span>
                        </div>
                        <div className="progress-bar"><div className={`progress-fill ${m.fill}`} style={{ width: `${(m.value / m.max) * 100}%` }} /></div>
                        <div style={{ fontSize: '0.74rem', color: '#94a3b8', marginTop: 4 }}>{m.desc}</div>
                      </div>
                    ))}
                  </div>

                  {result.sentenceScores && result.sentenceScores.length > 1 && (
                    <div className="card" style={{ padding: 24 }}>
                      <h4 style={{ marginBottom: 16 }}>Sentence-Level AI Scores</h4>
                      <ResponsiveContainer width="100%" height={140}>
                        <LineChart data={result.sentenceScores} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#dbeafe" />
                          <XAxis dataKey="label" tick={{ fontSize: 10 }} />
                          <YAxis tick={{ fontSize: 10 }} domain={[0, 100]} />
                          <Tooltip formatter={v => [`${v}%`, 'AI Score']} />
                          <Line type="monotone" dataKey="score" stroke="#6366f1" strokeWidth={2} dot={{ r: 3, fill: '#6366f1' }} />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  )}

                  {result.found && result.found.length > 0 && (
                    <div className="card" style={{ padding: 24 }}>
                      <h4 style={{ marginBottom: 14 }}>🤖 Characteristic AI Phrases</h4>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                        {result.found.map((p, i) => (
                          <span key={i} style={{ background: 'rgba(99,102,241,0.1)', color: '#4f46e5', border: '1.5px solid rgba(99,102,241,0.2)', padding: '4px 12px', borderRadius: 50, fontSize: '0.78rem', fontWeight: 600 }}>"{p}"</span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
