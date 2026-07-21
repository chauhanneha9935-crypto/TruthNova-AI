import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Signup() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '', agree: false });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const validate = () => {
    const e = {};
    if (!form.name.trim() || form.name.length < 2) e.name = 'Name must be at least 2 characters';
    if (!form.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) e.email = 'Valid email required';
    if (form.password.length < 8) e.password = 'Password must be at least 8 characters';
    if (form.password !== form.confirm) e.confirm = 'Passwords do not match';
    if (!form.agree) e.agree = 'You must agree to the terms';
    return e;
  };

  const getStrength = (p) => {
    if (!p) return { level: 0, label: '', color: '' };
    let score = 0;
    if (p.length >= 8) score++;
    if (/[A-Z]/.test(p)) score++;
    if (/[0-9]/.test(p)) score++;
    if (/[^A-Za-z0-9]/.test(p)) score++;
    const levels = [
      { level: score, label: ['', 'Weak', 'Fair', 'Good', 'Strong'][score], color: ['', '#ef4444', '#f59e0b', '#0ea5e9', '#10b981'][score] }
    ];
    return levels[0];
  };

  const strength = getStrength(form.password);

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setErrors({});
    setLoading(true);
    setTimeout(() => {
      login({ name: form.name, email: form.email });
      setLoading(false);
      navigate('/dashboard');
    }, 1200);
  };

  return (
    <div style={{ minHeight: '100vh', display: 'grid', gridTemplateColumns: '1fr 1fr' }}>
      {/* Left */}
      <div style={{ background: 'linear-gradient(135deg,#0f172a,#1e1b4b,#0c4a6e)', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '60px 56px', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: '10%', right: '10%', width: 200, height: 200, background: 'radial-gradient(circle,rgba(16,185,129,0.2),transparent 70%)', borderRadius: '50%', animation: 'float 6s ease-in-out infinite' }} />
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 48, color: 'white', fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: '1.3rem', zIndex: 1 }}>
          <span style={{ fontSize: '1.6rem' }}>🛡️</span> TruthNova AI
        </Link>
        <div style={{ zIndex: 1 }}>
          <h2 style={{ color: 'white', fontSize: '2.2rem', marginBottom: 16 }}>Join the<br />fight for<br /><span style={{ background: 'linear-gradient(135deg,#6ee7b7,#a5b4fc)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>truth.</span></h2>
          <p style={{ color: '#94a3b8', lineHeight: 1.7, marginBottom: 36 }}>Create a free account and start detecting misinformation, deepfakes, and AI-generated content today.</p>
          <div style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 14, padding: '20px 24px' }}>
            <div style={{ color: 'white', fontWeight: 700, marginBottom: 14, fontSize: '0.9rem' }}>Free plan includes:</div>
            {['25 scans per month', 'All detection types', 'Basic reports', 'Email support'].map(f => (
              <div key={f} style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#94a3b8', fontSize: '0.85rem', marginBottom: 10 }}>
                <span style={{ color: '#10b981' }}>✓</span> {f}
              </div>
            ))}
          </div>
        </div>
        <style>{`@keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-14px)}}`}</style>
      </div>

      {/* Right */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px', background: 'var(--bg)', overflowY: 'auto' }}>
        <div style={{ width: '100%', maxWidth: 440 }}>
          <div style={{ marginBottom: 28 }}>
            <h2 style={{ marginBottom: 8 }}>Create Account</h2>
            <p>Already have one? <Link to="/login" style={{ fontWeight: 600 }}>Sign in</Link></p>
          </div>

          <button className="btn btn-secondary" style={{ width: '100%', justifyContent: 'center', marginBottom: 20 }}>G Continue with Google</button>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24, color: '#94a3b8', fontSize: '0.82rem' }}>
            <div style={{ flex: 1, height: 1, background: 'var(--border)' }} /> or register with email <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Full Name</label>
              <input className="form-control" placeholder="Jane Smith" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
              {errors.name && <span style={{ color: '#ef4444', fontSize: '0.78rem' }}>{errors.name}</span>}
            </div>
            <div className="form-group">
              <label>Email Address</label>
              <input className="form-control" type="email" placeholder="jane@example.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
              {errors.email && <span style={{ color: '#ef4444', fontSize: '0.78rem' }}>{errors.email}</span>}
            </div>
            <div className="form-group">
              <label>Password</label>
              <div style={{ position: 'relative' }}>
                <input className="form-control" type={showPass ? 'text' : 'password'} placeholder="Min 8 characters" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} style={{ paddingRight: 48 }} />
                <button type="button" onClick={() => setShowPass(!showPass)} style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer' }}>{showPass ? '🙈' : '👁️'}</button>
              </div>
              {form.password && (
                <div style={{ marginTop: 8 }}>
                  <div style={{ display: 'flex', gap: 4, marginBottom: 4 }}>
                    {[1, 2, 3, 4].map(i => <div key={i} style={{ flex: 1, height: 4, borderRadius: 2, background: i <= strength.level ? strength.color : '#e2e8f0', transition: 'background 0.3s' }} />)}
                  </div>
                  <span style={{ fontSize: '0.74rem', color: strength.color, fontWeight: 600 }}>{strength.label}</span>
                </div>
              )}
              {errors.password && <span style={{ color: '#ef4444', fontSize: '0.78rem' }}>{errors.password}</span>}
            </div>
            <div className="form-group">
              <label>Confirm Password</label>
              <input className="form-control" type="password" placeholder="Repeat password" value={form.confirm} onChange={e => setForm({ ...form, confirm: e.target.value })} />
              {errors.confirm && <span style={{ color: '#ef4444', fontSize: '0.78rem' }}>{errors.confirm}</span>}
            </div>

            <label style={{ display: 'flex', alignItems: 'flex-start', gap: 10, marginBottom: 24, cursor: 'pointer', fontSize: '0.85rem', lineHeight: 1.5 }}>
              <input type="checkbox" checked={form.agree} onChange={e => setForm({ ...form, agree: e.target.checked })} style={{ width: 18, height: 18, accentColor: 'var(--primary)', marginTop: 2, flexShrink: 0 }} />
              I agree to the <a href="#" style={{ color: 'var(--primary)' }}>Terms of Service</a> and <a href="#" style={{ color: 'var(--primary)' }}>Privacy Policy</a>
            </label>
            {errors.agree && <div style={{ color: '#ef4444', fontSize: '0.78rem', marginBottom: 12 }}>{errors.agree}</div>}

            <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '14px', fontSize: '1rem' }} disabled={loading}>
              {loading ? '⏳ Creating account...' : '🚀 Create Free Account'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
