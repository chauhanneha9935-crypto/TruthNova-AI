export const DETECTION_ROUTES = [
  {
    id: 'news',
    title: 'Fake News Detector',
    subtitle: 'Verify news articles, headlines, viral claims & URLs',
    icon: '📰',
    to: '/detect/news',
    badge: 'NLP + Fact-Check',
    color: '#0ea5e9',
    keywords: ['fake news', 'news', 'article', 'headline', 'rumor', 'hoax', 'misinformation', 'claim', 'fact check', 'factcheck', 'politics', 'viral', 'story'],
  },
  {
    id: 'video',
    title: 'Video Deepfake Detector',
    subtitle: 'Upload MP4, MOV, AVI, WEBM clips for frame-by-frame face & audio forensics',
    icon: '🎥',
    to: '/detect/video',
    badge: 'Upload Video',
    color: '#ec4899',
    keywords: ['video', 'videos', 'deepfake video', 'mp4', 'mov', 'avi', 'webm', 'clip', 'reel', 'youtube', 'tiktok', 'footage', 'movie', 'face swap'],
  },
  {
    id: 'image',
    title: 'Image Deepfake Detector',
    subtitle: 'Upload JPG, PNG, WEBP photos for SigLIP + ViT + Swin + ELA heatmap scan',
    icon: '🖼️',
    to: '/detect/image',
    badge: 'Upload Image',
    color: '#6366f1',
    keywords: ['image', 'images', 'photo', 'photos', 'picture', 'pictures', 'pic', 'jpg', 'jpeg', 'png', 'webp', 'deepfake image', 'ai image', 'midjourney', 'selfie', 'screenshot'],
  },
  {
    id: 'ai-text',
    title: 'AI Text Detector',
    subtitle: 'Detect ChatGPT, GPT-4, Claude & Gemini generated essays or paragraphs',
    icon: '🤖',
    to: '/detect/ai-text',
    badge: 'RoBERTa + Entropy',
    color: '#f59e0b',
    keywords: ['ai text', 'text', 'chatgpt', 'gpt', 'claude', 'gemini', 'llm', 'essay', 'writing', 'paragraph', 'ai generated text', 'bot'],
  },
  {
    id: 'audio',
    title: 'Audio & Voice Clone Detector',
    subtitle: 'Upload WAV, MP3, M4A recordings to detect synthetic TTS & cloned voices',
    icon: '🎙️',
    to: '/detect/audio',
    badge: 'Upload Audio',
    color: '#14b8a6',
    keywords: ['audio', 'voice', 'voice clone', 'sound', 'speech', 'mp3', 'wav', 'm4a', 'ogg', 'recording', 'call', 'robocall', 'elevenlabs', 'podcast'],
  },
  {
    id: 'source',
    title: 'Source Credibility Checker',
    subtitle: 'Check domain trust score, political bias & reputation across 105+ outlets',
    icon: '🌐',
    to: '/detect/source',
    badge: '105+ Domains',
    color: '#10b981',
    keywords: ['source', 'website', 'site', 'domain', 'url', 'link', 'bias', 'trust', 'publisher', 'credibility', 'outlet'],
  },
  {
    id: 'auto',
    title: 'Auto Multi-Modal Scanner',
    subtitle: 'Drop any image, video, audio, text, or URL — auto-detects and scans',
    icon: '⚡',
    to: '/detect/auto',
    badge: 'Universal Upload',
    color: '#8b5cf6',
    keywords: ['auto', 'upload', 'scan', 'detect', 'file', 'media', 'all', 'universal', 'check'],
  },
  {
    id: 'live-feed',
    title: 'Live Daily Fake News Feed',
    subtitle: 'Browse today’s debunked fake news, deepfake alerts & fact-checks',
    icon: '📡',
    to: '/live-feed',
    badge: 'Updated Daily',
    color: '#ef4444',
    keywords: ['live', 'daily', 'trending', 'alerts', 'feed', 'today', 'latest', 'breaking'],
  },
  {
    id: 'dashboard',
    title: 'Analytics Dashboard',
    subtitle: 'View your scan history, detection stats & saved forensic reports',
    icon: '📊',
    to: '/dashboard',
    badge: 'History',
    color: '#0284c7',
    keywords: ['dashboard', 'history', 'stats', 'analytics', 'saved', 'profile'],
  },
];

export function isLikelyUrl(input) {
  const s = (input || '').trim();
  return /^(https?:\/\/)?[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}(\/.*)?$/.test(s) && !s.includes(' ');
}

export function matchDetectionRoutes(query) {
  const q = (query || '').trim().toLowerCase();
  if (!q) return DETECTION_ROUTES.slice(0, 7);

  const scored = DETECTION_ROUTES.map(route => {
    let score = 0;
    if (route.title.toLowerCase().includes(q)) score += 10;
    if (route.subtitle.toLowerCase().includes(q)) score += 4;
    for (const kw of route.keywords) {
      if (kw === q) score += 20;
      else if (kw.startsWith(q)) score += 12;
      else if (kw.includes(q) || q.includes(kw)) score += 7;
    }
    return { route, score };
  });

  return scored
    .filter(item => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .map(item => item.route);
}
