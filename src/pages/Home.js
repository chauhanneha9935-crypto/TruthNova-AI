import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const FEATURES = [
  { icon: '📰', title: 'Fake News Detection', desc: 'Analyze news articles and identify misinformation using advanced NLP models trained on millions of articles.', color: '#0ea5e9', to: '/detect/news' },
  { icon: '🖼️', title: 'Deepfake Image Detection', desc: 'Detect AI-generated or manipulated images with pixel-level analysis and neural network classification.', color: '#6366f1', to: '/detect/image' },
  { icon: '🎥', title: 'Deepfake Video Detection', desc: 'Frame-by-frame video analysis to detect facial manipulation, synthetic generation, and splicing.', color: '#ec4899', to: '/detect/video' },
  { icon: '🤖', title: 'AI Text Detection', desc: 'Distinguish human-written content from AI-generated text using entropy analysis and perplexity scoring.', color: '#f59e0b', to: '/detect/ai-text' },
  { icon: '🌐', title: 'Source Credibility', desc: 'Evaluate news sources for bias, reliability, history of misinformation, and domain reputation.', color: '#10b981', to: '/detect/source' },
  { icon: '⚡', title: 'Real-Time Fact Checking', desc: 'Cross-reference claims with trusted knowledge bases and authoritative fact-checking databases.', color: '#8b5cf6', to: '/detect/news' },
  { icon: '📊', title: 'Confidence Scoring', desc: 'Every analysis comes with detailed probability scores and confidence intervals for full transparency.', color: '#06b6d4', to: '/report' },
  { icon: '📋', title: 'Detailed Reports', desc: 'Generate comprehensive PDF reports with visualizations, evidence, and recommendations.', color: '#f97316', to: '/report' },
];

const STATS = [
  { value: '12M+', label: 'Files Analyzed' },
  { value: '98.7%', label: 'Accuracy Rate' },
  { value: '450K+', label: 'Users Served' },
  { value: '8.4M+', label: 'Fakes Detected' },
];

const TESTIMONIALS = [
  { name: 'Dr. Sarah Chen', role: 'Journalist, The Global Times', text: 'TruthNova AI has completely transformed our fact-checking workflow. We catch misinformation in minutes, not hours. An essential tool for modern journalism.', color: '#0ea5e9', initials: 'SC' },
  { name: 'Marcus Rodriguez', role: 'Cybersecurity Analyst', text: "The deepfake detection accuracy is astonishing. We've integrated TruthNova into our content moderation pipeline and it's reduced our false positive rate by 60%.", color: '#6366f1', initials: 'MR' },
  { name: 'Prof. Aisha Patel', role: 'Media Studies, MIT', text: 'I recommend TruthNova to all my students. It makes AI literacy tangible and demonstrates exactly why critical thinking about digital media matters.', color: '#10b981', initials: 'AP' },
];

const STEPS = [
  { num: '01', icon: '📤', title: 'Upload or Paste', desc: 'Upload files or paste text/URLs directly into the platform.' },
  { num: '02', icon: '🧠', title: 'AI Analysis', desc: 'Our models analyze content using multiple detection layers.' },
  { num: '03', icon: '📊', title: 'Get Results', desc: 'Receive detailed scores and highlighted suspicious elements.' },
  { num: '04', icon: '📋', title: 'Download Report', desc: 'Export comprehensive PDF reports for sharing or archiving.' },
];

function StatCounter({ value, label }) {
  const [count, setCount] = useState(false);
  const ref = useRef();

  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setCount(true); }, { threshold: 0.5 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);

  return (
    <div className="stat-card" ref={ref}>
      <div className={`stat-value ${count ? 'animate-fade-up' : ''}`} style={{ opacity: count ? 1 : 0, transition: 'opacity 0.8s' }}>
        {value}
      </div>
      <div className="stat-label">{label}</div>
    </div>
  );
}

