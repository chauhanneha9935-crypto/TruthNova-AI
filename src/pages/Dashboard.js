import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid } from 'recharts';

const MOCK_HISTORY = [
  { id: 1, type: 'Fake News', content: 'Unnamed source claims...', date: '2025-01-14', result: 'FAKE', score: 87, icon: '📰' },
  { id: 2, type: 'Image', content: 'profile_photo.jpg', date: '2025-01-13', result: 'AUTHENTIC', score: 12, icon: '🖼️' },
  { id: 3, type: 'AI Text', content: 'Essay on climate...', date: '2025-01-12', result: 'AI GENERATED', score: 91, icon: '🤖' },
  { id: 4, type: 'Source', content: 'foxnews.com', date: '2025-01-11', result: 'LOW TRUST', score: 61, icon: '🌐' },
  { id: 5, type: 'Video', content: 'interview_clip.mp4', date: '2025-01-10', result: 'SUSPICIOUS', score: 64, icon: '🎥' },
  { id: 6, type: 'Fake News', content: 'Scientists claim coffee cures...', date: '2025-01-09', result: 'FAKE', score: 93, icon: '📰' },
  { id: 7, type: 'Image', content: 'news_photo.png', date: '2025-01-08', result: 'DEEPFAKE', score: 78, icon: '🖼️' },
  { id: 8, type: 'AI Text', content: 'Marketing copy...', date: '2025-01-07', result: 'AI GENERATED', score: 84, icon: '🤖' },
];

const PIE_DATA = [
  { name: 'Fake News', value: 4, color: '#ef4444' },
  { name: 'Deepfakes', value: 3, color: '#6366f1' },
  { name: 'AI Text', value: 5, color: '#f59e0b' },
  { name: 'Authentic', value: 8, color: '#10b981' },
];

const AREA_DATA = [
  { day: 'Mon', scans: 3 }, { day: 'Tue', scans: 7 }, { day: 'Wed', scans: 5 },
  { day: 'Thu', scans: 12 }, { day: 'Fri', scans: 8 }, { day: 'Sat', scans: 4 }, { day: 'Sun', scans: 9 },
];

