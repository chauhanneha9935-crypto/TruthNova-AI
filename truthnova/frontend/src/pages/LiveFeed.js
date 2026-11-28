import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { getLiveNews } from '../utils/api';

const CATEGORIES = [
  { id: 'all', label: 'All Alerts', icon: '📡' },
  { id: 'news', label: 'Fake News', icon: '📰' },
  { id: 'video', label: 'Video Deepfakes', icon: '🎥' },
  { id: 'image', label: 'AI Images', icon: '🖼️' },
  { id: 'audio', label: 'Voice Clones', icon: '🎙️' },
  { id: 'ai_text', label: 'AI Text', icon: '🤖' },
];

export default function LiveFeed() {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [dateDisplay, setDateDisplay] = useState('');
  const [category, setCategory] = useState('all');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchFeed = useCallback(async (force = false) => {
    try {
      if (force) setRefreshing(true);
      else setLoading(true);
      const data = await getLiveNews({ refresh: force, category, q: query });
      setItems(data?.items || []);
      setDateDisplay(data?.date_display || new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }));
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [category, query]);

  useEffect(() => {
    fetchFeed(false);
  }, [fetchFeed]);

  const handleTest = (item) => {
    const route = item.target_route || '/detect/news';
    navigate(route, {
      state: {
        prefill: item.sample_text || item.headline,
        autoFocusUpload: ['/detect/image', '/detect/video', '/detect/audio'].includes(route),
      },
    });
  };

  return (
    <div>
      <div className="page-hero">
        <div className="container">
          <div className="label-pill">🔴 Live Daily Threat Feed · {dateDisplay || 'Today'}</div>
          <h1>Daily Fake News & <span className="gradient-text">Deepfake Alerts</span></h1>
          <p style={{ maxWidth: 600, margin: '14px auto 0' }}>
            Automatically refreshed every day from live fact-checkers (Snopes, PolitiFact, FactCheck.org) and TruthNova’s multi-modal threat monitor. Click any alert to verify or upload media.
          </p>
        </div>
      </div>

      <div className="section">
        <div className="container">
          {/* Controls */}
          <div className="card" style={{ padding: 20, marginBottom: 28 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {CATEGORIES.map(c => (
                  <button
                    key={c.id}
                    type="button"
                    className={`btn btn-sm ${category === c.id ? 'btn-primary' : 'btn-ghost'}`}
                    onClick={() => setCategory(c.id)}
                  >
                    {c.icon} {c.label}
                  </button>
                ))}
              </div>
              <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                <input
                  type="text"
                  className="form-control"
                  style={{ width: 240, padding: '9px 14px' }}
                  placeholder="Filter daily alerts..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
                <button className="btn btn-secondary btn-sm" onClick={() => fetchFeed(true)} disabled={refreshing}>
                  {refreshing ? '⏳ Updating...' : '↻ Refresh Live Feed'}
                </button>
              </div>
            </div>
          </div>

          {loading ? (
            <div style={{ textAlign: 'center', padding: 60 }}>
              <div className="spinner" style={{ margin: '0 auto 14px' }} />
              <p>Loading today’s live misinformation & deepfake alerts...</p>
            </div>
          ) : items.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: 48 }}>
              <div style={{ fontSize: '2.5rem', marginBottom: 10 }}>📡</div>
              <h3>No matching alerts found</h3>
              <p style={{ marginTop: 8 }}>Try clearing your filter or refreshing the daily live feed.</p>
            </div>
          ) : (
            <div className="grid-2" style={{ gap: 22 }}>
              {items.map(item => (
                <div key={item.id} className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 14 }}>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
                      <span className="badge badge-danger">{item.verdict}</span>
                      <span style={{ fontSize: '0.78rem', color: '#64748b', fontFamily: 'var(--font-mono)' }}>
                        {item.source} · {item.published_at?.slice(0, 16)}
                      </span>
                    </div>
                    <h3 style={{ fontSize: '1.08rem', marginBottom: 10, lineHeight: 1.4 }}>{item.headline}</h3>
                    <p style={{ fontSize: '0.86rem', lineHeight: 1.65 }}>{item.summary}</p>
                  </div>

                  <div style={{ display: 'flex', gap: 10, alignItems: 'center', paddingTop: 12, borderTop: '1px solid var(--border)', flexWrap: 'wrap' }}>
                    <button className="btn btn-primary btn-sm" onClick={() => handleTest(item)}>
                      🔍 Test in Detector →
                    </button>
                    {item.url && (
                      <a href={item.url} target="_blank" rel="noreferrer" className="btn btn-ghost btn-sm">
                        Read Fact-Check ↗
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
