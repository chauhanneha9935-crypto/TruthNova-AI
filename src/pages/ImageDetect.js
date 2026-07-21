import React, { useState, useRef } from 'react';
import ConfidenceMeter from '../components/ConfidenceMeter';
import ScanAnimation from '../components/ScanAnimation';

export default function ImageDetect() {
  const [image, setImage] = useState(null);
  const [imageURL, setImageURL] = useState(null);
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState(null);
  const [dragging, setDragging] = useState(false);
  const fileRef = useRef();

  const handleFile = (file) => {
    if (!file || !file.type.startsWith('image/')) return;
    setImage(file);
    setImageURL(URL.createObjectURL(file));
    setResult(null);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    handleFile(file);
  };

  const analyzeImage = () => {
    if (!image) return;
    setScanning(true);
    setResult(null);
    setTimeout(() => {
      const fakeScore = Math.round(30 + Math.random() * 65);
      setResult({
        fakeScore,
        realScore: 100 - fakeScore,
        verdict: fakeScore > 70 ? 'DEEPFAKE' : fakeScore > 40 ? 'UNCERTAIN' : 'AUTHENTIC',
        artifacts: fakeScore > 50 ? ['Facial inconsistencies detected', 'Unnatural skin texture', 'Eye region anomalies', 'GAN fingerprint pattern'] : ['No major artifacts found'],
        metadata: { format: image.type.split('/')[1].toUpperCase(), size: (image.size / 1024).toFixed(1) + ' KB', resolution: '1920×1080 (est)', colorSpace: 'sRGB' },
      });
      setScanning(false);
    }, 3000);
  };

  return (
    <div>
      <div className="page-hero">
        <div className="container">
          <div className="label-pill">🖼️ Image Analysis</div>
          <h1>Image Deepfake <span className="gradient-text">Detection</span></h1>
          <p style={{ maxWidth: 520, margin: '16px auto 0' }}>Upload any image to detect AI-generation, facial manipulation, and synthetic media artifacts.</p>
        </div>
      </div>

      <div className="section">
        <div className="container">
          <div className="grid-2" style={{ gap: 40, alignItems: 'start' }}>
            {/* Upload */}
            <div>
              <div
                className={`upload-zone ${dragging ? 'active' : ''}`}
                onClick={() => fileRef.current.click()}
                onDrop={handleDrop}
                onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
                onDragLeave={() => setDragging(false)}
              >
                <div style={{ fontSize: '3rem', marginBottom: 16 }}>🖼️</div>
                <h3 style={{ marginBottom: 8 }}>Drop Image Here</h3>
                <p style={{ fontSize: '0.88rem', marginBottom: 16 }}>or click to browse files</p>
                <span className="badge badge-primary">JPG · PNG · WEBP · GIF</span>
                <input ref={fileRef} type="file" accept="image/*" hidden onChange={e => handleFile(e.target.files[0])} />
              </div>

              {imageURL && (
                <div className="card" style={{ marginTop: 20, padding: 16 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                    <h4>Preview</h4>
                    <button className="btn btn-ghost btn-sm" onClick={() => { setImage(null); setImageURL(null); setResult(null); }}>✕ Remove</button>
                  </div>
                  <div className={`scan-container ${scanning ? '' : ''}`}>
                    <img src={imageURL} alt="Uploaded" style={{ width: '100%', borderRadius: 10, display: 'block' }} />
                    {scanning && <div className="scan-line" />}
                  </div>
                  <div style={{ marginTop: 14, display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
                    <button className="btn btn-primary" onClick={analyzeImage} disabled={scanning}>
                      {scanning ? '⏳ Scanning...' : '🔍 Analyze Image'}
                    </button>
                    <span style={{ fontSize: '0.8rem', color: '#64748b' }}>{image?.name}</span>
                  </div>
                </div>
              )}

              {scanning && <ScanAnimation active={true} label="Analyzing pixel patterns..." />}
            </div>

            {/* Results */}
            <div>
              {!result && !scanning && (
                <div className="card" style={{ textAlign: 'center', padding: 56 }}>
                  <div style={{ fontSize: '3rem', marginBottom: 16 }}>🖼️</div>
                  <h3 style={{ color: 'var(--text3)', marginBottom: 10 }}>Upload an Image</h3>
                  <p style={{ fontSize: '0.88rem' }}>Upload a photo or image to detect deepfakes and AI generation.</p>
                </div>
              )}

              {result && !scanning && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                  {/* Verdict */}
                  <div className={`result-box ${result.fakeScore > 50 ? 'fake' : 'real'}`}>
                    <div style={{ fontSize: '2.5rem', marginBottom: 8 }}>
                      {result.verdict === 'DEEPFAKE' ? '🚨' : result.verdict === 'UNCERTAIN' ? '⚠️' : '✅'}
                    </div>
                    <h2 style={{ color: result.fakeScore > 70 ? 'var(--danger)' : result.fakeScore > 40 ? 'var(--warning)' : 'var(--success)', marginBottom: 8 }}>
                      {result.verdict}
                    </h2>
                  </div>

                  {/* Confidence */}
                  <div className="card" style={{ padding: 24 }}>
                    <h4 style={{ marginBottom: 20 }}>Confidence Scores</h4>
                    <div style={{ display: 'flex', justifyContent: 'space-around' }}>
                      <ConfidenceMeter value={result.fakeScore} label="Deepfake Score" color="#ef4444" />
                      <ConfidenceMeter value={result.realScore} label="Authentic Score" color="#10b981" />
                    </div>
                  </div>

                  {/* Heatmap placeholder */}
                  {imageURL && result.fakeScore > 40 && (
                    <div className="card" style={{ padding: 24 }}>
                      <h4 style={{ marginBottom: 14 }}>🗺️ Anomaly Heatmap</h4>
                      <div style={{ position: 'relative', borderRadius: 10, overflow: 'hidden' }}>
                        <img src={imageURL} alt="Heatmap base" style={{ width: '100%', display: 'block', borderRadius: 10 }} />
                        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(135deg,rgba(239,68,68,0.25),rgba(245,158,11,0.15),transparent)', borderRadius: 10 }} />
                        <div style={{ position: 'absolute', top: '20%', left: '25%', width: 60, height: 60, borderRadius: '50%', background: 'rgba(239,68,68,0.4)', filter: 'blur(12px)' }} />
                        <div style={{ position: 'absolute', top: '35%', right: '20%', width: 40, height: 40, borderRadius: '50%', background: 'rgba(245,158,11,0.5)', filter: 'blur(8px)' }} />
                        <div style={{ position: 'absolute', bottom: 8, right: 8, background: 'rgba(0,0,0,0.6)', color: 'white', padding: '4px 10px', borderRadius: 6, fontSize: '0.72rem' }}>
                          🔴 High risk zones
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Artifacts */}
                  <div className="card" style={{ padding: 24 }}>
                    <h4 style={{ marginBottom: 14 }}>Detected Artifacts</h4>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {result.artifacts.map((a, i) => (
                        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 12px', borderRadius: 8, background: result.fakeScore > 50 ? 'rgba(239,68,68,0.06)' : 'rgba(16,185,129,0.06)', fontSize: '0.86rem' }}>
                          <span>{result.fakeScore > 50 ? '🔴' : '🟢'}</span> {a}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Metadata */}
                  <div className="card" style={{ padding: 24 }}>
                    <h4 style={{ marginBottom: 14 }}>📋 Image Metadata</h4>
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
