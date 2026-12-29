import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from '@/auth/AuthContext';
import { ProtectedRoute } from '@/auth/ProtectedRoute';
import { PublicOnlyRoute } from '@/auth/PublicOnlyRoute';
import { ToastProvider } from '@/hooks/useToast';
import { CompareProvider } from '@/hooks/useCompare';
import { ScrollToTop } from '@/components/layout/ScrollToTop';
import { MainLayout } from '@/layouts/MainLayout';
import { FullScreenLoader } from '@/components/ui/Spinner';

// Auth pages
import { LoginPage } from '@/pages/auth/LoginPage';
import { SignupPage } from '@/pages/auth/SignupPage';
import { ForgotPasswordPage } from '@/pages/auth/ForgotPasswordPage';
import { ResetPasswordPage } from '@/pages/auth/ResetPasswordPage';
import { AuthCallbackPage } from '@/pages/auth/AuthCallbackPage';

// Private showroom pages
import { HomePage } from '@/pages/HomePage';
import { ExploreCarsPage } from '@/pages/ExploreCarsPage';
import { VehicleDetailsPage } from '@/pages/VehicleDetailsPage';
import { NewArrivalsPage } from '@/pages/NewArrivalsPage';
import { OffersPage } from '@/pages/OffersPage';
import { ServicesPage } from '@/pages/ServicesPage';
import { AboutPage } from '@/pages/AboutPage';
import { ContactPage } from '@/pages/ContactPage';
import { TestDrivePage } from '@/pages/TestDrivePage';
import { AccountPage } from '@/pages/AccountPage';
import { NotFoundPage } from '@/pages/NotFoundPage';

function RootRedirect() {
  const { user, loading } = useAuth();
  if (loading) {
    return <FullScreenLoader label="Opening AutoVogue..." />;
  }
  return <Navigate to={user ? '/home' : '/login'} replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <CompareProvider>
            <ScrollToTop />
            <Routes>
              {/* First page visitors see is always the Login Page (unless already signed in) */}
              <Route path="/" element={<RootRedirect />} />

              {/* Public auth routes */}
              <Route element={<PublicOnlyRoute />}>
                <Route path="/login" element={<LoginPage />} />
                <Route path="/signup" element={<SignupPage />} />
                <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              </Route>

              {/* OAuth & email verification callback route */}
              <Route path="/auth/callback" element={<AuthCallbackPage />} />

              {/* Password reset recovery route (requires active recovery/user session) */}
              <Route path="/reset-password" element={<ResetPasswordPage />} />

              {/* Protected private showroom routes */}
              <Route element={<ProtectedRoute />}>
                <Route element={<MainLayout />}>
                  <Route path="/home" element={<HomePage />} />
                  <Route path="/cars" element={<ExploreCarsPage />} />
                  <Route path="/cars/:slug" element={<VehicleDetailsPage />} />
                  <Route path="/new-arrivals" element={<NewArrivalsPage />} />
                  <Route path="/offers" element={<OffersPage />} />
                  <Route path="/services" element={<ServicesPage />} />
                  <Route path="/about" element={<AboutPage />} />
                  <Route path="/contact" element={<ContactPage />} />
                  <Route path="/test-drive" element={<TestDrivePage />} />
                  <Route path="/account" element={<AccountPage />} />
                  <Route path="*" element={<NotFoundPage />} />
                </Route>
              </Route>

              {/* Fallback for any unknown unauthenticated path */}
              <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
          </CompareProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
