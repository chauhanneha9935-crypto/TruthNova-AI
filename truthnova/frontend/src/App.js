import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import LoadingScreen from './components/LoadingScreen';
import Home from './pages/Home';
import About from './pages/About';
import FakeNewsDetect from './pages/FakeNewsDetect';
import ImageDetect from './pages/ImageDetect';
import VideoDetect from './pages/VideoDetect';
import AudioDetect from './pages/AudioDetect';
import AITextDetect from './pages/AITextDetect';
import SourceChecker from './pages/SourceChecker';
import AutoDetect from './pages/AutoDetect';
import LiveFeed from './pages/LiveFeed';
import Dashboard from './pages/Dashboard';
import Report from './pages/Report';
import Contact from './pages/Contact';
import Login from './pages/Login';
import Signup from './pages/Signup';
import { AuthProvider } from './context/AuthContext';
import './styles/global.css';

function PageWrapper({ children }) {
  const location = useLocation();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(() => setLoading(false), 320);
    return () => clearTimeout(timer);
  }, [location.pathname]);

  if (loading) return <LoadingScreen />;
  return <>{children}</>;
}

const isDashboardPage = (path) =>
  ['/dashboard', '/report'].some((p) => path.startsWith(p));

function AppContent() {
  const location = useLocation();
  const isAuthPage = ['/login', '/signup'].includes(location.pathname);
  const isDash = isDashboardPage(location.pathname);

  return (
    <div className="app-root">
      {!isAuthPage && <Navbar />}
      <main className={`main-content ${isDash ? 'with-sidebar' : ''}`}>
        <PageWrapper>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/live-feed" element={<LiveFeed />} />
            <Route path="/detect/auto" element={<AutoDetect />} />
            <Route path="/detect/news" element={<FakeNewsDetect />} />
            <Route path="/detect/image" element={<ImageDetect />} />
            <Route path="/detect/video" element={<VideoDetect />} />
            <Route path="/detect/audio" element={<AudioDetect />} />
            <Route path="/detect/ai-text" element={<AITextDetect />} />
            <Route path="/detect/source" element={<SourceChecker />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/report" element={<Report />} />
            <Route path="/report/:id" element={<Report />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
          </Routes>
        </PageWrapper>
      </main>
      {!isAuthPage && <Footer />}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <AppContent />
      </Router>
    </AuthProvider>
  );
}
