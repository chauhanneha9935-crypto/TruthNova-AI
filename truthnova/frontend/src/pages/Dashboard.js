import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid } from 'recharts';
import { getDashboardStats, getHistory, deleteHistoryItem } from '../utils/api';
import { getLocalScans, removeLocalScan } from '../utils/history';

const TYPE_META = {
  fake_news: { label: 'Fake News', icon: '📰' },
  image: { label: 'Image', icon: '🖼️' },
  video: { label: 'Video', icon: '🎥' },
  audio: { label: 'Audio', icon: '🎙️' },
  ai_text: { label: 'AI Text', icon: '🤖' },
  source: { label: 'Source', icon: '🌐' },
};

const DEFAULT_AREA = [
  { day: 'Mon', scans: 0 }, { day: 'Tue', scans: 0 }, { day: 'Wed', scans: 0 },
  { day: 'Thu', scans: 0 }, { day: 'Fri', scans: 0 }, { day: 'Sat', scans: 0 }, { day: 'Sun', scans: 0 },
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
  const [statsData, setStatsData] = useState(null);
  const [historyItems, setHistoryItems] = useState([]);

  const loadData = useCallback(async () => {
    const localScans = getLocalScans();
    try {
      const [stats, hist] = await Promise.all([
        getDashboardStats(),
        getHistory(50),
      ]);
      setStatsData(stats);
      const serverItems = hist?.items || [];
      const merged = [...serverItems];
      localScans.forEach(ls => {
        if (!merged.some(m => m.id === ls.id)) merged.push(ls);
      });
      merged.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
      setHistoryItems(merged);
    } catch {
      setHistoryItems(localScans);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleLogout = () => { logout(); navigate('/'); };

  const handleDelete = async (id) => {
    removeLocalScan(id);
    setHistoryItems(prev => prev.filter(item => item.id !== id));
    try {
      await deleteHistoryItem(id);
      loadData();
    } catch {
      // Ignore if only stored locally
    }
  };

  const handleOpenReport = (item) => {
    navigate(`/report/${item.id}`, { state: { scan: item } });
  };

  const getResultColor = (pred) => pred === 'FAKE' ? '#ef4444' : pred === 'UNCERTAIN' ? '#f59e0b' : '#10b981';

  const totalScans = statsData?.total_scans ?? historyItems.length;
  const fakesDetected = statsData?.fakes_detected ?? historyItems.filter(i => i.prediction === 'FAKE').length;
  const authenticCount = statsData?.authentic ?? historyItems.filter(i => i.prediction === 'REAL').length;
  const avgConfidence = statsData?.avg_confidence ?? (
    historyItems.length ? Math.round(historyItems.reduce((a, b) => a + (b.confidence || 0), 0) / historyItems.length) : 0
  );

  const pieData = (statsData?.breakdown || [
    { name: 'Fake News', count: historyItems.filter(i => i.media_type === 'fake_news' && i.prediction === 'FAKE').length, color: '#ef4444' },
    { name: 'Deepfakes', count: historyItems.filter(i => ['image', 'video', 'audio'].includes(i.media_type) && i.prediction === 'FAKE').length, color: '#6366f1' },
    { name: 'AI Text', count: historyItems.filter(i => i.media_type === 'ai_text' && i.prediction === 'FAKE').length, color: '#f59e0b' },
    { name: 'Authentic', count: authenticCount, color: '#10b981' },
  ]).map(b => ({ name: b.name, value: b.count, color: b.color }));

  const hasPieValues = pieData.some(d => d.value > 0);

  return (
    <div className="dashboard-layout">
      <aside className="sidebar">
        <div style={{ marginBottom: 28 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
            <div style={{ width: 44, height: 44, borderRadius: '50%', background: 'linear-gradient(135deg,#0ea5e9,#6366f1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 700, fontSize: '1.1rem' }}>
              {user?.name?.[0]?.toUpperCase() || 'T'}
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>{user?.name || 'Forensic Analyst'}</div>
              <div style={{ fontSize: '0.74rem', color: '#64748b' }}>{user?.email || 'Local Session'}</div>
            </div>
          </div>
          <div style={{ background: 'linear-gradient(135deg,rgba(14,165,233,0.1),rgba(99,102,241,0.1))', border: '1px solid rgba(14,165,233,0.2)', borderRadius: 8, padding: '6px 12px', fontSize: '0.75rem', fontWeight: 600, color: '#0ea5e9', marginTop: 8 }}>
            ✅ Pro Engine · {totalScans} total scan(s)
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
          {[['⚡', 'Auto Scan', '/detect/auto'], ['📰', 'News', '/detect/news'], ['🖼️', 'Image', '/detect/image'], ['🎥', 'Video', '/detect/video'], ['🎙️', 'Audio', '/detect/audio'], ['🤖', 'AI Text', '/detect/ai-text']].map(([ic, l, to]) => (
            <Link key={to} to={to} className="sidebar-link" style={{ fontSize: '0.84rem' }}><span>{ic}</span>{l}</Link>
          ))}
        </div>

        {user && (
          <div style={{ marginTop: 'auto', paddingTop: 24 }}>
            <button onClick={handleLogout} className="sidebar-link" style={{ color: '#ef4444', width: '100%' }}>
              <span>🚪</span> Logout
            </button>
          </div>
        )}
      </aside>

      <div style={{ padding: '32px 40px', overflow: 'auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32, flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h2 style={{ marginBottom: 4 }}>Welcome back, {user?.name?.split(' ')[0] || 'Analyst'} 👋</h2>
            <p style={{ fontSize: '0.9rem' }}>Real-time detection activity & forensic scan history.</p>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <Link to="/detect/auto" className="btn btn-primary btn-sm">+ New Scan</Link>
            <Link to="/live-feed" className="btn btn-secondary btn-sm">📡 Live Feed</Link>
          </div>
        </div>

        {activeTab === 'overview' && (
          <div>
            <div className="grid-4" style={{ marginBottom: 28 }}>
              {[
                { icon: '🔍', label: 'Total Scans', value: `${totalScans}`, sub: `${statsData?.scans_this_month ?? totalScans} this month`, color: '#0ea5e9' },
                { icon: '🚨', label: 'Fakes Found', value: `${fakesDetected}`, sub: totalScans ? `${Math.round((fakesDetected / totalScans) * 100)}% detection rate` : 'No scans yet', color: '#ef4444' },
                { icon: '✅', label: 'Authentic', value: `${authenticCount}`, sub: totalScans ? `${Math.round((authenticCount / totalScans) * 100)}% clean` : 'No scans yet', color: '#10b981' },
                { icon: '📊', label: 'Avg. Confidence', value: `${avgConfidence}%`, sub: 'Across recorded scans', color: '#6366f1' },
              ].map(s => (
                <div key={s.label} className="card" style={{ padding: 20 }}>
                  <div style={{ fontSize: '1.6rem', marginBottom: 10 }}>{s.icon}</div>
                  <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: '1.8rem', color: s.color, marginBottom: 2 }}>{s.value}</div>
                  <div style={{ fontWeight: 600, fontSize: '0.82rem', marginBottom: 4 }}>{s.label}</div>
                  <div style={{ fontSize: '0.74rem', color: '#94a3b8' }}>{s.sub}</div>
                </div>
              ))}
            </div>

            <div className="grid-2" style={{ marginBottom: 28, gap: 24 }}>
              <div className="card" style={{ padding: 24 }}>
                <h4 style={{ marginBottom: 16 }}>Weekly Scan Activity</h4>
                <ResponsiveContainer width="100%" height={180}>
                  <AreaChart data={statsData?.weekly_activity || DEFAULT_AREA} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="scanGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#0ea5e9" stopOpacity={0.2} />
                        <stop offset="100%" stopColor="#0ea5e9" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#dbeafe" />
                    <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                    <Tooltip />
                    <Area type="monotone" dataKey="scans" stroke="#0ea5e9" fill="url(#scanGrad)" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              <div className="card" style={{ padding: 24 }}>
                <h4 style={{ marginBottom: 16 }}>Detection Breakdown</h4>
                {hasPieValues ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
                    <ResponsiveContainer width={140} height={140}>
                      <PieChart>
                        <Pie data={pieData} cx="50%" cy="50%" innerRadius={40} outerRadius={65} dataKey="value" strokeWidth={0}>
                          {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                    <div style={{ flex: 1 }}>
                      {pieData.map(d => (
                        <div key={d.name} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10, fontSize: '0.82rem' }}>
                          <div style={{ width: 10, height: 10, borderRadius: 2, background: d.color, flexShrink: 0 }} />
                          <span style={{ flex: 1 }}>{d.name}</span>
                          <span style={{ fontWeight: 700, color: d.color }}>{d.value}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div style={{ textAlign: 'center', padding: '36px 12px', color: '#64748b', fontSize: '0.86rem' }}>
                    Run your first scan (News, Image, Video, Audio, or AI Text) to populate live analytics!
                  </div>
                )}
              </div>
            </div>

            <div className="card" style={{ padding: 24 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                <h4>Recent Detections</h4>
                <button onClick={() => setActiveTab('history')} className="btn btn-ghost btn-sm">View All →</button>
              </div>
              {historyItems.length === 0 ? (
                <div style={{ textAlign: 'center', padding: 32, color: '#64748b' }}>
                  No scans recorded yet. <Link to="/detect/auto" style={{ fontWeight: 700 }}>Start a scan →</Link>
                </div>
              ) : (
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Type</th><th>Content</th><th>Date</th><th>Result</th><th>Confidence</th><th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {historyItems.slice(0, 6).map(item => {
                        const meta = TYPE_META[item.media_type] || { label: item.media_type, icon: '🔍' };
                        return (
                          <tr key={item.id}>
                            <td><span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>{meta.icon} {meta.label}</span></td>
                            <td style={{ maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.target_label}</td>
                            <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem', color: '#64748b' }}>{(item.created_at || '').slice(0, 10)}</td>
                            <td><span className="badge" style={{ background: `${getResultColor(item.prediction)}15`, color: getResultColor(item.prediction), border: `1.5px solid ${getResultColor(item.prediction)}30`, fontSize: '0.72rem' }}>{item.prediction}</span></td>
                            <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: getResultColor(item.prediction) }}>{item.confidence}%</td>
                            <td><button className="btn btn-ghost btn-sm" onClick={() => handleOpenReport(item)} style={{ fontSize: '0.78rem' }}>View</button></td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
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
                    {historyItems.length === 0 ? (
                      <tr><td colSpan={6} style={{ textAlign: 'center', padding: 36, color: '#64748b' }}>No scans recorded yet.</td></tr>
                    ) : historyItems.map(item => {
                      const meta = TYPE_META[item.media_type] || { label: item.media_type, icon: '🔍' };
                      return (
                        <tr key={item.id}>
                          <td><span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>{meta.icon} {meta.label}</span></td>
                          <td style={{ maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.target_label}</td>
                          <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem', color: '#64748b' }}>{(item.created_at || '').slice(0, 10)}</td>
                          <td><span className="badge" style={{ background: `${getResultColor(item.prediction)}15`, color: getResultColor(item.prediction), border: `1.5px solid ${getResultColor(item.prediction)}30`, fontSize: '0.72rem' }}>{item.prediction}</span></td>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                              <div style={{ flex: 1, maxWidth: 80 }} className="progress-bar"><div className="progress-fill primary" style={{ width: `${item.confidence}%` }} /></div>
                              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', fontWeight: 700 }}>{item.confidence}%</span>
                            </div>
                          </td>
                          <td style={{ display: 'flex', gap: 6 }}>
                            <button onClick={() => handleOpenReport(item)} className="btn btn-ghost btn-sm" style={{ fontSize: '0.75rem' }}>📋 Report</button>
                            <button onClick={() => handleDelete(item.id)} className="btn btn-ghost btn-sm" style={{ fontSize: '0.75rem' }}>🗑️</button>
                          </td>
                        </tr>
                      );
                    })}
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
                { label: 'Total Scans', value: `${totalScans}`, sub: 'Recorded across modalities' },
                { label: 'Avg. Confidence', value: `${avgConfidence}%`, sub: 'Calibrated ensemble score' },
                { label: 'Fakes Flagged', value: `${fakesDetected}`, sub: 'High-risk detections' },
              ].map(s => (
                <div key={s.label} className="card" style={{ textAlign: 'center', padding: 28 }}>
                  <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: '2.4rem', background: 'linear-gradient(135deg,#0ea5e9,#6366f1)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{s.value}</div>
                  <div style={{ fontWeight: 700, marginBottom: 4, marginTop: 4 }}>{s.label}</div>
                  <div style={{ fontSize: '0.78rem', color: '#94a3b8' }}>{s.sub}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'saved' && (
          <div>
            <h3 style={{ marginBottom: 20 }}>📁 Saved Reports</h3>
            {historyItems.length === 0 ? (
              <div className="card" style={{ textAlign: 'center', padding: 48 }}>No saved scan reports yet. Run a scan first!</div>
            ) : (
              <div className="grid-3" style={{ gap: 20 }}>
                {historyItems.map(item => {
                  const meta = TYPE_META[item.media_type] || { label: item.media_type, icon: '🔍' };
                  return (
                    <div key={item.id} className="card" style={{ padding: 20 }}>
                      <div style={{ fontSize: '1.8rem', marginBottom: 12 }}>{meta.icon}</div>
                      <div style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: 4 }}>{meta.label} Detection</div>
                      <div style={{ fontSize: '0.78rem', color: '#64748b', marginBottom: 12, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.target_label}</div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                        <span className="badge" style={{ background: `${getResultColor(item.prediction)}15`, color: getResultColor(item.prediction), border: `1.5px solid ${getResultColor(item.prediction)}30`, fontSize: '0.7rem' }}>{item.prediction}</span>
                        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', fontWeight: 700, color: getResultColor(item.prediction) }}>{item.confidence}%</span>
                      </div>
                      <button onClick={() => handleOpenReport(item)} className="btn btn-secondary btn-sm" style={{ width: '100%', justifyContent: 'center' }}>📋 View Report</button>
                    </div>
                  );
                })}
              </div>
            )}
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
                <button className="btn btn-primary">Save Changes</button>
              </div>
              <div className="card" style={{ padding: 28 }}>
                <h4 style={{ marginBottom: 20 }}>Notification Preferences</h4>
                {['Email alerts for high-risk detections', 'Daily live fake news digest', 'Detection API usage alerts'].map(opt => (
                  <label key={opt} style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16, cursor: 'pointer', fontSize: '0.88rem' }}>
                    <input type="checkbox" defaultChecked style={{ width: 18, height: 18, accentColor: 'var(--primary)' }} />
                    {opt}
                  </label>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
