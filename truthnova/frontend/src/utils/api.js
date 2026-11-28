import axios from 'axios';

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE,
  timeout: 30000,
});

export const getHealth = () =>
  api.get('/health', { timeout: 4000 }).then(r => r.data);

export const getLiveNews = ({ refresh = false, category = 'all', q = '' } = {}) =>
  api.get('/live-news', { params: { refresh, category, q }, timeout: 15000 }).then(r => r.data);

export const analyzeNews = (text, language = 'en') =>
  api.post('/analyze/news', { text, language }).then(r => r.data);

export const analyzeNewsUrl = (url) =>
  api.post('/analyze/news-url', { url }, { timeout: 20000 }).then(r => r.data);

export const analyzeAIText = (text) =>
  api.post('/analyze/ai-text', { text }).then(r => r.data);

export const analyzeSource = (url) =>
  api.post('/analyze/source', { url }).then(r => r.data);

export const analyzeImage = (file) => {
  const form = new FormData();
  form.append('file', file);
  return api.post('/analyze/image', form, { headers: { 'Content-Type': 'multipart/form-data' }, timeout: 60000 }).then(r => r.data);
};

export const analyzeVideo = (file) => {
  const form = new FormData();
  form.append('file', file);
  return api.post('/analyze/video', form, { headers: { 'Content-Type': 'multipart/form-data' }, timeout: 180000 }).then(r => r.data);
};

export const analyzeAudio = (file) => {
  const form = new FormData();
  form.append('file', file);
  return api.post('/analyze/audio', form, { headers: { 'Content-Type': 'multipart/form-data' }, timeout: 60000 }).then(r => r.data);
};

export const analyzeAuto = ({ file = null, text = '', mode = 'auto' }) => {
  const form = new FormData();
  if (file) form.append('file', file);
  if (text) form.append('text', text);
  form.append('mode', mode);
  return api.post('/analyze/auto', form, { headers: { 'Content-Type': 'multipart/form-data' }, timeout: 180000 }).then(r => r.data);
};

export const getHistory = (limit = 50, mediaType = 'all') =>
  api.get('/history', { params: { limit, media_type: mediaType } }).then(r => r.data);

export const getHistoryItem = (id) =>
  api.get(`/history/${id}`).then(r => r.data);

export const deleteHistoryItem = (id) =>
  api.delete(`/history/${id}`).then(r => r.data);

export const getDashboardStats = () =>
  api.get('/dashboard/stats').then(r => r.data);

export const getGlobalStats = () =>
  api.get('/stats/global').then(r => r.data);

export const login = (email, password) =>
  api.post('/auth/login', { email, password }).then(r => r.data);

export const signup = (name, email, password) =>
  api.post('/auth/signup', { name, email, password }).then(r => r.data);

export default api;
