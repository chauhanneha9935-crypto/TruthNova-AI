import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({ email: '', password: '', remember: false });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const validate = () => {
    const e = {};
    if (!form.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) e.email = 'Valid email required';
    if (form.password.length < 6) e.password = 'Password must be at least 6 characters';
    return e;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setErrors({});
    setLoading(true);
    setTimeout(() => {
      login({ name: form.email.split('@')[0].replace(/[^a-z]/gi, ' ').trim() || 'User', email: form.email });
      setLoading(false);
      navigate('/dashboard');
    }, 1200);
  };

  const handleDemo = () => {
    setLoading(true);
    setTimeout(() => {
      login({ name: 'Demo User', email: 'demo@truthnova.ai' });
      navigate('/dashboard');
    }, 800);
  };

  return (
    <div style={{ minHeight: '100vh', display: 'grid', gridTemplateColumns: '1fr 1fr' }}>
      {/* Left panel */}
      <div style={{ background: 'linear-gradient(135deg,#0f172a,#1e1b4b,#0c4a6e)', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '60px 56px', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: '10%', right: '10%', width: 200, height: 200, background: 'radial-gradient(circle,rgba(14,165,233,0.2),transparent 70%)', borderRadius: '50%', animation: 'float 6s ease-in-out infinite' }} />
        <div style={{ position: 'absolute', bottom: '15%', left: '5%', width: 150, height: 150, background: 'radial-gradient(circle,rgba(99,102,241,0.2),transparent 70%)', borderRadius: '50%', animation: 'float 8s ease-in-out infinite reverse' }} />
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 56, color: 'white', fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: '1.3rem', zIndex: 1 }}>
          <span style={{ fontSize: '1.6rem' }}>🛡️</span> TruthNova AI
        </Link>
        <div style={{ zIndex: 1 }}>
          <h2 style={{ color: 'white', fontSize: '2.2rem', marginBottom: 16 }}>Welcome<br />back to<br /><span style={{ background: 'linear-gradient(135deg,#7dd3fc,#a5b4fc)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Truth.</span></h2>
          <p style={{ color: '#94a3b8', fontSize: '1rem', lineHeight: 1.7, marginBottom: 40 }}>The fight against misinformation continues. Your analysis tools are waiting.</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {['98.7% detection accuracy', 'Real-time AI analysis', 'Comprehensive reports'].map(f => (
              <div key={f} style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#cbd5e1', fontSize: '0.9rem' }}>
                <span style={{ width: 22, height: 22, borderRadius: '50%', background: 'rgba(14,165,233,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.7rem' }}>✓</span>
                {f}
              </div>
            ))}
          </div>
        </div>
        <style>{`@keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-14px)}}`}</style>
      </div>

      {/* Right panel */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px', background: 'var(--bg)' }}>
        <div style={{ width: '100%', maxWidth: 440 }}>
          <div style={{ marginBottom: 36 }}>
            <h2 style={{ marginBottom: 8 }}>Sign In</h2>
            <p>Don't have an account? <Link to="/signup" style={{ fontWeight: 600 }}>Sign up free</Link></p>
          </div>

          {/* Social login */}
          <div style={{ display: 'flex', gap: 12, marginBottom: 28 }}>
            <button onClick={handleDemo} className="btn btn-secondary" style={{ flex: 1, justifyContent: 'center' }}>🎭 Demo Account</button>
            <button className="btn btn-secondary" style={{ flex: 1, justifyContent: 'center' }}>G Google</button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 28, color: '#94a3b8', fontSize: '0.82rem' }}>
            <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
            or sign in with email
            <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Email Address</label>
              <input className="form-control" type="email" placeholder="you@example.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
              {errors.email && <span style={{ color: '#ef4444', fontSize: '0.78rem' }}>{errors.email}</span>}
            </div>
            <div className="form-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <label style={{ marginBottom: 0 }}>Password</label>
                <button type="button" style={{ fontSize: '0.78rem', color: 'var(--primary)', background: 'none', border: 'none', cursor: 'pointer' }} onClick={() => alert('Password reset email sent!')}>Forgot password?</button>
              </div>
              <div style={{ position: 'relative' }}>
                <input className="form-control" type={showPass ? 'text' : 'password'} placeholder="••••••••" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} style={{ paddingRight: 48 }} />
                <button type="button" onClick={() => setShowPass(!showPass)} style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', fontSize: '1rem' }}>{showPass ? '🙈' : '👁️'}</button>
              </div>
              {errors.password && <span style={{ color: '#ef4444', fontSize: '0.78rem' }}>{errors.password}</span>}
            </div>

            <label style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 24, cursor: 'pointer', fontSize: '0.88rem' }}>
              <input type="checkbox" checked={form.remember} onChange={e => setForm({ ...form, remember: e.target.checked })} style={{ width: 18, height: 18, accentColor: 'var(--primary)' }} />
              Remember me for 30 days
            </label>

            <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '14px', fontSize: '1rem' }} disabled={loading}>
              {loading ? '⏳ Signing in...' : '🔐 Sign In'}
            </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: 24, fontSize: '0.78rem', color: '#94a3b8' }}>
            By signing in you agree to our <a href="#" style={{ color: 'var(--primary)' }}>Terms</a> and <a href="#" style={{ color: 'var(--primary)' }}>Privacy Policy</a>.
          </p>
        </div>
      </div>
    </div>
  );
}
