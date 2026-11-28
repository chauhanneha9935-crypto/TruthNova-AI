import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getLiveNews } from '../utils/api';

const FALLBACK_ALERTS = [
  {
    id: 'fb-1',
    headline: 'Viral clip claiming nationwide ATM freeze is an AI lip-sync deepfake',
    category: 'video',
    verdict: 'DEEPFAKE ALERT',
    source: 'TruthNova Threat Lab',
    sample_text: 'URGENT BREAKING: Anonymous bank insider leaks secret video confirming all ATMs will freeze tonight! Share before deleted!',
    target_route: '/detect/video',
  },
  {
    id: 'fb-2',
    headline: 'Fake health post claims lemon & baking soda cure chronic disease overnight',
    category: 'news',
    verdict: 'FAKE CLAIM',
    source: 'Medical Fact-Check Desk',
    sample_text: 'Unnamed doctors reveal a miracle kitchen cure of lemon and baking soda that eliminates 100% of chronic diseases overnight! Big Pharma is hiding this shocking truth.',
    target_route: '/detect/news',
  },
  {
    id: 'fb-3',
    headline: 'Viral flood satellite image exposed as synthetic diffusion render',
    category: 'image',
    verdict: 'AI GENERATED',
    source: 'Visual Forensics Unit',
    sample_text: 'Shocking leaked satellite image proves entire city submerged!',
    target_route: '/detect/image',
  },
  {
    id: 'fb-4',
    headline: 'Cloned CEO voice message requesting emergency transfer flagged as TTS',
    category: 'audio',
    verdict: 'VOICE CLONE',
    source: 'Acoustic Security Watch',
    sample_text: 'Voice clone scam targeting finance teams.',
    target_route: '/detect/audio',
  },
  {
    id: 'fb-5',
    headline: 'Coordinated fake news network traced to LLM-generated propaganda farm',
    category: 'ai_text',
    verdict: 'AI TEXT',
    source: 'NLP Integrity Monitor',
    sample_text: 'Furthermore, it is important to note that navigating the multifaceted landscape necessitates a comprehensive understanding.',
    target_route: '/detect/ai-text',
  },
];

const CATEGORY_ICONS = {
  news: '📰',
  video: '🎥',
  image: '🖼️',
  audio: '🎙️',
  ai_text: '🤖',
  source: '🌐',
};

const VERDICT_COLORS = {
  'DEEPFAKE ALERT': '#f43f5e',
  'FAKE CLAIM': '#ef4444',
  'FAKE / DEBUNKED': '#ef4444',
  DEBUNKED: '#ef4444',
  'AI GENERATED': '#a855f7',
  'VOICE CLONE': '#ec4899',
  'AI TEXT': '#f59e0b',
  'SPOOF SITE': '#fb923c',
  MISLEADING: '#f59e0b',
  'FACT CHECK': '#38bdf8',
  'LIVE ALERT': '#38bdf8',
};

export default function LiveNewsTicker() {
  const navigate = useNavigate();
  const [items, setItems] = useState(FALLBACK_ALERTS);
  const [dateLabel, setDateLabel] = useState(() =>
    new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  );
  const [refreshing, setRefreshing] = useState(false);
  const [paused, setPaused] = useState(false);

  const loadFeed = useCallback(async (forceRefresh = false) => {
    try {
      if (forceRefresh) setRefreshing(true);
      const data = await getLiveNews({ refresh: forceRefresh });
      if (data?.items && data.items.length > 0) {
        setItems(data.items);
        if (data.date_display) setDateLabel(data.date_display);
      }
    } catch {
      // Keep fallback alerts seamlessly if backend is offline
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadFeed(false);
    // Re-check every 15 minutes so day rollover updates automatically
    const timer = setInterval(() => loadFeed(false), 15 * 60 * 1000);
    return () => clearInterval(timer);
  }, [loadFeed]);

  const handleAlertClick = (item) => {
    const route = item.target_route || '/detect/news';
    navigate(route, {
      state: {
        prefill: item.sample_text || item.headline,
        fromLiveAlert: item,
        autoFocusUpload: ['/detect/image', '/detect/video', '/detect/audio'].includes(route),
      },
    });
  };

  // Duplicate list for seamless continuous marquee loop
  const trackItems = [...items, ...items];

  return (
    <div className="live-ticker-bar" role="region" aria-label="Live Daily Fake News Alerts">
      <div className="live-ticker-badge">
        <span className="live-pulse-dot" />
        <span className="live-badge-title">LIVE FAKE NEWS</span>
        <span className="live-badge-date">{dateLabel}</span>
      </div>

      <div
        className="live-ticker-viewport"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        <div className={`live-ticker-track ${paused ? 'paused' : ''}`}>
          {trackItems.map((item, idx) => {
            const vColor = VERDICT_COLORS[item.verdict] || '#ef4444';
            const icon = CATEGORY_ICONS[item.category] || '🚨';
            return (
              <button
                key={`${item.id}-${idx}`}
                type="button"
                className="live-ticker-item"
                onClick={() => handleAlertClick(item)}
                title="Click to inspect or test in TruthNova Detector"
              >
                <span className="live-item-tag" style={{ background: `${vColor}25`, color: vColor, borderColor: `${vColor}55` }}>
                  {item.verdict}
                </span>
                <span style={{ fontSize: '0.88rem' }}>{icon}</span>
                <span className="live-item-headline">{item.headline}</span>
                <span className="live-item-source">— {item.source}</span>
                <span className="live-item-sep">•</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="live-ticker-actions">
        <button
          type="button"
          className="live-ticker-btn"
          onClick={() => loadFeed(true)}
          disabled={refreshing}
          title="Refresh daily live fake news feed"
        >
          {refreshing ? '⟳' : '↻'} <span className="hide-xs">Refresh</span>
        </button>
        <Link to="/live-feed" className="live-ticker-btn live-ticker-feed-link">
          Daily Feed →
        </Link>
      </div>
    </div>
  );
}
