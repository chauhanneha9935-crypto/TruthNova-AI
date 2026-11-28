import React, { useState, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import ConfidenceMeter from '../components/ConfidenceMeter';
import ScanAnimation from '../components/ScanAnimation';
import { BarChart, Bar, XAxis, YAxis, Tooltip, Cell, ResponsiveContainer } from 'recharts';
import { analyzeVideo } from '../utils/api';
import { saveLocalScan } from '../utils/history';
import { exportAnalysisPDF } from '../utils/pdfReport';

export default function VideoDetect() {
  const location = useLocation();
  const autoFocusUpload = Boolean(location.state?.autoFocusUpload);
  const [video, setVideo] = useState(null);
  const [videoURL, setVideoURL] = useState(null);
  const [scanning, setScanning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const fileRef = useRef();
  const [dragging, setDragging] = useState(false);

  const handleFile = (file) => {
    if (!file || (!file.type.startsWith('video/') && !/\.(mp4|mov|avi|webm|mkv)$/i.test(file.name))) return;
    setVideo(file);
    setVideoURL(URL.createObjectURL(file));
    setResult(null);
    setError(null);
  };

  const handleAnalyzeVideo = async () => {
    if (!video || scanning) return;
    setScanning(true);
    setResult(null);
    setError(null);
    setProgress(10);

    const progressTimer = setInterval(() => {
      setProgress((prev) => (prev < 90 ? prev + 6 : prev));
    }, 450);

    try {
      const data = await analyzeVideo(video);
      clearInterval(progressTimer);
      setProgress(100);

      const timelineFrames = (data.frame_timeline || []).map((f) => ({
        frame: f.timestamp || `${f.frame_number}`,
        score: f.risk_score,
      }));

      const fakePct = data.fake_probability !== undefined ? data.fake_probability : (data.fake_score ?? 50);
      const realPct = data.real_probability !== undefined ? data.real_probability : (data.real_score ?? 50);
      const pred = data.prediction || (fakePct >= 58 ? 'FAKE' : fakePct <= 42 ? 'REAL' : 'UNCERTAIN');
      const conf = data.confidence !== undefined ? data.confidence : Math.max(fakePct, realPct);

      const formatted = {
        prediction: pred,
        verdict: data.verdict || (pred === 'FAKE' ? 'DEEPFAKE VIDEO' : pred === 'REAL' ? 'AUTHENTIC VIDEO' : 'UNCERTAIN / NEEDS REVIEW'),
        fakeScore: fakePct,
        realScore: realPct,
        confidence: conf,
        explanation: data.explanation || '',
        frames: timelineFrames.length > 0 ? timelineFrames : [{ frame: '0:01', score: fakePct }],
        frameCount: data.frame_count || 120,
        durationSeconds: data.duration_seconds || 5,
        suspiciousSegments: data.suspicious_segments || [],
        artifacts: data.artifacts_detected || [],
        modelBreakdown: data.model_breakdown || {},
        audioAnalysis: data.audio_analysis || null,
      };
      setResult(formatted);

      saveLocalScan({
        id: data.id || `vid-${Date.now()}`,
        media_type: 'video',
        target_label: video.name,
        prediction: pred,
        verdict: formatted.verdict,
        confidence: conf,
        fake_probability: fakePct,
        real_probability: realPct,
        created_at: data.timestamp || new Date().toISOString(),
        payload: { ...data, ...formatted },
      });
    } catch (err) {
      clearInterval(progressTimer);
      console.error('API analyzeVideo error:', err);
      setError(err?.response?.data?.detail || 'Failed to analyze video file. Please ensure backend is running.');
    } finally {
      setScanning(false);
    }
  };

  const handleDownloadPDF = () => {
    if (!result) return;
    exportAnalysisPDF({
      mediaType: 'VIDEO',
      filename: video?.name || 'video.mp4',
      verdict: result.verdict,
      prediction: result.prediction,
      realScore: result.realScore,
      fakeScore: result.fakeScore,
      confidence: result.confidence,
      explanation: result.explanation || 'Multi-model frame face detection and temporal continuity analysis.',
      artifacts: result.artifacts.length > 0 ? result.artifacts : result.suspiciousSegments.map(s => `${s.start}-${s.end}: ${s.reason}`),
      metrics: {
        'Total Frame Count': `${result.frameCount} frames`,
        'Duration': `${result.durationSeconds} seconds`,
        'Suspicious Segments': `${result.suspiciousSegments.length}`,
      },
    });
  };

  return (
    <div>
      <div className="page-hero">
        <div className="container">
          <div className="label-pill">🎥 Video Analysis</div>
          <h1>Video Deepfake <span className="gradient-text">Detection</span></h1>
          <p style={{ maxWidth: 540, margin: '16px auto 0' }}>
            Multi-frame OpenCV face tracking, Google SigLIP + ViT + Swin deepfake analysis, temporal jitter check, and embedded audio inspection.
          </p>
        </div>
      </div>

      <div className="section">
        <div className="container">
          <div className="grid-2" style={{ gap: 40, alignItems: 'start' }}>
            <div>
              <div
                className={`upload-zone ${dragging ? 'active' : ''} ${autoFocusUpload && !video ? 'upload-ready-highlight' : ''}`}
                onClick={() => fileRef.current.click()}
                onDrop={(e) => { e.preventDefault(); setDragging(false); handleFile(e.dataTransfer.files[0]); }}
                onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
                onDragLeave={() => setDragging(false)}
              >
                <div style={{ fontSize: '3rem', marginBottom: 16 }}>🎬</div>
                <h3 style={{ marginBottom: 8 }}>{autoFocusUpload && !video ? 'Ready — Upload Video for Detection' : 'Drop Video Here'}</h3>
                <p style={{ fontSize: '0.88rem', marginBottom: 16 }}>or click to browse video files</p>
                <span className="badge badge-primary">MP4 · MOV · AVI · WEBM · MKV</span>
                <input ref={fileRef} type="file" accept="video/*,.mp4,.mov,.avi,.webm,.mkv" hidden onChange={e => handleFile(e.target.files[0])} />
              </div>

              {error && (
                <div style={{ padding: '12px 16px', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 8, color: '#ef4444', marginTop: 16, fontSize: '0.88rem' }}>
                  ⚠️ {error}
                </div>
              )}

              {videoURL && (
                <div className="card" style={{ marginTop: 20, padding: 16 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                    <h4>Video Preview</h4>
                    <button className="btn btn-ghost btn-sm" onClick={() => { setVideo(null); setVideoURL(null); setResult(null); setError(null); }}>✕ Remove</button>
                  </div>
                  <video src={videoURL} controls style={{ width: '100%', borderRadius: 10, background: '#0f172a' }} />

                  {scanning && (
                    <div style={{ marginTop: 16 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: '0.82rem', fontWeight: 600 }}>
                        <span>Analyzing frames with SigLIP, ViT & Swin...</span><span>{progress}%</span>
                      </div>
                      <div className="progress-bar">
                        <div className="progress-fill primary" style={{ width: `${progress}%` }} />
                      </div>
                    </div>
                  )}

                  <div style={{ marginTop: 14, display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
                    <button className="btn btn-primary" onClick={handleAnalyzeVideo} disabled={scanning}>
                      {scanning ? `⏳ Processing (${progress}%)...` : '🔍 Analyze Video'}
                    </button>
                    <span style={{ fontSize: '0.8rem', color: '#64748b' }}>{video?.name} ({(video?.size / (1024 * 1024)).toFixed(1)} MB)</span>
                  </div>
                </div>
              )}
            </div>

            <div>
              {!result && !scanning && (
                <div className="card" style={{ textAlign: 'center', padding: 56 }}>
                  <div style={{ fontSize: '3rem', marginBottom: 16 }}>🎥</div>
                  <h3 style={{ color: 'var(--text3)', marginBottom: 10 }}>Upload a Video</h3>
                  <p style={{ fontSize: '0.88rem' }}>Upload a video file to begin multi-frame deepfake analysis.</p>
                </div>
              )}

              {scanning && <ScanAnimation active={true} label="Extracting keyframes and running multi-model deepfake consensus..." />}

              {result && !scanning && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                  <div className={`result-box ${result.prediction === 'FAKE' ? 'fake' : result.prediction === 'REAL' ? 'real' : 'uncertain'}`}>
                    <div style={{ fontSize: '2.5rem', marginBottom: 8 }}>
                      {result.prediction === 'FAKE' ? '🚨' : result.prediction === 'REAL' ? '✅' : '⚠️'}
                    </div>
                    <h2 style={{ color: result.prediction === 'FAKE' ? 'var(--danger)' : result.prediction === 'REAL' ? 'var(--success)' : 'var(--warning)', marginBottom: 8 }}>
                      {result.prediction === 'FAKE' ? 'DEEPFAKE VIDEO DETECTED' : result.prediction === 'REAL' ? 'AUTHENTIC VIDEO CAPTURE' : 'UNCERTAIN / NEEDS REVIEW'}
                    </h2>
                    <p style={{ fontSize: '0.88rem', marginBottom: 12 }}>
                      Calibrated Model Confidence: <strong>{result.confidence}%</strong> · {result.frameCount.toLocaleString()} frames · {result.durationSeconds}s
                    </p>
                    <button className="btn btn-sm btn-secondary" onClick={handleDownloadPDF} style={{ margin: '0 auto' }}>
                      📥 Download PDF Forensic Report
                    </button>
                  </div>

                  <div className="card" style={{ padding: 24 }}>
                    <h4 style={{ marginBottom: 20 }}>Detection Confidence</h4>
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

                  {result.modelBreakdown && (
                    <div className="card" style={{ padding: 24 }}>
                      <h4 style={{ marginBottom: 14 }}>🧠 Frame & Model Breakdown</h4>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                        {[
                          ['SigLIP Avg Fake', result.modelBreakdown.siglip_avg_fake_pct != null ? `${result.modelBreakdown.siglip_avg_fake_pct}%` : 'N/A'],
                          ['ViT Face Avg Fake', result.modelBreakdown.vit_avg_fake_pct != null ? `${result.modelBreakdown.vit_avg_fake_pct}%` : 'No Faces'],
                          ['Faces Tracked', `${result.modelBreakdown.face_frames ?? 0} frames`],
                          ['Audio Stream', result.audioAnalysis ? `${result.audioAnalysis.prediction} (${result.audioAnalysis.fake_probability}% synthetic)` : 'No Audio / Silent'],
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
                    <h4 style={{ marginBottom: 16 }}>📊 Frame Risk Timeline</h4>
                    <ResponsiveContainer width="100%" height={160}>
                      <BarChart data={result.frames} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                        <XAxis dataKey="frame" tick={{ fontSize: 10 }} />
                        <YAxis tick={{ fontSize: 10 }} domain={[0, 100]} />
                        <Tooltip formatter={(v) => [`${v}%`, 'Risk Score']} />
                        <Bar dataKey="score" radius={[3, 3, 0, 0]}>
                          {result.frames.map((entry, i) => (
                            <Cell key={i} fill={entry.score > 60 ? '#ef4444' : entry.score > 38 ? '#f59e0b' : '#10b981'} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>

                  {result.suspiciousSegments && result.suspiciousSegments.length > 0 && (
                    <div className="card" style={{ padding: 24 }}>
                      <h4 style={{ marginBottom: 14 }}>🚨 Detected Suspicious Segments</h4>
                      {result.suspiciousSegments.map((seg, i) => (
                        <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', background: 'rgba(239,68,68,0.06)', borderRadius: 8, marginBottom: 8, border: '1px solid rgba(239,68,68,0.15)', fontSize: '0.86rem' }}>
                          <span style={{ fontFamily: 'var(--font-mono)', color: '#ef4444', fontWeight: 600 }}>{seg.start} — {seg.end}</span>
                          <span style={{ color: 'var(--text2)' }}>{seg.reason}</span>
                        </div>
                      ))}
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
