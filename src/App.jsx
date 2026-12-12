import { useEffect, useState, useCallback } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import ScrollToTop from './components/ScrollToTop';
import AiAssistantWidget from './components/AiAssistantWidget';
import Home from './pages/Home';
import AboutPage from './pages/AboutPage';
import DivisionsPage from './pages/DivisionsPage';
import ProjectsPage from './pages/ProjectsPage';
import CareersPage from './pages/CareersPage';
import ContactPage from './pages/ContactPage';
import InnovationPage from './pages/InnovationPage';
import RecommenderPage from './pages/RecommenderPage';
import RfqPage from './pages/RfqPage';
import TrackingPage from './pages/TrackingPage';
import AdminDashboardPage from './pages/AdminDashboardPage';

const VALID_PAGES = new Set([
  'home',
  'about',
  'divisions',
  'projects',
  'careers',
  'contact',
  'innovation',
  'recommender',
  'rfq',
  'track',
  'admin',
]);

function parseRoute() {
  const pathSegment = window.location.pathname
    .replace(/^\/+|\/+$/g, '')
    .toLowerCase();
  if (pathSegment && VALID_PAGES.has(pathSegment)) {
    return pathSegment;
  }
  const hashSegment = window.location.hash.replace(/^#\/?/, '').trim().toLowerCase();
  if (hashSegment && VALID_PAGES.has(hashSegment)) {
    return hashSegment;
  }
  return 'home';
}

export default function App() {
  const [currentPage, setCurrentPage] = useState(parseRoute);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [rfqPrefill, setRfqPrefill] = useState(null);
  const [trackLookup, setTrackLookup] = useState(null);

  useEffect(() => {
    const syncRoute = () => {
      setCurrentPage(parseRoute());
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

  const handleNavigate = useCallback((pageId) => {
    const target = VALID_PAGES.has(pageId) ? pageId : 'home';
    setCurrentPage(target);
    const nextUrl = target === 'home' ? '/' : `/${target}`;
    if (window.location.pathname !== nextUrl || window.location.hash) {
      window.history.pushState(null, '', nextUrl);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const renderPage = () => {
    switch (currentPage) {
      case 'about':
        return <AboutPage onNavigate={handleNavigate} />;
      case 'divisions':
        return <DivisionsPage onNavigate={handleNavigate} onSelectForRfq={setRfqPrefill} />;
      case 'projects':
        return <ProjectsPage onNavigate={handleNavigate} />;
      case 'careers':
        return <CareersPage onNavigate={handleNavigate} />;
      case 'contact':
        return <ContactPage onNavigate={handleNavigate} onTrackRef={setTrackLookup} />;
      case 'innovation':
        return (
          <InnovationPage
            onNavigate={handleNavigate}
            onOpenAssistant={() => setAssistantOpen(true)}
          />
        );
      case 'recommender':
        return (
          <RecommenderPage
            onNavigate={handleNavigate}
            onSelectForRfq={setRfqPrefill}
          />
        );
      case 'rfq':
        return (
          <RfqPage
            prefill={rfqPrefill}
            onNavigate={handleNavigate}
            onTrackRef={setTrackLookup}
          />
        );
      case 'track':
        return <TrackingPage initialLookup={trackLookup} />;
      case 'admin':
        return <AdminDashboardPage />;
      case 'home':
      default:
        return <Home onNavigate={handleNavigate} />;
    }
  };

  return (
    <div className="app-shell">
      <Header currentPage={currentPage} onNavigate={handleNavigate} />
      <main className="page-main">{renderPage()}</main>
      <Footer onNavigate={handleNavigate} />
      <ScrollToTop />
      <AiAssistantWidget
        isOpen={assistantOpen}
        onToggle={setAssistantOpen}
        onNavigate={handleNavigate}
      />
    </div>
  );
}
