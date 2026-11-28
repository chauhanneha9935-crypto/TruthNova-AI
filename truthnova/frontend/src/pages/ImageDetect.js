import React, { useState, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import ConfidenceMeter from '../components/ConfidenceMeter';
import ScanAnimation from '../components/ScanAnimation';
import { analyzeImage } from '../utils/api';
import { saveLocalScan } from '../utils/history';
import { exportAnalysisPDF } from '../utils/pdfReport';

export default function ImageDetect() {
  const location = useLocation();
  const autoFocusUpload = Boolean(location.state?.autoFocusUpload);
  const [image, setImage] = useState(null);
  const [imageURL, setImageURL] = useState(null);
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [showHeatmap, setShowHeatmap] = useState(false);
  const [dragging, setDragging] = useState(false);
  const fileRef = useRef();

  const handleFile = (file) => {
    if (!file || !file.type.startsWith('image/')) return;
    setImage(file);
    setImageURL(URL.createObjectURL(file));
    setResult(null);
    setError(null);
    setShowHeatmap(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    handleFile(e.dataTransfer.files[0]);
  };

  const handleAnalyzeImage = async () => {
    if (!image || scanning) return;
    setScanning(true);
    setResult(null);
    setError(null);

    try {
      const data = await analyzeImage(image);
      const fakePct = data.fake_probability !== undefined ? data.fake_probability : (data.fake_score ?? 50);
      const realPct = data.real_probability !== undefined ? data.real_probability : (data.real_score ?? 50);
      const pred = data.prediction || (fakePct >= 58 ? 'FAKE' : fakePct <= 42 ? 'REAL' : 'UNCERTAIN');
      const conf = data.confidence !== undefined ? data.confidence : Math.max(fakePct, realPct);

      const formatted = {
        prediction: pred,
        verdict: data.verdict || (pred === 'FAKE' ? 'DEEPFAKE / AI GENERATED' : pred === 'REAL' ? 'AUTHENTIC MEDIA' : 'UNCERTAIN / NEEDS REVIEW'),
        fakeScore: fakePct,
        realScore: realPct,
        confidence: conf,
        explanation: data.explanation || '',
        artifacts: data.artifacts_detected || [],
        heatmapAvailable: data.heatmap_available,
        heatmapB64: data.heatmap_b64,
        modelBreakdown: data.model_breakdown || {},
        metadata: {
          Format: data.mime_type ? data.mime_type.split('/')[1].toUpperCase() : 'JPEG',
          'File Size': (image.size / 1024).toFixed(1) + ' KB',
          Camera: data.metadata?.camera || 'Web / Stripped EXIF',
          Dimensions: data.metadata?.dimensions || 'Dynamic Resolution',
        },
        analysis: data.analysis || {},
      };
      setResult(formatted);

      saveLocalScan({
        id: data.id || `img-${Date.now()}`,
        media_type: 'image',
        target_label: image.name,
        prediction: pred,
        verdict: formatted.verdict,
        confidence: conf,
        fake_probability: fakePct,
        real_probability: realPct,
        created_at: data.timestamp || new Date().toISOString(),
        payload: { ...data, ...formatted },
      });
    } catch (err) {
      console.error('API analyzeImage error:', err);
      setError(err?.response?.data?.detail || 'Failed to analyze image with AI model. Please verify backend connection.');
    } finally {
      setScanning(false);
    }
  };

  const handleDownloadPDF = () => {
    if (!result) return;
    exportAnalysisPDF({
      mediaType: 'IMAGE',
      filename: image?.name || 'image.jpg',
      verdict: result.verdict,
      prediction: result.prediction,
      realScore: result.realScore,
      fakeScore: result.fakeScore,
      confidence: result.confidence,
      explanation: result.explanation || 'Multi-model Vision Transformer ensemble evaluated synthetic artifacts, ELA residuals, and 2D FFT spectra.',
      artifacts: result.artifacts,
      metrics: {
        'Image Dimensions': result.metadata?.Dimensions || 'Dynamic Resolution',
        'File Size': result.metadata?.['File Size'] || 'N/A',
        'Camera Profile': result.metadata?.Camera || 'N/A',
        'Format': result.metadata?.Format || 'JPEG',
      },
    });
  };

  return (
    <div>
      <div className="page-hero">
        <div className="container">
          <div className="label-pill">🖼️ Image Analysis</div>
          <h1>Image Deepfake <span className="gradient-text">Detection</span></h1>
          <p style={{ maxWidth: 540, margin: '16px auto 0' }}>
            Upload any image to run Google SigLIP, ViT Face Forensics, Swin AI Detector, Error Level Analysis (ELA), and 2D Fourier frequency forensics.
          </p>
        </div>
      </div>

      <div className="section">
        <div className="container">
          <div className="grid-2" style={{ gap: 40, alignItems: 'start' }}>
            {/* Upload Zone */}
            <div>
              <div
                className={`upload-zone ${dragging ? 'active' : ''} ${autoFocusUpload && !image ? 'upload-ready-highlight' : ''}`}
                onClick={() => fileRef.current.click()}
                onDrop={handleDrop}
                onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
                onDragLeave={() => setDragging(false)}
              >
                <div style={{ fontSize: '3rem', marginBottom: 16 }}>🖼️</div>
                <h3 style={{ marginBottom: 8 }}>{autoFocusUpload && !image ? 'Ready — Upload Image for Detection' : 'Drop Image Here'}</h3>
                <p style={{ fontSize: '0.88rem', marginBottom: 16 }}>or click to browse files from your device</p>
                <span className="badge badge-primary">JPG · PNG · WEBP · GIF</span>
                <input ref={fileRef} type="file" accept="image/*" hidden onChange={e => handleFile(e.target.files[0])} />
              </div>

              {error && (
                <div style={{ padding: '12px 16px', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 8, color: '#ef4444', marginTop: 16, fontSize: '0.88rem' }}>
                  ⚠️ {error}
                </div>
              )}

              {imageURL && (
                <div className="card" style={{ marginTop: 20, padding: 16 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                    <h4>Preview</h4>
                    <button className="btn btn-ghost btn-sm" onClick={() => { setImage(null); setImageURL(null); setResult(null); setError(null); }}>✕ Remove</button>
                  </div>
                  <div className="scan-container">
                    <img
                      src={showHeatmap && result?.heatmapB64 ? `data:image/jpeg;base64,${result.heatmapB64}` : imageURL}
                      alt="Uploaded"
                      style={{ width: '100%', borderRadius: 10, display: 'block' }}
                    />
                    {scanning && <div className="scan-line" />}
                  </div>

                  {result?.heatmapB64 && (
                    <div style={{ marginTop: 10, display: 'flex', gap: 10 }}>
                      <button className={`btn btn-sm ${!showHeatmap ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setShowHeatmap(false)}>
                        Original View
                      </button>
                      <button className={`btn btn-sm ${showHeatmap ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setShowHeatmap(true)}>
                        🗺️ ELA Forensic Heatmap
                      </button>
                    </div>
                  )}

                  <div style={{ marginTop: 14, display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
                    <button className="btn btn-primary" onClick={handleAnalyzeImage} disabled={scanning}>
                      {scanning ? '⏳ Scanning with SigLIP, ViT & Swin...' : '🔍 Analyze Image'}
                    </button>
                    <span style={{ fontSize: '0.8rem', color: '#64748b' }}>{image?.name}</span>
                  </div>
                </div>
              )}

              {scanning && <ScanAnimation active={true} label="Running SigLIP + ViT + Swin ensemble and ELA artifact scan..." />}
            </div>

            {/* Results */}
            <div>
              {!result && !scanning && (
                <div className="card" style={{ textAlign: 'center', padding: 56 }}>
                  <div style={{ fontSize: '3rem', marginBottom: 16 }}>🖼️</div>
                  <h3 style={{ color: 'var(--text3)', marginBottom: 10 }}>Upload an Image</h3>
                  <p style={{ fontSize: '0.88rem' }}>Upload a photo or graphic to detect synthetic media artifacts.</p>
                </div>
              )}

              {result && !scanning && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                  <div className={`result-box ${result.prediction === 'FAKE' ? 'fake' : result.prediction === 'REAL' ? 'real' : 'uncertain'}`}>
                    <div style={{ fontSize: '2.5rem', marginBottom: 8 }}>
                      {result.prediction === 'FAKE' ? '🚨' : result.prediction === 'REAL' ? '✅' : '⚠️'}
                    </div>
                    <h2 style={{ color: result.prediction === 'FAKE' ? 'var(--danger)' : result.prediction === 'REAL' ? 'var(--success)' : 'var(--warning)', marginBottom: 8 }}>
                      {result.prediction === 'FAKE' ? 'DEEPFAKE / AI GENERATED' : result.prediction === 'REAL' ? 'AUTHENTIC MEDIA' : 'UNCERTAIN / NEEDS REVIEW'}
                    </h2>
                    <p style={{ fontSize: '0.88rem', marginBottom: 12 }}>
                      Calibrated Model Confidence: <strong>{result.confidence}%</strong>
                    </p>
                    <button className="btn btn-sm btn-secondary" onClick={handleDownloadPDF} style={{ margin: '0 auto' }}>
                      📥 Download PDF Forensic Report
                    </button>
                  </div>

                  <div className="card" style={{ padding: 24 }}>
                    <h4 style={{ marginBottom: 20 }}>Forensic Probability Scores</h4>
                    <div style={{ display: 'flex', justifyContent: 'space-around', marginBottom: 18 }}>
                      <ConfidenceMeter value={result.fakeScore} label="Deepfake Score" color="#ef4444" />
                      <ConfidenceMeter value={result.realScore} label="Authentic Score" color="#10b981" />
                    </div>
                    <div className="progress-bar">
                      <div
                        className={`progress-fill ${result.prediction === 'FAKE' ? 'danger' : result.prediction === 'REAL' ? 'success' : 'primary'}`}
                        style={{ width: `${result.confidence}%` }}
                      />
                    </div>
                  </div>

                  {/* Multi-Model Ensemble Breakdown */}
                  {result.modelBreakdown && (
                    <div className="card" style={{ padding: 24 }}>
                      <h4 style={{ marginBottom: 14 }}>🧠 Multi-Model Consensus Breakdown</h4>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                        {[
                          ['Google SigLIP', `${result.modelBreakdown.siglip_fake_pct ?? 0}% Fake`],
                          ['ViT Face Forensics', `${result.modelBreakdown.vit_fake_pct ?? 0}% Fake`],
                          ['Swin AI Detector', `${result.modelBreakdown.swin_fake_pct ?? 0}% Fake`],
                          ['Face Localized', result.modelBreakdown.face_detected ? 'Yes (Face Crop)' : 'Full Scene'],
                        ].map(([k, v]) => (
                          <div key={k} style={{ padding: '10px 12px', borderRadius: 10, background: 'var(--bg2)', border: '1px solid var(--border)' }}>
                            <div style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600 }}>{k}</div>
                            <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: '0.9rem' }}>{v}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {result.artifacts && result.artifacts.length > 0 && (
                    <div className="card" style={{ padding: 24 }}>
                      <h4 style={{ marginBottom: 14 }}>Forensic Analysis Findings</h4>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                        {result.artifacts.map((a, i) => (
                          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 12px', borderRadius: 8, background: result.fakeScore > 50 ? 'rgba(239,68,68,0.06)' : 'rgba(16,185,129,0.06)', fontSize: '0.86rem' }}>
                            <span>{result.fakeScore > 50 ? '🔴' : '🟢'}</span> {a}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="card" style={{ padding: 24 }}>
                    <h4 style={{ marginBottom: 14 }}>📋 Media Metadata Profile</h4>
                    <div className="table-wrap">
                      <table>
                        <tbody>
                          {Object.entries(result.metadata).map(([k, v]) => (
                            <tr key={k}>
                              <td style={{ fontWeight: 600, color: 'var(--text3)', fontSize: '0.82rem', textTransform: 'capitalize' }}>{k}</td>
                              <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.84rem' }}>{v}</td>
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
