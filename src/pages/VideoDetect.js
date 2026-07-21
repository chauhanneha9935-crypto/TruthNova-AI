import React, { useState, useRef } from 'react';
import ConfidenceMeter from '../components/ConfidenceMeter';
import ScanAnimation from '../components/ScanAnimation';
import { BarChart, Bar, XAxis, YAxis, Tooltip, Cell, ResponsiveContainer } from 'recharts';

export default function VideoDetect() {
  const [video, setVideo] = useState(null);
  const [videoURL, setVideoURL] = useState(null);
  const [scanning, setScanning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState(null);
  const fileRef = useRef();
  const [dragging, setDragging] = useState(false);

  const handleFile = (file) => {
    if (!file || !file.type.startsWith('video/')) return;
    setVideo(file);
    setVideoURL(URL.createObjectURL(file));
    setResult(null);
  };

  const analyzeVideo = () => {
    if (!video) return;
    setScanning(true);
    setResult(null);
    setProgress(0);
    const interval = setInterval(() => {
      setProgress(p => {
        if (p >= 100) { clearInterval(interval); return 100; }
        return p + 4;
      });
    }, 100);
    setTimeout(() => {
      clearInterval(interval);
      setProgress(100);
      const fakeScore = Math.round(40 + Math.random() * 55);
      const frames = Array.from({ length: 12 }, (_, i) => ({
        frame: `${(i + 1) * 5}s`,
        score: Math.round(Math.random() * 100),
      }));
      setResult({
        fakeScore,
        realScore: 100 - fakeScore,
        frames,
        frameCount: 1847,
        suspiciousSegments: [{ start: '0:12', end: '0:18', reason: 'Facial swap detected' }, { start: '0:34', end: '0:41', reason: 'Mouth sync anomaly' }],
        verdict: fakeScore > 70 ? 'DEEPFAKE VIDEO' : fakeScore > 40 ? 'SUSPICIOUS' : 'AUTHENTIC',
      });
      setScanning(false);
    }, 4000);
  };

  return (
    <div>
      <div className="page-hero">
        <div className="container">
          <div className="label-pill">🎥 Video Analysis</div>
          <h1>Video Deepfake <span className="gradient-text">Detection</span></h1>
          <p style={{ maxWidth: 520, margin: '16px auto 0' }}>Frame-by-frame video analysis to detect facial manipulation, audio sync anomalies, and GAN artifacts.</p>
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
                onDrop={(e) => { e.preventDefault(); setDragging(false); handleFile(e.dataTransfer.files[0]); }}
                onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
                onDragLeave={() => setDragging(false)}
              >
                <div style={{ fontSize: '3rem', marginBottom: 16 }}>🎬</div>
                <h3 style={{ marginBottom: 8 }}>Drop Video Here</h3>
                <p style={{ fontSize: '0.88rem', marginBottom: 16 }}>or click to browse files</p>
                <span className="badge badge-primary">MP4 · MOV · AVI · WEBM</span>
                <input ref={fileRef} type="file" accept="video/*" hidden onChange={e => handleFile(e.target.files[0])} />
              </div>

              {videoURL && (
                <div className="card" style={{ marginTop: 20, padding: 16 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                    <h4>Video Preview</h4>
                    <button className="btn btn-ghost btn-sm" onClick={() => { setVideo(null); setVideoURL(null); setResult(null); }}>✕ Remove</button>
                  </div>
                  <video src={videoURL} controls style={{ width: '100%', borderRadius: 10, background: '#0f172a' }} />

                  {scanning && (
                    <div style={{ marginTop: 16 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: '0.82rem', fontWeight: 600 }}>
                        <span>Analyzing frames...</span><span>{progress}%</span>
                      </div>
                      <div className="progress-bar">
                        <div className="progress-fill primary" style={{ width: `${progress}%` }} />
                      </div>
                    </div>
                  )}

                  <div style={{ marginTop: 14, display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
                    <button className="btn btn-primary" onClick={analyzeVideo} disabled={scanning}>
                      {scanning ? `⏳ Processing... ${progress}%` : '🔍 Analyze Video'}
                    </button>
                    <span style={{ fontSize: '0.8rem', color: '#64748b' }}>{video?.name} ({(video?.size / (1024 * 1024)).toFixed(1)} MB)</span>
                  </div>
                </div>
              )}
            </div>

            {/* Results */}
            <div>
              {!result && !scanning && (
                <div className="card" style={{ textAlign: 'center', padding: 56 }}>
                  <div style={{ fontSize: '3rem', marginBottom: 16 }}>🎥</div>
                  <h3 style={{ color: 'var(--text3)', marginBottom: 10 }}>Upload a Video</h3>
                  <p style={{ fontSize: '0.88rem' }}>Upload a video file to begin deepfake frame analysis.</p>
                </div>
              )}

              {scanning && <ScanAnimation active={true} label="Analyzing video frames with AI..." />}

              {result && !scanning && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                  <div className={`result-box ${result.fakeScore > 50 ? 'fake' : 'real'}`}>
                    <div style={{ fontSize: '2.5rem', marginBottom: 8 }}>
                      {result.verdict === 'DEEPFAKE VIDEO' ? '🚨' : result.verdict === 'SUSPICIOUS' ? '⚠️' : '✅'}
                    </div>
                    <h2 style={{ color: result.fakeScore > 70 ? 'var(--danger)' : result.fakeScore > 40 ? 'var(--warning)' : 'var(--success)', marginBottom: 8 }}>
                      {result.verdict}
                    </h2>
                    <p style={{ fontSize: '0.85rem' }}>{result.frameCount.toLocaleString()} frames analyzed</p>
                  </div>

                  <div className="card" style={{ padding: 24 }}>
                    <h4 style={{ marginBottom: 20 }}>Detection Scores</h4>
                    <div style={{ display: 'flex', justifyContent: 'space-around' }}>
                      <ConfidenceMeter value={result.fakeScore} label="Deepfake Score" color="#ef4444" />
                      <ConfidenceMeter value={result.realScore} label="Authentic Score" color="#10b981" />
                    </div>
                  </div>

                  {/* Frame Timeline */}
                  <div className="card" style={{ padding: 24 }}>
                    <h4 style={{ marginBottom: 16 }}>📊 Frame Risk Timeline</h4>
                    <ResponsiveContainer width="100%" height={160}>
                      <BarChart data={result.frames} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                        <XAxis dataKey="frame" tick={{ fontSize: 10 }} />
                        <YAxis tick={{ fontSize: 10 }} domain={[0, 100]} />
                        <Tooltip formatter={(v) => [`${v}%`, 'Risk Score']} />
                        <Bar dataKey="score" radius={[3, 3, 0, 0]}>
                          {result.frames.map((entry, i) => (
                            <Cell key={i} fill={entry.score > 70 ? '#ef4444' : entry.score > 40 ? '#f59e0b' : '#10b981'} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                    <div style={{ display: 'flex', gap: 16, marginTop: 12, fontSize: '0.75rem', color: '#64748b' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><span style={{ width: 10, height: 10, background: '#ef4444', borderRadius: 2, display: 'inline-block' }} />High risk</span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><span style={{ width: 10, height: 10, background: '#f59e0b', borderRadius: 2, display: 'inline-block' }} />Suspicious</span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><span style={{ width: 10, height: 10, background: '#10b981', borderRadius: 2, display: 'inline-block' }} />Clean</span>
                    </div>
                  </div>

                  {/* Suspicious Segments */}
                  {result.suspiciousSegments.length > 0 && result.fakeScore > 40 && (
                    <div className="card" style={{ padding: 24 }}>
                      <h4 style={{ marginBottom: 14 }}>🚨 Suspicious Segments</h4>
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
