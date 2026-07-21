import axios from 'axios';

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE,
  timeout: 30000,
});

export const analyzeNews = (text, language = 'en') =>
  api.post('/analyze/news', { text, language }).then(r => r.data);

export const analyzeAIText = (text) =>
  api.post('/analyze/ai-text', { text }).then(r => r.data);

export const analyzeSource = (url) =>
  api.post('/analyze/source', { url }).then(r => r.data);

export const analyzeImage = (file) => {
  const form = new FormData();
  form.append('file', file);
  return api.post('/analyze/image', form, { headers: { 'Content-Type': 'multipart/form-data' } }).then(r => r.data);
};

export const analyzeVideo = (file) => {
  const form = new FormData();
  form.append('file', file);
  return api.post('/analyze/video', form, { headers: { 'Content-Type': 'multipart/form-data' }, timeout: 120000 }).then(r => r.data);
};

export const getDashboardStats = () =>
  api.get('/dashboard/stats').then(r => r.data);

export const getGlobalStats = () =>
  api.get('/stats/global').then(r => r.data);

export const login = (email, password) =>
  api.post('/auth/login', { email, password }).then(r => r.data);

export const signup = (name, email, password) =>
  api.post('/auth/signup', { name, email, password }).then(r => r.data);

export default api;
