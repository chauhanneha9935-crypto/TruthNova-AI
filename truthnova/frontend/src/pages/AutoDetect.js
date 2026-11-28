import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import ConfidenceMeter from '../components/ConfidenceMeter';
import ScanAnimation from '../components/ScanAnimation';
import { analyzeAuto } from '../utils/api';
import { saveLocalScan } from '../utils/history';
import { exportAnalysisPDF } from '../utils/pdfReport';

export default function AutoDetect() {
  const navigate = useNavigate();
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [text, setText] = useState('');
  const [mode, setMode] = useState('auto');
  const [dragging, setDragging] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const fileRef = useRef();

  const handleFileSelect = (f) => {
    if (!f) return;
    setFile(f);
    setPreviewUrl(URL.createObjectURL(f));
    setResult(null);
    setError(null);
  };

  const detectFileKind = (f) => {
    if (!f) return 'none';
    if (f.type.startsWith('image/')) return 'image';
    if (f.type.startsWith('video/')) return 'video';
    if (f.type.startsWith('audio/')) return 'audio';
    const n = f.name.toLowerCase();
    if (/\.(jpg|jpeg|png|webp|gif|bmp)$/.test(n)) return 'image';
    if (/\.(mp4|mov|avi|webm|mkv)$/.test(n)) return 'video';
    if (/\.(wav|mp3|ogg|flac|m4a|aac)$/.test(n)) return 'audio';
    return 'unknown';
  };

  const handleScan = async () => {
    if ((!file && !text.trim()) || scanning) return;
    setScanning(true);
    setResult(null);
    setError(null);

    try {
      const data = await analyzeAuto({ file, text: text.trim(), mode });
      const fakePct = data.fake_probability ?? data.fake_score ?? data.ai_score ?? 50;
      const realPct = data.real_probability ?? data.real_score ?? data.human_score ?? (100 - fakePct);
      const pred = data.prediction || (fakePct >= 58 ? 'FAKE' : fakePct <= 42 ? 'REAL' : 'UNCERTAIN');
      const conf = data.confidence ?? Math.max(fakePct, realPct);

      const normalized = {
        ...data,
        prediction: pred,
        verdict: data.verdict || pred,
        fakeScore: fakePct,
        realScore: realPct,
        confidence: conf,
      };
      setResult(normalized);
      saveLocalScan({
        id: data.id || `local-${Date.now()}`,
        media_type: data.type || data.media_type || 'auto',
        target_label: file?.name || text.trim().slice(0, 80),
        prediction: pred,
        verdict: normalized.verdict,
        confidence: conf,
        fake_probability: fakePct,
        real_probability: realPct,
        created_at: data.timestamp || new Date().toISOString(),
        payload: normalized,
      });
    } catch (err) {
      setError(err?.response?.data?.detail || 'Failed to analyze input. Verify backend server is running.');
    } finally {
      setScanning(false);
    }
  };

  const fileKind = detectFileKind(file);

  return (
    <div>
      <div className="page-hero">
        <div className="container">
          <div className="label-pill">⚡ Universal Multi-Modal Hub</div>
          <h1>Auto Media <span className="gradient-text">Detector</span></h1>
          <p style={{ maxWidth: 580, margin: '14px auto 0' }}>
            Drop any image, video, audio file — or paste news text, AI text, or a website URL. TruthNova automatically routes it to the right forensic neural models.
          </p>
        </div>
      </div>

      <div className="section">
        <div className="container">
          <div className="grid-2" style={{ gap: 36, alignItems: 'start' }}>
            <div className="card" style={{ padding: 28 }}>
              <h3 style={{ marginBottom: 16 }}>📤 Upload Media or Paste Content</h3>

              <div
                className={`upload-zone ${dragging ? 'active' : ''}`}
                style={{ padding: '36px 24px', marginBottom: 18 }}
                onClick={() => fileRef.current.click()}
                onDrop={(e) => { e.preventDefault(); setDragging(false); handleFileSelect(e.dataTransfer.files[0]); }}
                onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
                onDragLeave={() => setDragging(false)}
              >
                <div style={{ fontSize: '2.5rem', marginBottom: 10 }}>⚡</div>
                <h4 style={{ marginBottom: 6 }}>Drop Any Image, Video, or Audio File</h4>
                <p style={{ fontSize: '0.84rem', marginBottom: 12 }}>or click to browse from your device</p>
                <span className="badge badge-primary">JPG/PNG · MP4/MOV/WEBM · WAV/MP3/M4A</span>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*,video/*,audio/*,.mp4,.mov,.avi,.webm,.mkv,.wav,.mp3,.ogg,.flac,.m4a"
                  hidden
                  onChange={(e) => handleFileSelect(e.target.files[0])}
                />
              </div>

              {file && previewUrl && (
                <div style={{ marginBottom: 18, padding: 14, borderRadius: 12, background: 'var(--bg2)', border: '1px solid var(--border)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                    <strong style={{ fontSize: '0.86rem' }}>Selected ({fileKind.toUpperCase()}): {file.name}</strong>
                    <button className="btn btn-ghost btn-sm" onClick={() => { setFile(null); setPreviewUrl(null); setResult(null); }}>✕ Clear</button>
                  </div>
                  {fileKind === 'image' && <img src={previewUrl} alt="Preview" style={{ width: '100%', maxHeight: 240, objectFit: 'contain', borderRadius: 8 }} />}
                  {fileKind === 'video' && <video src={previewUrl} controls style={{ width: '100%', maxHeight: 240, borderRadius: 8 }} />}
                  {fileKind === 'audio' && <audio src={previewUrl} controls style={{ width: '100%' }} />}
                </div>
              )}

              <div style={{ textAlign: 'center', fontSize: '0.78rem', color: '#64748b', margin: '10px 0' }}>— OR PASTE TEXT / CLAIM / URL —</div>

              <div className="form-group" style={{ marginBottom: 12 }}>
                <textarea
                  className="form-control"
                  style={{ minHeight: 110 }}
                  placeholder="Paste news headline/article, suspicious AI text, or domain URL..."
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  disabled={!!file}
                />
              </div>

              {!file && text.trim() && (
                <div style={{ display: 'flex', gap: 8, marginBottom: 14, flexWrap: 'wrap' }}>
                  {[['auto', 'Auto Detect'], ['news', 'Fake News'], ['ai_text', 'AI Text'], ['source', 'Source URL']].map(([id, lbl]) => (
                    <button
                      key={id}
                      type="button"
                      className={`btn btn-sm ${mode === id ? 'btn-primary' : 'btn-ghost'}`}
                      onClick={() => setMode(id)}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              )}

              {error && (
                <div style={{ padding: '10px 14px', background: 'rgba(239,68,68,0.1)', borderRadius: 8, color: '#ef4444', marginBottom: 14, fontSize: '0.86rem' }}>
                  ⚠️ {error}
                </div>
              )}

              <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} onClick={handleScan} disabled={(!file && !text.trim()) || scanning}>
                {scanning ? '⏳ Running Multi-Modal AI Scan...' : '🔍 Run Universal Forensic Scan'}
              </button>
            </div>

            <div>
              {!result && !scanning && (
                <div className="card" style={{ textAlign: 'center', padding: 52 }}>
                  <div style={{ fontSize: '3rem', marginBottom: 14 }}>🛡️</div>
                  <h3 style={{ color: 'var(--text3)', marginBottom: 8 }}>Ready for Universal Scan</h3>
                  <p style={{ fontSize: '0.88rem', marginBottom: 20 }}>Upload any media file or paste text/URL on the left, or jump to a specialized tool:</p>
                  <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap' }}>
                    <button className="btn btn-ghost btn-sm" onClick={() => navigate('/detect/news')}>📰 News</button>
                    <button className="btn btn-ghost btn-sm" onClick={() => navigate('/detect/image')}>🖼️ Image</button>
                    <button className="btn btn-ghost btn-sm" onClick={() => navigate('/detect/video')}>🎥 Video</button>
                    <button className="btn btn-ghost btn-sm" onClick={() => navigate('/detect/audio')}>🎙️ Audio</button>
                    <button className="btn btn-ghost btn-sm" onClick={() => navigate('/detect/ai-text')}>🤖 AI Text</button>
                  </div>
                </div>
              )}

              {scanning && <ScanAnimation active={true} label="Auto-detecting modality & running neural ensemble..." />}

              {result && !scanning && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                  <div className={`result-box ${result.prediction === 'FAKE' ? 'fake' : result.prediction === 'REAL' ? 'real' : 'uncertain'}`}>
                    <div style={{ fontSize: '2.4rem', marginBottom: 6 }}>
                      {result.prediction === 'FAKE' ? '🚨' : result.prediction === 'REAL' ? '✅' : '⚠️'}
                    </div>
                    <div className="badge badge-primary" style={{ marginBottom: 8 }}>MODALITY: {(result.media_type || result.type || 'MEDIA').toUpperCase()}</div>
                    <h2 style={{ color: result.prediction === 'FAKE' ? 'var(--danger)' : result.prediction === 'REAL' ? 'var(--success)' : 'var(--warning)', marginBottom: 8 }}>
                      {result.verdict}
                    </h2>
                    <p style={{ fontSize: '0.88rem', marginBottom: 12 }}>
                      Calibrated Confidence: <strong>{result.confidence}%</strong>
                    </p>
                    {result.explanation && <p style={{ fontSize: '0.85rem', color: 'var(--text2)', marginBottom: 14 }}>{result.explanation}</p>}
                    <button
                      className="btn btn-sm btn-secondary"
                      onClick={() => exportAnalysisPDF({
                        mediaType: result.media_type || 'MEDIA',
                        filename: file?.name || 'text_or_url',
                        verdict: result.verdict,
                        prediction: result.prediction,
                        realScore: result.realScore,
                        fakeScore: result.fakeScore,
                        confidence: result.confidence,
                        explanation: result.explanation || '',
                        artifacts: result.artifacts_detected || result.found_indicators || result.found_ai_phrases || [],
                      })}
                    >
                      📥 Download PDF Forensic Report
                    </button>
                  </div>

                  <div className="card" style={{ padding: 24 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-around' }}>
                      <ConfidenceMeter value={result.fakeScore} label="Fake / Synthetic Risk" color="#ef4444" />
                      <ConfidenceMeter value={result.realScore} label="Real / Authentic Score" color="#10b981" />
                    </div>
                  </div>

                  {result.heatmap_b64 && (
                    <div className="card" style={{ padding: 20 }}>
                      <h4 style={{ marginBottom: 10 }}>🗺️ ELA Forensic Heatmap</h4>
                      <img src={`data:image/jpeg;base64,${result.heatmap_b64}`} alt="ELA Heatmap" style={{ width: '100%', borderRadius: 10 }} />
                    </div>
                  )}

                  {(result.artifacts_detected || result.found_indicators || result.found_ai_phrases)?.length > 0 && (
                    <div className="card" style={{ padding: 20 }}>
                      <h4 style={{ marginBottom: 12 }}>🔬 Forensic Findings</h4>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                        {(result.artifacts_detected || result.found_indicators || result.found_ai_phrases).map((item, idx) => (
                          <div key={idx} style={{ padding: '8px 12px', borderRadius: 8, background: 'var(--bg2)', fontSize: '0.85rem' }}>
                            {result.prediction === 'FAKE' ? '🔴' : '🟢'} {item}
                          </div>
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
