import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import AIChatbot from './components/AIChatbot';
import { ToastProvider } from './components/ui/Toast';
import { api } from './utils/api';

function ProtectedRoute({ allowedRoles, user, sessionReady, children }) {
  if (!sessionReady) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-slate-950 flex-col gap-4">
        <span className="material-symbols-outlined animate-spin text-blue-500 text-5xl">sync</span>
        <p className="text-slate-400 font-bold text-xs uppercase tracking-widest">Verifying Session...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    const fallbackPath = user.role === 'doctor' ? '/doctor' : user.role === 'admin' ? '/admin' : '/patient';
    return <Navigate to={fallbackPath} replace />;
  }

  return children;
}

// Public Pages
import Home from './pages/Home';
import About from './pages/About';
import Features from './pages/Features';
import Pricing from './pages/Pricing';
import Contact from './pages/Contact';
import Login from './pages/Login';
import PrivacyPolicy from './pages/PrivacyPolicy';
import TermsOfService from './pages/TermsOfService';
import ClinicalGuide from './pages/ClinicalGuide';

// Dashboard Workspaces
import AdminDashboard from './pages/AdminDashboard';
import DoctorDashboard from './pages/DoctorDashboard';
import PatientDashboard from './pages/PatientDashboard';
import AIMedicalCenter from './pages/AIMedicalCenter';
import AIPharmacy from './pages/AIPharmacy';

function AppLayout() {
  const location = useLocation();
  const [user, setUser] = useState(null);
  const [sessionReady, setSessionReady] = useState(false);

  // Check if current route is a dashboard or authentication (login/signup) view
  const hideHeaderFooter = ['/admin', '/doctor', '/patient', '/login'].some(path =>
    location.pathname.startsWith(path)
  );

  const updateSession = async () => {
    const token = localStorage.getItem('token');
    const sessionUser = localStorage.getItem('user');

    if (!token || !sessionUser) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      setUser(null);
      setSessionReady(true);
      return;
    }

    // Immediately load from localStorage to prevent route protection race condition/redirect loops
    try {
      setUser(JSON.parse(sessionUser));
    } catch (e) {
      console.warn("Failed to parse stored user session:", e);
    }

    try {
      // If the session token is a mock/fallback token, skip the API check
      if (token === 'mock-jwt-token-xyz') {
        setSessionReady(true);
        return;
      }

      const currentUser = await api.auth.me();
      localStorage.setItem('user', JSON.stringify(currentUser));
      setUser(currentUser);
    } catch (error) {
      console.warn("Backend session validation failed, falling back to local session user:", error);
      try {
        // Fallback to locally stored user object to allow continuous offline development/fallbacks
        setUser(JSON.parse(sessionUser));
      } catch {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
      }
    } finally {
      setSessionReady(true);
    }
  };

  useEffect(() => {
    void Promise.resolve().then(updateSession);
    // Watch for login/logout updates
    const handleAuthChange = () => {
      void updateSession();
    };

    window.addEventListener('authChange', handleAuthChange);
    return () => window.removeEventListener('authChange', handleAuthChange);
  }, []);

  return (
    <div className="flex flex-col min-h-screen bg-background font-body text-on-surface">
      {/* Hide header on dashboard and login/signup screens to allow pure layouts */}
      {!hideHeaderFooter && <Navbar user={user} />}

      {/* Main Pages Render */}
      <div className="flex-grow">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/features" element={<Features />} />
          <Route path="/pricing" element={<Pricing />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/login" element={<Login />} />
          <Route path="/ai-center" element={<AIMedicalCenter />} />
          <Route path="/ai-pharmacy" element={<AIPharmacy />} />
          <Route path="/privacy" element={<PrivacyPolicy />} />
          <Route path="/terms" element={<TermsOfService />} />
          <Route path="/clinical-guide" element={<ClinicalGuide />} />

          <Route path="/admin" element={<ProtectedRoute allowedRoles={['admin']} user={user} sessionReady={sessionReady}><AdminDashboard /></ProtectedRoute>} />
          <Route path="/doctor" element={<ProtectedRoute allowedRoles={['doctor', 'admin']} user={user} sessionReady={sessionReady}><DoctorDashboard /></ProtectedRoute>} />
          <Route path="/patient/*" element={<ProtectedRoute allowedRoles={['patient', 'doctor', 'admin']} user={user} sessionReady={sessionReady}><PatientDashboard /></ProtectedRoute>} />
        </Routes>
      </div>

      {/* Hide footer and floating chatbot helper on dashboards and login/signup screens */}
      {!hideHeaderFooter && (
        <>
          <Footer />
          <AIChatbot />
        </>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <Router>
        <AppLayout />
      </Router>
    </ToastProvider>
  );
}
