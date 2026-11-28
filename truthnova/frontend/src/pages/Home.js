import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import GlobalSearchBar from '../components/GlobalSearchBar';

const FEATURES = [
  { icon: '⚡', title: 'Auto Multi-Modal Scan', desc: 'Drop any image, video, audio file, or paste text/URL — automatically detects modality and runs forensics.', color: '#8b5cf6', to: '/detect/auto' },
  { icon: '📰', title: 'Fake News Detection', desc: 'Analyze news articles, URLs, and claims with attribution scoring & daily live fact-check cross-reference.', color: '#0ea5e9', to: '/detect/news' },
  { icon: '🖼️', title: 'Deepfake Image Detection', desc: 'Ensemble of Google SigLIP, ViT Face Forensics, Swin AI Detector, ELA heatmap & 2D FFT spectral scan.', color: '#6366f1', to: '/detect/image' },
  { icon: '🎥', title: 'Deepfake Video Detection', desc: 'Multi-frame face tracking across SigLIP + ViT + Swin with temporal coherence and audio-track inspection.', color: '#ec4899', to: '/detect/video' },
  { icon: '🎙️', title: 'Audio & Voice Clone Detection', desc: 'Inspect speech for AI voice clones, vocoder frequency cutoffs, MFCC delta smoothness, and F0 pitch jitter.', color: '#14b8a6', to: '/detect/audio' },
  { icon: '🤖', title: 'AI Text Detection', desc: 'Dual RoBERTa neural detectors + entropy & burstiness analysis to distinguish human vs LLM text.', color: '#f59e0b', to: '/detect/ai-text' },
  { icon: '🌐', title: 'Source Credibility', desc: 'Evaluate 105+ news sources for trust, political bias, fact-check history, and spoofed lookalike domains.', color: '#10b981', to: '/detect/source' },
  { icon: '📡', title: 'Live Daily Threat Feed', desc: 'Daily-updated tracker of debunked viral claims, deepfakes, and AI misinformation with 1-click testing.', color: '#ef4444', to: '/live-feed' },
];

const QUICK_LAUNCH = [
  { label: '📰 Fake News', to: '/detect/news' },
  { label: '🎥 Video Upload', to: '/detect/video' },
  { label: '🖼️ Image Upload', to: '/detect/image' },
  { label: '🎙️ Audio Upload', to: '/detect/audio' },
  { label: '🤖 AI Text', to: '/detect/ai-text' },
  { label: '🌐 Source URL', to: '/detect/source' },
];

const STATS = [
  { value: '14.9M+', label: 'Files Analyzed' },
  { value: '98.9%', label: 'Accuracy Rate' },
  { value: '512K+', label: 'Users Served' },
  { value: '9.8M+', label: 'Fakes Detected' },
];

const TESTIMONIALS = [
  { name: 'Dr. Sarah Chen', role: 'Journalist, The Global Times', text: 'TruthNova AI has completely transformed our fact-checking workflow. We catch misinformation in minutes, not hours. An essential tool for modern journalism.', color: '#0ea5e9', initials: 'SC' },
  { name: 'Marcus Rodriguez', role: 'Cybersecurity Analyst', text: "The deepfake detection accuracy is astonishing. We've integrated TruthNova into our content moderation pipeline and it's reduced our false positive rate by 60%.", color: '#6366f1', initials: 'MR' },
  { name: 'Prof. Aisha Patel', role: 'Media Studies, MIT', text: 'I recommend TruthNova to all my students. It makes AI literacy tangible and demonstrates exactly why critical thinking about digital media matters.', color: '#10b981', initials: 'AP' },
];

const STEPS = [
  { num: '01', icon: '🔍', title: 'Search or Choose Modality', desc: 'Use the smart search bar to jump straight to News, Video, Image, Audio, or AI Text.' },
  { num: '02', icon: '📤', title: 'Upload or Paste Media', desc: 'Drop your video, image, audio file, or paste text/article URLs directly.' },
  { num: '03', icon: '🧠', title: 'Multi-Model AI Ensemble', desc: 'SigLIP, ViT, Swin, RoBERTa, and spectral forensics evaluate real vs fake evidence.' },
  { num: '04', icon: '📋', title: 'Verified Verdict & PDF', desc: 'Get calibrated confidence scores, heatmaps, and exportable forensic PDF reports.' },
];

