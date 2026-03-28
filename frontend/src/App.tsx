import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
gsap.registerPlugin(ScrollTrigger);
import { ContentProvider } from './context/ContentContext';
import { ServiceSelectionProvider } from './context/ServiceSelectionContext';

import Home from './pages/Home';
import Services from './pages/Services';
import ServiceDetail from './pages/ServiceDetail';
import Contact from './pages/Contact';

import AdminLogin from './pages/admin/AdminLogin';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminServices from './pages/admin/AdminServices';
import AdminServiceForm from './pages/admin/AdminServiceForm';
import AdminInquiries from './pages/admin/AdminInquiries';
import AdminContent from './pages/admin/AdminContent';
import AdminManagement from './pages/admin/AdminManagement';

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return null;
  if (!isAuthenticated) return <Navigate to="/admin/login" replace />;
  return <>{children}</>;
};

const App: React.FC = () => {
  useEffect(() => {
    // Refresh ScrollTrigger after fonts/images load
    const refresh = () => ScrollTrigger.refresh();
    const t1 = setTimeout(refresh, 200);
    const t2 = setTimeout(refresh, 800);
    document.fonts?.ready.then(refresh);
    window.addEventListener('load', refresh);

    // Safety net: after 1.5s force any stuck opacity-0 elements to be visible
    // This catches any ScrollTrigger that never fired (fast scroll, short page, etc.)
    const safety = setTimeout(() => {
      // Clear inline styles from animated elements that ScrollTrigger never fired for
      const sel = [
        '.footer-col', '.footer-bottom', '.preview-card', '.g-item',
        '.testimonial-title', '.testimonial-main', '.cta-element', '.cta-contact-card',
        '.contact-animate', '.contact-header', '.contact-info-item',
        '.hero-stat', '.scroll-section', '.detail-section',
      ].join(',');
      gsap.set(sel, { clearProps: 'opacity,transform,filter' });
      ScrollTrigger.refresh();
    }, 1500);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(safety);
      window.removeEventListener('load', refresh);
    };
  }, []);

  return (
    <BrowserRouter>
      <AuthProvider>
        <ContentProvider>
          <ServiceSelectionProvider>
            <Toaster
              position="top-right"
              toastOptions={{
                style: {
                  background: '#1e3a5f',
                  color: '#fff',
                  border: '1px solid rgba(255,255,255,0.1)',
                },
                success: { iconTheme: { primary: '#2563eb', secondary: '#fff' } },
                error: { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
              }}
            />
            <Routes>
              {/* Public */}
              <Route path="/" element={<Home />} />
              <Route path="/services" element={<Services />} />
              <Route path="/services/:id" element={<ServiceDetail />} />
              <Route path="/contact" element={<Contact />} />

              {/* Admin */}
              <Route path="/admin/login" element={<AdminLogin />} />
              <Route
                path="/admin"
                element={
                  <ProtectedRoute>
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/services"
                element={
                  <ProtectedRoute>
                    <AdminServices />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/services/new"
                element={
                  <ProtectedRoute>
                    <AdminServiceForm />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/services/edit/:id"
                element={
                  <ProtectedRoute>
                    <AdminServiceForm />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/inquiries"
                element={
                  <ProtectedRoute>
                    <AdminInquiries />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/content"
                element={
                  <ProtectedRoute>
                    <AdminContent />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/management"
                element={
                  <ProtectedRoute>
                    <AdminManagement />
                  </ProtectedRoute>
                }
              />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </ServiceSelectionProvider>
        </ContentProvider>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
