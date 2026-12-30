import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from '@/auth/AuthContext';
import { ProtectedRoute } from '@/auth/ProtectedRoute';
import { PublicOnlyRoute } from '@/auth/PublicOnlyRoute';
import { ToastProvider } from '@/hooks/useToast';
import { CompareProvider } from '@/hooks/useCompare';
import { SiteSettingsProvider } from '@/hooks/useSiteSettings';
import { ScrollToTop } from '@/components/layout/ScrollToTop';
import { MainLayout } from '@/layouts/MainLayout';
import { FullScreenLoader } from '@/components/ui/Spinner';

// Route-level code splitting for faster initial load
const LoginPage = lazy(() => import('@/pages/auth/LoginPage').then((m) => ({ default: m.LoginPage })));
const SignupPage = lazy(() => import('@/pages/auth/SignupPage').then((m) => ({ default: m.SignupPage })));
const ForgotPasswordPage = lazy(() => import('@/pages/auth/ForgotPasswordPage').then((m) => ({ default: m.ForgotPasswordPage })));
const ResetPasswordPage = lazy(() => import('@/pages/auth/ResetPasswordPage').then((m) => ({ default: m.ResetPasswordPage })));
const AuthCallbackPage = lazy(() => import('@/pages/auth/AuthCallbackPage').then((m) => ({ default: m.AuthCallbackPage })));

const HomePage = lazy(() => import('@/pages/HomePage').then((m) => ({ default: m.HomePage })));
const ExploreCarsPage = lazy(() => import('@/pages/ExploreCarsPage').then((m) => ({ default: m.ExploreCarsPage })));
const VehicleDetailsPage = lazy(() => import('@/pages/VehicleDetailsPage').then((m) => ({ default: m.VehicleDetailsPage })));
const NewArrivalsPage = lazy(() => import('@/pages/NewArrivalsPage').then((m) => ({ default: m.NewArrivalsPage })));
const OffersPage = lazy(() => import('@/pages/OffersPage').then((m) => ({ default: m.OffersPage })));
const ServicesPage = lazy(() => import('@/pages/ServicesPage').then((m) => ({ default: m.ServicesPage })));
const AboutPage = lazy(() => import('@/pages/AboutPage').then((m) => ({ default: m.AboutPage })));
const ContactPage = lazy(() => import('@/pages/ContactPage').then((m) => ({ default: m.ContactPage })));
const TestDrivePage = lazy(() => import('@/pages/TestDrivePage').then((m) => ({ default: m.TestDrivePage })));
const AccountPage = lazy(() => import('@/pages/AccountPage').then((m) => ({ default: m.AccountPage })));
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })));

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
        <SiteSettingsProvider>
          <AuthProvider>
            <CompareProvider>
              <ScrollToTop />
              <Suspense fallback={<FullScreenLoader label="Loading AutoVogue..." />}>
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
              </Suspense>
            </CompareProvider>
          </AuthProvider>
        </SiteSettingsProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
