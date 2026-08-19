import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import OwnerHandover from './pages/OwnerHandover';
import DemoPresentation from './pages/DemoPresentation';
import SalesTemplates from './pages/SalesTemplates';
import SEOContentPage from './pages/seo/SEOContentPage';
import BlogList from './pages/blog/BlogList';
import { BlogDetail } from './pages/blog/BlogDetail';
import Login from './components/auth/Login';
import Register from './components/auth/Register';
import ForgotPassword from './components/auth/ForgotPassword';
import MainLayout from './components/layout/MainLayout';
import Home from './components/public/Home';
import PricingPage from './components/public/PricingPage';
import AboutUs from './components/public/AboutUs';
import RefundPolicy from './components/public/RefundPolicy';
import CookiePolicy from './components/public/CookiePolicy';
import { supabase } from './lib/supabaseClient';
import ErrorBoundary from './components/ErrorBoundary';

import { ToastProvider } from './context/ToastContext';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Theme initialization
    const savedTheme = localStorage.getItem('theme');
    const isDark = savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches);
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }

    const handleOffline = () => setIsOffline(true);
    const handleOnline = () => setIsOffline(false);

    window.addEventListener('offline', handleOffline);
    window.addEventListener('online', handleOnline);

    // Initial session check
    const checkSession = async () => {
      try {
        if (supabase) {
          const { data: { session } } = await supabase.auth.getSession();
          if (session?.user) {
            setIsAuthenticated(true);
            setUserRole(session.user.user_metadata?.role || null);
          }
        }
      } catch (err) {
        console.error('Error checking initial session:', err);
      } finally {
        setLoading(false);
      }
    };

    checkSession();

    // Subscribe to auth state changes
    let subscription: any = null;
    if (supabase) {
      const { data } = supabase.auth.onAuthStateChange((_event, session) => {
        if (session?.user) {
          setIsAuthenticated(true);
          setUserRole(session.user.user_metadata?.role || null);
        } else {
          setIsAuthenticated(false);
          setUserRole(null);
        }
      });
      subscription = data.subscription;
    }

    return () => {
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('online', handleOnline);
      if (subscription) {
        subscription.unsubscribe();
      }
    };
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-background text-text-main flex items-center justify-center font-sans">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-blue"></div>
          <p className="text-sm text-text-sub">Loading DGF AI SEO...</p>
        </div>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <ToastProvider>
        <BrowserRouter>
          {isOffline && (
            <div className="fixed top-0 left-0 right-0 p-4 bg-red-500 text-white text-center font-bold z-50">
              You are offline. Some SEO scans need an internet connection.
            </div>
          )}
          <Routes>
          <Route path="/login" element={isAuthenticated ? <Navigate to="/website-optimizer" /> : <Login onLogin={(role) => { setIsAuthenticated(true); setUserRole(role); }} />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/" element={<Home/>} />
          <Route path="/pricing" element={<PricingPage/>} />
          <Route path="/about" element={<AboutUs/>} />
          <Route path="/refund-policy" element={<RefundPolicy/>} />
          <Route path="/cookie-policy" element={<CookiePolicy/>} />
          <Route path="/owner-handover" element={<OwnerHandover/>} />
          <Route path="/demo-presentation" element={<DemoPresentation/>} />
          <Route path="/sales-templates" element={<SalesTemplates/>} />
          
          {/* SEO Landing Pages */}
          <Route path="/ai-seo-tool" element={<SEOContentPage/>} />
          <Route path="/one-click-seo-optimization" element={<SEOContentPage/>} />
          <Route path="/website-audit-tool" element={<SEOContentPage/>} />
          <Route path="/seo-report-generator" element={<SEOContentPage/>} />
          <Route path="/keyword-research-tool" element={<SEOContentPage/>} />
          <Route path="/competitor-analysis-tool" element={<SEOContentPage/>} />
          <Route path="/local-seo-software" element={<SEOContentPage/>} />
          <Route path="/seo-software-for-agencies" element={<SEOContentPage/>} />
          <Route path="/white-label-seo-reports" element={<SEOContentPage/>} />
          <Route path="/ai-seo-assistant" element={<SEOContentPage/>} />

          {/* Blog Pages */}
          <Route path="/blog" element={<BlogList/>} />
          <Route path="/blog/:slug" element={<BlogDetail/>} />
          
          <Route path="/demo" element={<div className="p-10 text-center"><h1>Demo Flow (Placeholder)</h1><a href="/login">Login</a></div>} />
          
          <Route path="/website-optimizer" element={isAuthenticated ? <MainLayout role={userRole} defaultModule="website-optimizer" /> : <Navigate to="/login" />} />
          <Route path="/*" element={isAuthenticated ? <MainLayout role={userRole} /> : <Navigate to="/login" />} />
        </Routes>
      </BrowserRouter>
      </ToastProvider>
    </ErrorBoundary>
  );
}