const SIDEBAR_ITEMS = [
  { icon: '📊', label: 'Overview', id: 'overview' },
  { icon: '📋', label: 'History', id: 'history' },
  { icon: '📈', label: 'Statistics', id: 'stats' },
  { icon: '📁', label: 'Saved Reports', id: 'saved' },
  { icon: '⚙️', label: 'Settings', id: 'settings' },
];

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');

  const handleLogout = () => { logout(); navigate('/'); };

  const getResultColor = (r) => r === 'FAKE' || r === 'DEEPFAKE' || r === 'AI GENERATED' ? '#ef4444' : r === 'SUSPICIOUS' || r === 'LOW TRUST' ? '#f59e0b' : '#10b981';

  return (
    <div className="dashboard-layout">
      {/* Sidebar */}
      <aside className="sidebar">
        <div style={{ marginBottom: 28 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
            <div style={{ width: 44, height: 44, borderRadius: '50%', background: 'linear-gradient(135deg,#0ea5e9,#6366f1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 700, fontSize: '1.1rem' }}>
              {user?.name?.[0]?.toUpperCase() || 'U'}
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>{user?.name || 'Guest User'}</div>
              <div style={{ fontSize: '0.74rem', color: '#64748b' }}>{user?.email || 'Sign in to save'}</div>
            </div>
          </div>
          <div style={{ background: 'linear-gradient(135deg,rgba(14,165,233,0.1),rgba(99,102,241,0.1))', border: '1px solid rgba(14,165,233,0.2)', borderRadius: 8, padding: '6px 12px', fontSize: '0.75rem', fontWeight: 600, color: '#0ea5e9', marginTop: 8 }}>
            ✅ Pro Plan · 47 scans this month
          </div>
        </div>

        <nav style={{ display: 'flex', flexDirection: 'column', gap: 4, marginBottom: 28 }}>
          {SIDEBAR_ITEMS.map(item => (
            <button key={item.id} onClick={() => setActiveTab(item.id)} className={`sidebar-link ${activeTab === item.id ? 'active' : ''}`}>
              <span>{item.icon}</span> {item.label}
            </button>
          ))}
        </nav>

        <div style={{ borderTop: '1.5px solid var(--border)', paddingTop: 20 }}>
          <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#94a3b8', marginBottom: 10, paddingLeft: 4 }}>Quick Detect</div>
          {[['📰', 'News', '/detect/news'], ['🖼️', 'Image', '/detect/image'], ['🎥', 'Video', '/detect/video'], ['🤖', 'AI Text', '/detect/ai-text']].map(([ic, l, to]) => (
            <Link key={to} to={to} className="sidebar-link" style={{ fontSize: '0.84rem' }}><span>{ic}</span>{l}</Link>
          ))}
        </div>

        <div style={{ marginTop: 'auto', paddingTop: 24 }}>
          <button onClick={handleLogout} className="sidebar-link" style={{ color: '#ef4444', width: '100%' }}>
            <span>🚪</span> Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div style={{ padding: '32px 40px', overflow: 'auto' }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
          <div>
            <h2 style={{ marginBottom: 4 }}>Welcome back, {user?.name?.split(' ')[0] || 'there'} 👋</h2>
            <p style={{ fontSize: '0.9rem' }}>Here's your detection activity overview.</p>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <Link to="/detect/news" className="btn btn-primary btn-sm">+ New Scan</Link>
            <Link to="/report" className="btn btn-secondary btn-sm">📋 Reports</Link>
          </div>
        </div>

        {activeTab === 'overview' && (
          <div>
            {/* Stats row */}
            <div className="grid-4" style={{ marginBottom: 28 }}>
              {[
                { icon: '🔍', label: 'Total Scans', value: '48', sub: '+12 this week', color: '#0ea5e9' },
                { icon: '🚨', label: 'Fakes Found', value: '21', sub: '43.7% detection rate', color: '#ef4444' },
                { icon: '✅', label: 'Authentic', value: '27', sub: '56.3% clean', color: '#10b981' },
                { icon: '📊', label: 'Avg. Confidence', value: '87%', sub: 'Across all scans', color: '#6366f1' },
              ].map(s => (
                <div key={s.label} className="card" style={{ padding: 20 }}>
                  <div style={{ fontSize: '1.6rem', marginBottom: 10 }}>{s.icon}</div>
                  <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: '1.8rem', color: s.color, marginBottom: 2 }}>{s.value}</div>
                  <div style={{ fontWeight: 600, fontSize: '0.82rem', marginBottom: 4 }}>{s.label}</div>
                  <div style={{ fontSize: '0.74rem', color: '#94a3b8' }}>{s.sub}</div>
                </div>
              ))}
            </div>

            {/* Charts row */}
            <div className="grid-2" style={{ marginBottom: 28, gap: 24 }}>
              <div className="card" style={{ padding: 24 }}>
                <h4 style={{ marginBottom: 16 }}>Weekly Scan Activity</h4>
                <ResponsiveContainer width="100%" height={180}>
                  <AreaChart data={AREA_DATA} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="scanGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#0ea5e9" stopOpacity={0.2} />
                        <stop offset="100%" stopColor="#0ea5e9" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#dbeafe" />
                    <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Area type="monotone" dataKey="scans" stroke="#0ea5e9" fill="url(#scanGrad)" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              <div className="card" style={{ padding: 24 }}>
                <h4 style={{ marginBottom: 16 }}>Detection Breakdown</h4>
                <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
                  <ResponsiveContainer width={140} height={140}>
                    <PieChart>
                      <Pie data={PIE_DATA} cx="50%" cy="50%" innerRadius={40} outerRadius={65} dataKey="value" strokeWidth={0}>
                        {PIE_DATA.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                  <div style={{ flex: 1 }}>
                    {PIE_DATA.map(d => (
                      <div key={d.name} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10, fontSize: '0.82rem' }}>
                        <div style={{ width: 10, height: 10, borderRadius: 2, background: d.color, flexShrink: 0 }} />
                        <span style={{ flex: 1 }}>{d.name}</span>
                        <span style={{ fontWeight: 700, color: d.color }}>{d.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Recent Activity */}
            <div className="card" style={{ padding: 24 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                <h4>Recent Detections</h4>
                <button onClick={() => setActiveTab('history')} className="btn btn-ghost btn-sm">View All →</button>
              </div>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Type</th><th>Content</th><th>Date</th><th>Result</th><th>Score</th><th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {MOCK_HISTORY.slice(0, 5).map(item => (
                      <tr key={item.id}>
                        <td><span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>{item.icon} {item.type}</span></td>
                        <td style={{ maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.content}</td>
                        <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem', color: '#64748b' }}>{item.date}</td>
                        <td><span className="badge" style={{ background: `${getResultColor(item.result)}15`, color: getResultColor(item.result), border: `1.5px solid ${getResultColor(item.result)}30`, fontSize: '0.72rem' }}>{item.result}</span></td>
                        <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: getResultColor(item.result) }}>{item.score}%</td>
                        <td><Link to="/report" className="btn btn-ghost btn-sm" style={{ fontSize: '0.78rem' }}>View</Link></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'history' && (
          <div>
            <h3 style={{ marginBottom: 20 }}>📋 Detection History</h3>
            <div className="card" style={{ padding: 0 }}>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr><th>Type</th><th>Content</th><th>Date</th><th>Result</th><th>Confidence</th><th>Actions</th></tr>
                  </thead>
                  <tbody>
                    {MOCK_HISTORY.map(item => (
                      <tr key={item.id}>
                        <td><span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>{item.icon} {item.type}</span></td>
                        <td style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.content}</td>
                        <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem', color: '#64748b' }}>{item.date}</td>
                        <td><span className="badge" style={{ background: `${getResultColor(item.result)}15`, color: getResultColor(item.result), border: `1.5px solid ${getResultColor(item.result)}30`, fontSize: '0.72rem' }}>{item.result}</span></td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <div style={{ flex: 1, maxWidth: 80 }} className="progress-bar"><div className="progress-fill primary" style={{ width: `${item.score}%` }} /></div>
                            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', fontWeight: 700 }}>{item.score}%</span>
                          </div>
                        </td>
                        <td style={{ display: 'flex', gap: 6 }}>
                          <Link to="/report" className="btn btn-ghost btn-sm" style={{ fontSize: '0.75rem' }}>📋 Report</Link>
                          <button className="btn btn-ghost btn-sm" style={{ fontSize: '0.75rem' }}>🗑️</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'stats' && (
          <div>
            <h3 style={{ marginBottom: 20 }}>📈 Usage Statistics</h3>
            <div className="grid-3" style={{ gap: 20, marginBottom: 28 }}>
              {[
                { label: 'Accuracy Rate', value: '94.2%', sub: 'Across all detections' },
                { label: 'Avg. Processing', value: '1.8s', sub: 'Per detection job' },
                { label: 'Reports Saved', value: '12', sub: 'This month' },
              ].map(s => (
                <div key={s.label} className="card" style={{ textAlign: 'center', padding: 28 }}>
                  <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: '2.4rem', background: 'linear-gradient(135deg,#0ea5e9,#6366f1)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{s.value}</div>
                  <div style={{ fontWeight: 700, marginBottom: 4, marginTop: 4 }}>{s.label}</div>
                  <div style={{ fontSize: '0.78rem', color: '#94a3b8' }}>{s.sub}</div>
                </div>
              ))}
            </div>
            <div className="card" style={{ padding: 24 }}>
              <h4 style={{ marginBottom: 16 }}>Scan Activity (Last 7 Days)</h4>
              <ResponsiveContainer width="100%" height={220}>
                <AreaChart data={AREA_DATA} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="sg2" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#6366f1" stopOpacity={0.2} />
                      <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#dbeafe" />
                  <XAxis dataKey="day" />
                  <YAxis />
                  <Tooltip />
                  <Area type="monotone" dataKey="scans" stroke="#6366f1" fill="url(#sg2)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {activeTab === 'saved' && (
          <div>
            <h3 style={{ marginBottom: 20 }}>📁 Saved Reports</h3>
            <div className="grid-3" style={{ gap: 20 }}>
              {MOCK_HISTORY.filter(h => h.result === 'FAKE' || h.result === 'DEEPFAKE' || h.result === 'AI GENERATED').map(item => (
                <div key={item.id} className="card" style={{ padding: 20 }}>
                  <div style={{ fontSize: '1.8rem', marginBottom: 12 }}>{item.icon}</div>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: 4 }}>{item.type} Detection</div>
                  <div style={{ fontSize: '0.78rem', color: '#64748b', marginBottom: 12, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.content}</div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                    <span className="badge" style={{ background: `${getResultColor(item.result)}15`, color: getResultColor(item.result), border: `1.5px solid ${getResultColor(item.result)}30`, fontSize: '0.7rem' }}>{item.result}</span>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', fontWeight: 700, color: getResultColor(item.result) }}>{item.score}%</span>
                  </div>
                  <Link to="/report" className="btn btn-secondary btn-sm" style={{ width: '100%', justifyContent: 'center' }}>📋 View Report</Link>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <div>
            <h3 style={{ marginBottom: 20 }}>⚙️ Account Settings</h3>
            <div className="grid-2" style={{ gap: 24 }}>
              <div className="card" style={{ padding: 28 }}>
                <h4 style={{ marginBottom: 20 }}>Profile Information</h4>
                <div className="form-group"><label>Full Name</label><input className="form-control" defaultValue={user?.name || ''} /></div>
                <div className="form-group"><label>Email</label><input className="form-control" type="email" defaultValue={user?.email || ''} /></div>
                <div className="form-group"><label>Language</label>
                  <select className="form-control">
                    {['English', 'Hindi', 'Spanish', 'French', 'Arabic', 'Chinese'].map(l => <option key={l}>{l}</option>)}
                  </select>
                </div>
                <button className="btn btn-primary">Save Changes</button>
              </div>
              <div className="card" style={{ padding: 28 }}>
                <h4 style={{ marginBottom: 20 }}>Notification Preferences</h4>
                {['Email alerts for high-risk detections', 'Weekly summary report', 'New feature announcements', 'Detection API usage alerts'].map(opt => (
                  <label key={opt} style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16, cursor: 'pointer', fontSize: '0.88rem' }}>
                    <input type="checkbox" defaultChecked style={{ width: 18, height: 18, accentColor: 'var(--primary)' }} />
                    {opt}
                  </label>
                ))}
                <button className="btn btn-primary" style={{ marginTop: 8 }}>Save Preferences</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