export default function Home() {
  const navigate = useNavigate();

  return (
    <div>
      {/* HERO */}
      <section style={{
        minHeight: '92vh', display: 'flex', alignItems: 'center', position: 'relative', overflow: 'hidden',
        background: 'linear-gradient(135deg, #e0f2fe 0%, #ede9fe 45%, #ecfdf5 100%)'
      }}>
        <div className="bg-dots" style={{ position: 'absolute', inset: 0, opacity: 0.6 }} />

        {/* Floating blobs */}
        <div style={{ position: 'absolute', top: '10%', right: '8%', width: 320, height: 320, background: 'radial-gradient(circle, rgba(14,165,233,0.18) 0%, transparent 70%)', borderRadius: '50%', animation: 'float 6s ease-in-out infinite' }} />
        <div style={{ position: 'absolute', bottom: '15%', left: '5%', width: 240, height: 240, background: 'radial-gradient(circle, rgba(99,102,241,0.14) 0%, transparent 70%)', borderRadius: '50%', animation: 'float 8s ease-in-out infinite reverse' }} />
        <div style={{ position: 'absolute', top: '40%', right: '25%', width: 160, height: 160, background: 'radial-gradient(circle, rgba(16,185,129,0.12) 0%, transparent 70%)', borderRadius: '50%', animation: 'float 5s ease-in-out infinite 1s' }} />

        <div className="container" style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ maxWidth: 760, margin: '0 auto', textAlign: 'center' }}>
            <div className="label-pill animate-fade-up">🏆 #1 AI Truth Detection Platform</div>
            <h1 className="animate-fade-up delay-1" style={{ marginBottom: 24, letterSpacing: '-0.02em' }}>
              TruthNova AI —<br />
              <span className="gradient-text">Detect Truth</span> in the<br />
              Age of AI
            </h1>
            <p className="animate-fade-up delay-2" style={{ fontSize: '1.15rem', maxWidth: 580, margin: '0 auto 40px', lineHeight: 1.8 }}>
              Advanced artificial intelligence that detects fake news, deepfakes, AI-generated content, and misinformation — with industry-leading accuracy and real-time analysis.
            </p>
            <div className="animate-fade-up delay-3" style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap' }}>
              <button className="btn btn-primary btn-lg" onClick={() => navigate('/detect/news')}>🔍 Detect Content</button>
              <button className="btn btn-secondary btn-lg" onClick={() => navigate('/detect/ai-text')}>📊 Try Demo</button>
              <button className="btn btn-ghost btn-lg" onClick={() => navigate('/about')}>ℹ️ Learn More</button>
            </div>

            <div className="animate-fade-up delay-4" style={{ display: 'flex', justifyContent: 'center', gap: 32, marginTop: 52, flexWrap: 'wrap' }}>
              {[['98.7%', 'Accuracy'], ['< 2s', 'Analysis Time'], ['12M+', 'Files Scanned']].map(([v, l]) => (
                <div key={l} style={{ textAlign: 'center' }}>
                  <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: '1.6rem', background: 'linear-gradient(135deg,#0ea5e9,#6366f1)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{v}</div>
                  <div style={{ fontSize: '0.82rem', color: '#64748b', fontWeight: 600 }}>{l}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 80,
          background: 'linear-gradient(to top, var(--bg), transparent)' }} />
      </section>

      {/* FEATURES */}
      <section className="section" style={{ background: 'var(--bg)' }}>
        <div className="container">
          <div className="section-title">
            <div className="label-pill">🔧 Platform Features</div>
            <h2>Everything You Need to<br /><span className="gradient-text">Fight Misinformation</span></h2>
            <p>Comprehensive suite of AI detection tools designed for journalists, researchers, platforms, and individuals.</p>
          </div>
          <div className="grid-4">
            {FEATURES.map((f, i) => (
              <Link key={f.title} to={f.to} style={{ textDecoration: 'none' }}>
                <div className="card" style={{ animationDelay: `${i * 0.08}s`, cursor: 'pointer' }}>
                  <div style={{ width: 52, height: 52, borderRadius: 14, background: `${f.color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.4rem', marginBottom: 16 }}>
                    {f.icon}
                  </div>
                  <h3 style={{ fontSize: '1rem', marginBottom: 10, color: 'var(--text)' }}>{f.title}</h3>
                  <p style={{ fontSize: '0.85rem', lineHeight: 1.7 }}>{f.desc}</p>
                  <div style={{ marginTop: 16, color: f.color, fontSize: '0.82rem', fontWeight: 600 }}>Try Now →</div>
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
            <p>From upload to verified report in under 2 seconds.</p>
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
          <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: '1.08rem', marginBottom: 36 }}>Join 450,000+ users protecting truth with TruthNova AI.</p>
          <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/signup" className="btn" style={{ background: 'white', color: '#0ea5e9', fontSize: '1rem', padding: '14px 36px' }}>🚀 Get Started Free</Link>
            <Link to="/detect/news" className="btn" style={{ background: 'rgba(255,255,255,0.15)', color: 'white', border: '2px solid rgba(255,255,255,0.3)', fontSize: '1rem', padding: '14px 36px' }}>Try Demo</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
