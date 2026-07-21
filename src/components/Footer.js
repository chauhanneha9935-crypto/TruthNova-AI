import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
              <span style={{ fontSize: '1.6rem' }}>🛡️</span>
              <span style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: '1.2rem', color: 'white' }}>TruthNova AI</span>
            </div>
            <p style={{ fontSize: '0.88rem', lineHeight: 1.7, marginBottom: 20 }}>Advanced AI-powered platform for detecting fake news, deepfakes, and misinformation. Protecting truth in the digital age.</p>
            <div className="social-links">
              {['𝕏', 'in', 'f', '📧'].map((s, i) => (
                <a key={i} href="#" className="social-link">{s}</a>
              ))}
            </div>
          </div>

          <div>
            <h4>Detection Tools</h4>
            {[['Fake News', '/detect/news'], ['Image Deepfake', '/detect/image'], ['Video Deepfake', '/detect/video'], ['AI Text', '/detect/ai-text'], ['Source Check', '/detect/source']].map(([l, to]) => (
              <Link key={to} to={to} className="footer-link">{l}</Link>
            ))}
          </div>

          <div>
            <h4>Platform</h4>
            {[['Home', '/'], ['About', '/about'], ['Dashboard', '/dashboard'], ['Reports', '/report'], ['Contact', '/contact']].map(([l, to]) => (
              <Link key={to} to={to} className="footer-link">{l}</Link>
            ))}
          </div>

          <div>
            <h4>Contact</h4>
            <p style={{ fontSize: '0.85rem', marginBottom: 10 }}>📧 hello@truthnova.ai</p>
            <p style={{ fontSize: '0.85rem', marginBottom: 10 }}>📞 +1 (888) TRUTH-AI</p>
            <p style={{ fontSize: '0.85rem', marginBottom: 10 }}>📍 San Francisco, CA</p>
            <div style={{ marginTop: 18 }}>
              <span style={{ display: 'inline-block', background: 'rgba(14,165,233,0.15)', color: '#7dd3fc', border: '1px solid rgba(14,165,233,0.2)', borderRadius: 50, padding: '4px 12px', fontSize: '0.78rem', fontWeight: 600 }}>🟢 All Systems Operational</span>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <p style={{ fontSize: '0.82rem' }}>© 2025 TruthNova AI. All rights reserved. Made with ❤️ for truth.</p>
          <div style={{ display: 'flex', gap: 24 }}>
            {['Privacy Policy', 'Terms of Service', 'Cookie Policy'].map(l => (
              <a key={l} href="#" className="footer-link" style={{ fontSize: '0.82rem' }}>{l}</a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
