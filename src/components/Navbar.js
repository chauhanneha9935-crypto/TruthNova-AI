import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const DETECT_ITEMS = [
  { label: '🔍 Fake News Detection', to: '/detect/news' },
  { label: '🖼️ Image Deepfake', to: '/detect/image' },
  { label: '🎥 Video Deepfake', to: '/detect/video' },
  { label: '🤖 AI Text Detection', to: '/detect/ai-text' },
  { label: '🌐 Source Credibility', to: '/detect/source' },
];

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [detectOpen, setDetectOpen] = useState(false);

  const handleLogout = () => { logout(); navigate('/'); };
  const isActive = (path) => location.pathname === path;

  return (
    <>
      <nav className="navbar">
        <div className="container">
          <div className="nav-inner">
            <Link to="/" className="nav-logo">
              <span style={{ fontSize: '1.5rem' }}>🛡️</span>
              Truth<span>Nova</span> AI
            </Link>

            <div className="nav-links">
              <Link to="/" className={`nav-link ${isActive('/') ? 'active' : ''}`}>Home</Link>
              <Link to="/about" className={`nav-link ${isActive('/about') ? 'active' : ''}`}>About</Link>

              <div className="nav-dropdown">
                <button className="nav-link" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  Detect ▾
                </button>
                <div className="nav-dropdown-menu">
                  {DETECT_ITEMS.map(item => (
                    <Link key={item.to} to={item.to} className="dropdown-item">{item.label}</Link>
                  ))}
                </div>
              </div>

              <Link to="/dashboard" className={`nav-link ${isActive('/dashboard') ? 'active' : ''}`}>Dashboard</Link>
              <Link to="/report" className={`nav-link ${isActive('/report') ? 'active' : ''}`}>Reports</Link>
              <Link to="/contact" className={`nav-link ${isActive('/contact') ? 'active' : ''}`}>Contact</Link>

              {user ? (
                <div className="nav-dropdown">
                  <button className="nav-link" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'linear-gradient(135deg,#0ea5e9,#6366f1)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', fontWeight: 700 }}>
                      {user.name?.[0]?.toUpperCase() || 'U'}
                    </div>
                    {user.name} ▾
                  </button>
                  <div className="nav-dropdown-menu">
                    <Link to="/dashboard" className="dropdown-item">📊 Dashboard</Link>
                    <div className="dropdown-item" onClick={handleLogout} style={{ cursor: 'pointer', color: '#ef4444' }}>🚪 Logout</div>
                  </div>
                </div>
              ) : (
                <div style={{ display: 'flex', gap: 8, marginLeft: 8 }}>
                  <Link to="/login" className="btn btn-ghost btn-sm">Login</Link>
                  <Link to="/signup" className="btn btn-primary btn-sm">Sign Up</Link>
                </div>
              )}
            </div>

            <button className="hamburger" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Menu">
              <span style={{ transform: mobileOpen ? 'rotate(45deg) translateY(7px)' : 'none' }} />
              <span style={{ opacity: mobileOpen ? 0 : 1 }} />
              <span style={{ transform: mobileOpen ? 'rotate(-45deg) translateY(-7px)' : 'none' }} />
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div style={{
          position: 'fixed', top: 72, left: 0, right: 0, bottom: 0,
          background: 'rgba(255,255,255,0.97)', backdropFilter: 'blur(20px)',
          zIndex: 998, padding: '24px', overflowY: 'auto'
        }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            {[['/', 'Home'], ['/about', 'About'], ['/dashboard', 'Dashboard'], ['/report', 'Reports'], ['/contact', 'Contact']].map(([to, label]) => (
              <Link key={to} to={to} className="nav-link" onClick={() => setMobileOpen(false)} style={{ fontSize: '1.1rem', padding: '14px 16px' }}>{label}</Link>
            ))}
            <div style={{ margin: '8px 0', borderTop: '1px solid #dbeafe', paddingTop: 16 }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#64748b', marginBottom: 10, paddingLeft: 16 }}>Detect</div>
              {DETECT_ITEMS.map(item => (
                <Link key={item.to} to={item.to} className="dropdown-item" onClick={() => setMobileOpen(false)} style={{ fontSize: '1rem', padding: '12px 16px' }}>{item.label}</Link>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 10, marginTop: 16, padding: '0 16px' }}>
              <Link to="/login" className="btn btn-secondary" style={{ flex: 1, justifyContent: 'center' }} onClick={() => setMobileOpen(false)}>Login</Link>
              <Link to="/signup" className="btn btn-primary" style={{ flex: 1, justifyContent: 'center' }} onClick={() => setMobileOpen(false)}>Sign Up</Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
