import React from 'react';
import { Link } from 'react-router-dom';

const TEAM = [
  { name: 'Dr. Priya Sharma', role: 'CEO & Co-Founder', bio: 'Former AI researcher at Stanford. 10+ years in NLP and misinformation detection.', initials: 'PS', color: '#0ea5e9' },
  { name: 'James Wu', role: 'CTO & Co-Founder', bio: 'Ex-Google engineer specializing in computer vision and deepfake detection systems.', initials: 'JW', color: '#6366f1' },
  { name: 'Dr. Amir Hassan', role: 'Head of AI Research', bio: 'PhD from MIT. Pioneered several breakthroughs in fake media detection algorithms.', initials: 'AH', color: '#10b981' },
  { name: 'Sofia Martinez', role: 'Head of Product', bio: 'Former product lead at Twitter Trust & Safety. Expert in content moderation at scale.', initials: 'SM', color: '#f59e0b' },
];

const TIMELINE = [
  { year: '2020', label: 'Founded', desc: 'TruthNova AI founded by researchers from Stanford and MIT.' },
  { year: '2021', label: 'Beta Launch', desc: 'Beta platform reaches 10,000 early adopters. First deepfake detection models deployed.' },
  { year: '2022', label: 'Series A', desc: '$18M Series A raised. Expanded to video and source credibility analysis.' },
  { year: '2023', label: 'Global Expansion', desc: 'Platform available in 12 languages. 100K+ monthly active users.' },
  { year: '2024', label: 'Enterprise', desc: 'Enterprise tier launched. Partnerships with major news organizations worldwide.' },
  { year: '2025', label: 'Today', desc: '450K+ users, 98.7% accuracy, processing 1M+ checks per day.' },
];