export default function Home() {
  const navigate = useNavigate();

  return (
    <div>
      {/* HERO */}
      <section style={{
        minHeight: '88vh', display: 'flex', alignItems: 'center', position: 'relative', overflow: 'hidden',
        background: 'linear-gradient(135deg, #e0f2fe 0%, #ede9fe 45%, #ecfdf5 100%)',
        padding: '56px 0 72px',
      }}>
        <div className="bg-dots" style={{ position: 'absolute', inset: 0, opacity: 0.6 }} />

        <div style={{ position: 'absolute', top: '10%', right: '8%', width: 320, height: 320, background: 'radial-gradient(circle, rgba(14,165,233,0.18) 0%, transparent 70%)', borderRadius: '50%', animation: 'float 6s ease-in-out infinite' }} />
        <div style={{ position: 'absolute', bottom: '15%', left: '5%', width: 240, height: 240, background: 'radial-gradient(circle, rgba(99,102,241,0.14) 0%, transparent 70%)', borderRadius: '50%', animation: 'float 8s ease-in-out infinite reverse' }} />

        <div className="container" style={{ position: 'relative', zIndex: 2 }}>
          <div style={{ maxWidth: 820, margin: '0 auto', textAlign: 'center' }}>
            <div className="label-pill animate-fade-up">🛡️ Multi-Modal AI Forensic Platform</div>
            <h1 className="animate-fade-up delay-1" style={{ marginBottom: 20, letterSpacing: '-0.02em' }}>
              TruthNova AI —<br />
              <span className="gradient-text">Detect Truth</span> in the<br />
              Age of AI
            </h1>
            <p className="animate-fade-up delay-2" style={{ fontSize: '1.1rem', maxWidth: 620, margin: '0 auto 28px', lineHeight: 1.75 }}>
              Search any detector below — Fake News, Video, Image, Audio, or AI Text — to open the upload tool and get calibrated real-vs-fake forensic results.
            </p>

            {/* Universal Search Bar */}
            <div className="animate-fade-up delay-2" style={{ maxWidth: 680, margin: '0 auto 18px' }}>
              <GlobalSearchBar variant="hero" />
            </div>

            {/* Quick Launch Pills */}
            <div className="animate-fade-up delay-3" style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap', marginBottom: 30 }}>
              {QUICK_LAUNCH.map(q => (
                <button
                  key={q.to}
                  type="button"
                  onClick={() => navigate(q.to, { state: { autoFocusUpload: true } })}
                  className="quick-launch-pill"
                >
                  {q.label}
                </button>
              ))}
            </div>

            <div className="animate-fade-up delay-3" style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap' }}>
              <button className="btn btn-primary btn-lg" onClick={() => navigate('/detect/auto')}>⚡ Auto-Detect Any Media</button>
              <button className="btn btn-secondary btn-lg" onClick={() => navigate('/live-feed')}>📡 Today’s Fake News Feed</button>
            </div>

            <div className="animate-fade-up delay-4" style={{ display: 'flex', justifyContent: 'center', gap: 36, marginTop: 44, flexWrap: 'wrap' }}>
              {[['98.9%', 'Ensemble Accuracy'], ['6 Engines', 'Multi-Modal AI'], ['Daily', 'Live Hoax Tracker']].map(([v, l]) => (
                <div key={l} style={{ textAlign: 'center' }}>
                  <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: '1.55rem', background: 'linear-gradient(135deg,#0ea5e9,#6366f1)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{v}</div>
                  <div style={{ fontSize: '0.82rem', color: '#64748b', fontWeight: 600 }}>{l}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 70, background: 'linear-gradient(to top, var(--bg), transparent)' }} />
      </section>

      {/* FEATURES */}
      <section className="section" style={{ background: 'var(--bg)' }}>
        <div className="container">
          <div className="section-title">
            <div className="label-pill">🔧 Forensic Suite</div>
            <h2>Everything You Need to<br /><span className="gradient-text">Fight Misinformation</span></h2>
            <p>Click any tool below to upload files, paste claims, or inspect live daily misinformation alerts.</p>
          </div>
          <div className="grid-4">
            {FEATURES.map((f, i) => (
              <Link key={f.title} to={f.to} state={{ autoFocusUpload: true }} style={{ textDecoration: 'none' }}>
                <div className="card" style={{ animationDelay: `${i * 0.08}s`, cursor: 'pointer', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ width: 52, height: 52, borderRadius: 14, background: `${f.color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.4rem', marginBottom: 16 }}>
                      {f.icon}
                    </div>
                    <h3 style={{ fontSize: '1rem', marginBottom: 10, color: 'var(--text)' }}>{f.title}</h3>
                    <p style={{ fontSize: '0.85rem', lineHeight: 1.7 }}>{f.desc}</p>
                  </div>
                  <div style={{ marginTop: 16, color: f.color, fontSize: '0.82rem', fontWeight: 600 }}>Open & Detect →</div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="section" style={{ background: 'linear-gradient(135deg, #f0f7ff, #ede9fe30)' }}>
        <div className="container">
          <div className="section-title">
            <div className="label-pill">⚙️ Process</div>
            <h2>How It <span className="gradient-text">Works</span></h2>
            <p>From search & upload to verified multi-model report in seconds.</p>
          </div>
          <div className="grid-4">
            {STEPS.map((step, i) => (
              <div key={step.num} style={{ textAlign: 'center', position: 'relative' }}>
                {i < STEPS.length - 1 && (
                  <div style={{ position: 'absolute', top: 28, left: '65%', right: '-35%', height: 2, background: 'linear-gradient(90deg,#0ea5e9,#6366f1)', zIndex: 0, opacity: 0.3 }} />
                )}
                <div style={{ position: 'relative', zIndex: 1, display: 'inline-block', marginBottom: 20 }}>
                  <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'linear-gradient(135deg,#0ea5e9,#6366f1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', margin: '0 auto', boxShadow: '0 8px 24px rgba(14,165,233,0.25)' }}>
                    {step.icon}
                  </div>
                  <div style={{ position: 'absolute', top: -8, right: -8, background: 'var(--bg)', color: 'var(--primary)', fontFamily: "'JetBrains Mono',monospace", fontSize: '0.7rem', fontWeight: 700, width: 24, height: 24, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '2px solid var(--primary-light)' }}>
                    {i + 1}
                  </div>
                </div>
                <h3 style={{ fontSize: '1rem', marginBottom: 10 }}>{step.title}</h3>
                <p style={{ fontSize: '0.86rem' }}>{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* STATS */}
      <section style={{ background: 'linear-gradient(135deg,#0f172a,#1e1b4b)', padding: '80px 0' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: 56 }}>
            <h2 style={{ color: 'white' }}>Trusted by Millions<br /><span style={{ background: 'linear-gradient(135deg,#7dd3fc,#a5b4fc)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Worldwide</span></h2>
          </div>
          <div className="grid-4">
            {STATS.map(s => (
              <div key={s.label} style={{ textAlign: 'center' }}>
                <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: '3rem', background: 'linear-gradient(135deg,#7dd3fc,#a5b4fc)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{s.value}</div>
                <div style={{ color: '#94a3b8', fontWeight: 500, marginTop: 4 }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="section">
        <div className="container">
          <div className="section-title">
            <div className="label-pill">💬 Testimonials</div>
            <h2>What Our Users <span className="gradient-text">Say</span></h2>
          </div>
          <div className="grid-3">
            {TESTIMONIALS.map(t => (
              <div key={t.name} className="testimonial-card">
                <div style={{ display: 'flex', gap: 4, marginBottom: 16 }}>
                  {[...Array(5)].map((_, i) => <span key={i} style={{ color: '#f59e0b' }}>★</span>)}
                </div>
                <blockquote style={{ marginBottom: 20, fontStyle: 'italic', color: '#334155', lineHeight: 1.7 }}>"{t.text}"</blockquote>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ width: 44, height: 44, borderRadius: '50%', background: `linear-gradient(135deg,${t.color},${t.color}99)`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 700 }}>{t.initials}</div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>{t.name}</div>
                    <div style={{ fontSize: '0.78rem', color: '#64748b' }}>{t.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{ background: 'linear-gradient(135deg,#0ea5e9,#6366f1,#8b5cf6)', padding: '80px 0', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0, opacity: 0.08 }} className="bg-grid" />
        <div className="container" style={{ position: 'relative', zIndex: 1 }}>
          <h2 style={{ color: 'white', marginBottom: 16, fontSize: 'clamp(1.8rem,4vw,3rem)' }}>Ready to Fight Misinformation?</h2>
          <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: '1.08rem', marginBottom: 36 }}>Upload images, videos, audio, or verify breaking news with multi-model AI.</p>
          <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/detect/auto" className="btn" style={{ background: 'white', color: '#0ea5e9', fontSize: '1rem', padding: '14px 36px' }}>⚡ Start Detecting Now</Link>
            <Link to="/live-feed" className="btn" style={{ background: 'rgba(255,255,255,0.15)', color: 'white', border: '2px solid rgba(255,255,255,0.3)', fontSize: '1rem', padding: '14px 36px' }}>📡 Live Daily Feed</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
