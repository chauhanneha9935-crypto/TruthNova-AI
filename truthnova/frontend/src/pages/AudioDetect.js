import React, { useState, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import ConfidenceMeter from '../components/ConfidenceMeter';
import ScanAnimation from '../components/ScanAnimation';
import { analyzeAudio } from '../utils/api';
import { saveLocalScan } from '../utils/history';
import { exportAnalysisPDF } from '../utils/pdfReport';

export default function AudioDetect() {
  const location = useLocation();
  const autoFocusUpload = Boolean(location.state?.autoFocusUpload);
  const [audioFile, setAudioFile] = useState(null);
  const [audioURL, setAudioURL] = useState(null);
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [dragging, setDragging] = useState(false);
  const fileRef = useRef();

  const handleFile = (file) => {
    if (!file) return;
    const validExts = ['.wav', '.mp3', '.ogg', '.flac', '.m4a', '.aac'];
    const hasValidExt = validExts.some(ext => file.name.toLowerCase().endsWith(ext));
    const isValidMime = file.type.startsWith('audio/');
    if (!isValidMime && !hasValidExt) {
      setError('Please select a valid audio file (WAV, MP3, OGG, FLAC, M4A).');
      return;
    }
    setAudioFile(file);
    setAudioURL(URL.createObjectURL(file));
    setResult(null);
    setError(null);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    handleFile(e.dataTransfer.files[0]);
  };

  const handleAnalyze = async () => {
    if (!audioFile || scanning) return;
    setScanning(true);
    setResult(null);
    setError(null);

    try {
      const data = await analyzeAudio(audioFile);
      const formatted = {
        prediction: data.prediction,
        verdict: data.verdict || data.prediction,
        fakeScore: data.fake_probability,
        realScore: data.real_probability,
        confidence: data.confidence,
        artifacts: data.artifacts_detected || [],
        audioMetrics: data.audio_metrics || {},
        spectralAnalysis: data.spectral_analysis || {},
        filename: data.filename || audioFile.name,
      };
      setResult(formatted);
      saveLocalScan({
        id: data.id || `aud-${Date.now()}`,
        media_type: 'audio',
        target_label: audioFile.name,
        prediction: data.prediction,
        verdict: formatted.verdict,
        confidence: data.confidence,
        fake_probability: data.fake_probability,
        real_probability: data.real_probability,
        created_at: data.timestamp || new Date().toISOString(),
        payload: { ...data, ...formatted },
      });
    } catch (err) {
      console.error('API analyzeAudio error:', err);
      setError(err?.response?.data?.detail || 'Failed to analyze audio with AI acoustic engine. Verify backend connection.');
    } finally {
      setScanning(false);
    }
  };

  const handleDownloadPDF = () => {
    if (!result) return;
    exportAnalysisPDF({
      mediaType: 'AUDIO',
      filename: result.filename || audioFile?.name,
      verdict: result.verdict,
      prediction: result.prediction,
      realScore: result.realScore,
      fakeScore: result.fakeScore,
      confidence: result.confidence,
      explanation: result.prediction === 'FAKE'
        ? 'Voice synthesis and neural vocoder artifacts detected. Pitch micro-jitter and high-frequency spectral roll-off indicate AI generation (TTS / Voice Cloning).'
        : result.prediction === 'REAL'
        ? 'Acoustic micro-jitter, wideband microphone sensor noise, and harmonic pitch fluctuations confirm authentic human vocal tract origin.'
        : 'Acoustic parameters fall into the intermediate uncertainty interval. Manual forensic audition recommended.',
      artifacts: result.artifacts,
      metrics: {
        'Duration': `${result.audioMetrics.duration_seconds || 0} seconds`,
        'Sample Rate': `${result.audioMetrics.sample_rate || 22050} Hz`,
        'Pitch F0 Frequency': `${result.audioMetrics.pitch_f0_hz || 0} Hz`,
        'Pitch Micro-Jitter': `${result.audioMetrics.pitch_jitter || 0}`,
        'Spectral Rolloff': `${result.audioMetrics.spectral_rolloff || 0} Hz`,
        'High-Frequency Ratio': `${result.audioMetrics.hf_energy_ratio || 0}`,
      },
    });
  };

  return (
    <div>
      <div className="page-hero">
        <div className="container">
          <div className="label-pill">🎙️ Acoustic Forensics</div>
          <h1>Audio Deepfake & <span className="gradient-text">Voice Clone</span> Detection</h1>
          <p style={{ maxWidth: 540, margin: '16px auto 0' }}>
            Identify synthetic voices, TTS clones, and neural vocoder artifacts using VAD-trimmed MFCC delta analysis, spectral flux, and F0 pitch micro-jitter telemetry.
          </p>
        </div>
      </div>

      <div className="section">
        <div className="container">
          <div className="grid-2" style={{ gap: 40, alignItems: 'start' }}>
            <div>
              <div
                className={`upload-zone ${dragging ? 'active' : ''} ${autoFocusUpload && !audioFile ? 'upload-ready-highlight' : ''}`}
                onClick={() => fileRef.current.click()}
                onDrop={handleDrop}
                onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
                onDragLeave={() => setDragging(false)}
              >
                <div style={{ fontSize: '3rem', marginBottom: 16 }}>🎙️</div>
                <h3 style={{ marginBottom: 8 }}>{autoFocusUpload && !audioFile ? 'Ready — Upload Audio for Detection' : 'Drop Audio File Here'}</h3>
                <p style={{ fontSize: '0.88rem', marginBottom: 16 }}>or click to browse audio recordings</p>
                <span className="badge badge-primary">WAV · MP3 · OGG · FLAC · M4A</span>
                <input
                  ref={fileRef}
                  type="file"
                  accept="audio/*,.wav,.mp3,.ogg,.flac,.m4a"
                  hidden
                  onChange={(e) => handleFile(e.target.files[0])}
                />
              </div>

              {error && (
                <div style={{ padding: '12px 16px', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 8, color: '#ef4444', marginTop: 16, fontSize: '0.88rem' }}>
                  ⚠️ {error}
                </div>
              )}

              {audioURL && (
                <div className="card" style={{ marginTop: 20, padding: 20 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
                    <h4 style={{ margin: 0 }}>🎵 Audio Playback Preview</h4>
                    <button
                      className="btn btn-ghost btn-sm"
                      onClick={() => { setAudioFile(null); setAudioURL(null); setResult(null); setError(null); }}
                    >
                      ✕ Remove
                    </button>
                  </div>

                  <audio controls src={audioURL} style={{ width: '100%', marginBottom: 14 }} />

                  <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
                    <button className="btn btn-primary" onClick={handleAnalyze} disabled={scanning}>
                      {scanning ? '⏳ Analyzing Acoustic Spectral Signatures...' : '🔍 Analyze Audio Track'}
                    </button>
                    <span style={{ fontSize: '0.82rem', color: '#64748b' }}>
                      {audioFile?.name} ({(audioFile.size / 1024).toFixed(1)} KB)
                    </span>
                  </div>
                </div>
              )}

              {scanning && (
                <ScanAnimation
                  active={true}
                  label="Computing MFCC deltas, high-frequency cutoff, and F0 pitch micro-jitter contours..."
                />
              )}
            </div>

            <div>
              {!result && !scanning && (
                <div className="card" style={{ textAlign: 'center', padding: 56 }}>
                  <div style={{ fontSize: '3rem', marginBottom: 16 }}>🎙️</div>
                  <h3 style={{ color: 'var(--text3)', marginBottom: 10 }}>Upload an Audio Recording</h3>
                  <p style={{ fontSize: '0.88rem' }}>
                    Inspect speech samples for synthetic voice cloning and neural vocoder artifacts.
                  </p>
                </div>
              )}

              {result && !scanning && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                  <div className={`result-box ${result.prediction === 'FAKE' ? 'fake' : result.prediction === 'REAL' ? 'real' : 'uncertain'}`}>
                    <div style={{ fontSize: '2.5rem', marginBottom: 8 }}>
                      {result.prediction === 'FAKE' ? '🚨' : result.prediction === 'REAL' ? '✅' : '⚠️'}
                    </div>
                    <h2 style={{ color: result.prediction === 'FAKE' ? 'var(--danger)' : result.prediction === 'REAL' ? 'var(--success)' : 'var(--warning)', marginBottom: 8 }}>
                      {result.prediction === 'FAKE' ? 'SYNTHETIC / AI VOICE DETECTED' : result.prediction === 'REAL' ? 'AUTHENTIC HUMAN SPEECH' : 'UNCERTAIN / NEEDS AUDITORY REVIEW'}
                    </h2>
                    <p style={{ fontSize: '0.9rem', marginBottom: 14 }}>
                      Calibrated Model Confidence: <strong>{result.confidence}%</strong>
                    </p>
                    <button className="btn btn-sm btn-secondary" onClick={handleDownloadPDF} style={{ margin: '0 auto' }}>
                      📥 Download PDF Forensic Report
                    </button>
                  </div>

                  <div className="card" style={{ padding: 24 }}>
                    <h4 style={{ marginBottom: 20 }}>Acoustic Probability Calibration</h4>
                    <div style={{ display: 'flex', justifyContent: 'space-around', marginBottom: 20 }}>
                      <ConfidenceMeter value={result.fakeScore} label="Synthetic AI Speech" color="#ef4444" />
                      <ConfidenceMeter value={result.realScore} label="Authentic Human Speech" color="#10b981" />
                    </div>
                    <div className="progress-bar">
                      <div
                        className={`progress-fill ${result.prediction === 'FAKE' ? 'danger' : result.prediction === 'REAL' ? 'success' : 'primary'}`}
                        style={{ width: `${result.confidence}%` }}
                      />
                    </div>
                  </div>

                  {result.artifacts && result.artifacts.length > 0 && (
                    <div className="card" style={{ padding: 24 }}>
                      <h4 style={{ marginBottom: 14 }}>Acoustic Forensic Indicators</h4>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                        {result.artifacts.map((a, i) => (
                          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', borderRadius: 8, background: result.prediction === 'FAKE' ? 'rgba(239,68,68,0.06)' : result.prediction === 'REAL' ? 'rgba(16,185,129,0.06)' : 'rgba(245,158,11,0.06)', fontSize: '0.88rem' }}>
                            <span>{result.prediction === 'FAKE' ? '🔴' : result.prediction === 'REAL' ? '🟢' : '🟡'}</span>
                            {a}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {result.audioMetrics && (
                    <div className="card" style={{ padding: 24 }}>
                      <h4 style={{ marginBottom: 14 }}>📊 Acoustic Signal Telemetry</h4>
                      <div className="table-wrap">
                        <table>
                          <tbody>
                            <tr><td style={{ fontWeight: 600, color: 'var(--text3)' }}>Duration</td><td style={{ fontFamily: 'var(--font-mono)' }}>{result.audioMetrics.duration_seconds}s</td></tr>
                            <tr><td style={{ fontWeight: 600, color: 'var(--text3)' }}>Sample Rate</td><td style={{ fontFamily: 'var(--font-mono)' }}>{result.audioMetrics.sample_rate} Hz</td></tr>
                            <tr><td style={{ fontWeight: 600, color: 'var(--text3)' }}>Fundamental Pitch (F0)</td><td style={{ fontFamily: 'var(--font-mono)' }}>{result.audioMetrics.pitch_f0_hz} Hz</td></tr>
                            <tr>
                              <td style={{ fontWeight: 600, color: 'var(--text3)' }}>Pitch Micro-Jitter</td>
                              <td style={{ fontFamily: 'var(--font-mono)' }}>{result.audioMetrics.pitch_jitter} ({result.audioMetrics.pitch_jitter < 0.012 ? '⚠️ Synthetic Low Jitter' : '✓ Natural Human Jitter'})</td>
                            </tr>
                            <tr><td style={{ fontWeight: 600, color: 'var(--text3)' }}>Spectral Rolloff Frequency</td><td style={{ fontFamily: 'var(--font-mono)' }}>{result.audioMetrics.spectral_rolloff} Hz</td></tr>
                            <tr><td style={{ fontWeight: 600, color: 'var(--text3)' }}>High-Frequency Energy Ratio</td><td style={{ fontFamily: 'var(--font-mono)' }}>{result.audioMetrics.hf_energy_ratio}</td></tr>
                          </tbody>
                        </table>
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