export default function About() {
  return (
    <div>
      <div className="page-hero">
        <div className="container">
          <div className="label-pill">ℹ️ Our Story</div>
          <h1 style={{ marginBottom: 16 }}>About <span className="gradient-text">TruthNova AI</span></h1>
          <p style={{ fontSize: '1.1rem', maxWidth: 580, margin: '0 auto' }}>
            Born from a mission to protect truth in the age of synthetic media and viral misinformation.
          </p>
        </div>
      </div>

      {/* Mission */}
      <section className="section">
        <div className="container">
          <div className="grid-2" style={{ alignItems: 'center', gap: 64 }}>
            <div>
              <div className="label-pill">🎯 Mission</div>
              <h2 style={{ marginBottom: 20 }}>Fighting Misinformation<br /><span className="gradient-text">at AI Scale</span></h2>
              <p style={{ fontSize: '1.05rem', lineHeight: 1.8, marginBottom: 20 }}>
                In a world where artificial intelligence can generate convincing fake news, synthesize realistic voices, and create undetectable deepfakes in seconds, the need for equally advanced detection technology has never been more critical.
              </p>
              <p style={{ lineHeight: 1.8, marginBottom: 28 }}>
                TruthNova AI was built by a team of researchers, engineers, and journalists who witnessed firsthand how misinformation erodes public trust. Our platform uses the same AI techniques used to create synthetic media — turned against itself for detection.
              </p>
              <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
                <Link to="/detect/news" className="btn btn-primary">Start Detecting</Link>
                <Link to="/contact" className="btn btn-secondary">Contact Us</Link>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              {[
                { icon: '🎯', title: 'Mission', desc: 'Make truth verification accessible to everyone, everywhere.' },
                { icon: '👁️', title: 'Vision', desc: 'A world where no lie spreads unchallenged and no deepfake goes undetected.' },
                { icon: '⚖️', title: 'Values', desc: 'Transparency, accuracy, accessibility, and continuous improvement.' },
                { icon: '🔬', title: 'Approach', desc: 'Rigorous science, real-world testing, and constant model updates.' },
              ].map(v => (
                <div key={v.title} className="glass-card" style={{ padding: 24 }}>
                  <div style={{ fontSize: '1.6rem', marginBottom: 12 }}>{v.icon}</div>
                  <h4 style={{ marginBottom: 8, fontSize: '0.95rem' }}>{v.title}</h4>
                  <p style={{ fontSize: '0.82rem', lineHeight: 1.6 }}>{v.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Problem */}
      <section className="section" style={{ background: 'linear-gradient(135deg,#fef2f2,#fff7ed)' }}>
        <div className="container-sm">
          <div className="section-title">
            <div className="label-pill" style={{ background: 'rgba(239,68,68,0.08)', color: '#dc2626', borderColor: 'rgba(239,68,68,0.2)' }}>⚠️ The Problem</div>
            <h2>Why This <span style={{ color: '#dc2626' }}>Matters</span></h2>
          </div>
          <div className="grid-3">
            {[
              { stat: '78%', label: 'of false stories spread 6x faster than true stories', icon: '📡' },
              { stat: '96M', label: 'deepfake videos detected online in 2024 alone', icon: '🎭' },
              { stat: '$78B', label: 'annual economic damage from misinformation globally', icon: '💸' },
            ].map(s => (
              <div key={s.stat} className="card" style={{ textAlign: 'center', borderColor: 'rgba(239,68,68,0.15)' }}>
                <div style={{ fontSize: '2rem', marginBottom: 12 }}>{s.icon}</div>
                <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: '2.2rem', color: '#dc2626', marginBottom: 8 }}>{s.stat}</div>
                <p style={{ fontSize: '0.88rem', lineHeight: 1.6 }}>{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Technology */}
      <section className="section">
        <div className="container">
          <div className="section-title">
            <div className="label-pill">🔧 Technology</div>
            <h2>The Science Behind<br /><span className="gradient-text">TruthNova</span></h2>
          </div>
          <div className="grid-3">
            {[
              { icon: '🧠', title: 'Transformer Models', desc: 'Fine-tuned BERT, RoBERTa, and GPT models trained on 50M+ labeled examples of real and fake content.' },
              { icon: '👁️', title: 'Computer Vision CNNs', desc: 'Convolutional neural networks analyze facial inconsistencies, compression artifacts, and pixel anomalies in images and videos.' },
              { icon: '📊', title: 'Ensemble Methods', desc: 'Multiple specialized models vote on outcomes, dramatically reducing false positives and improving edge case accuracy.' },
              { icon: '🌐', title: 'Knowledge Graphs', desc: 'Cross-reference claims against structured knowledge bases including Wikipedia, Wikidata, and verified fact-check databases.' },
              { icon: '⚡', title: 'Real-Time Processing', desc: 'GPU-accelerated inference delivers results in under 2 seconds even for complex multimodal content.' },
              { icon: '🔄', title: 'Continuous Learning', desc: 'Models are retrained weekly on newly discovered fake content to stay ahead of evolving generation techniques.' },
            ].map(t => (
              <div key={t.title} className="card">
                <div style={{ fontSize: '1.8rem', marginBottom: 14 }}>{t.icon}</div>
                <h3 style={{ fontSize: '1rem', marginBottom: 10 }}>{t.title}</h3>
                <p style={{ fontSize: '0.85rem', lineHeight: 1.7 }}>{t.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Timeline */}
      <section className="section" style={{ background: 'linear-gradient(135deg,#f0f7ff,#ede9fe30)' }}>
        <div className="container-sm">
          <div className="section-title">
            <div className="label-pill">📅 Timeline</div>
            <h2>Our <span className="gradient-text">Journey</span></h2>
          </div>
          <div style={{ position: 'relative' }}>
            <div style={{ position: 'absolute', left: '50%', top: 0, bottom: 0, width: 2, background: 'linear-gradient(180deg,#0ea5e9,#6366f1)', transform: 'translateX(-50%)' }} />
            {TIMELINE.map((item, i) => (
              <div key={item.year} style={{ display: 'flex', justifyContent: i % 2 === 0 ? 'flex-end' : 'flex-start', marginBottom: 32, position: 'relative' }}>
                <div style={{ position: 'absolute', left: '50%', top: 16, transform: 'translateX(-50%)', width: 14, height: 14, borderRadius: '50%', background: 'linear-gradient(135deg,#0ea5e9,#6366f1)', border: '3px solid white', boxShadow: '0 0 0 3px rgba(14,165,233,0.2)', zIndex: 1 }} />
                <div className="card" style={{ width: 'calc(50% - 36px)', padding: '16px 20px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                    <span style={{ fontFamily: "'JetBrains Mono',monospace", fontWeight: 700, fontSize: '0.88rem', color: '#0ea5e9' }}>{item.year}</span>
                    <span className="badge badge-primary">{item.label}</span>
                  </div>
                  <p style={{ fontSize: '0.86rem', lineHeight: 1.6 }}>{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="section">
        <div className="container">
          <div className="section-title">
            <div className="label-pill">👥 Team</div>
            <h2>Meet the <span className="gradient-text">Founders</span></h2>
          </div>
          <div className="grid-4">
            {TEAM.map(m => (
              <div key={m.name} className="card" style={{ textAlign: 'center' }}>
                <div style={{ width: 72, height: 72, borderRadius: '50%', background: `linear-gradient(135deg,${m.color},${m.color}99)`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 800, fontSize: '1.3rem', margin: '0 auto 16px', boxShadow: `0 8px 20px ${m.color}30` }}>
                  {m.initials}
                </div>
                <h3 style={{ fontSize: '1rem', marginBottom: 4 }}>{m.name}</h3>
                <div style={{ color: m.color, fontSize: '0.8rem', fontWeight: 600, marginBottom: 12 }}>{m.role}</div>
                <p style={{ fontSize: '0.82rem', lineHeight: 1.6 }}>{m.bio}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
