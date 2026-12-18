import { Navigate, Route, Routes, Outlet, useLocation } from 'react-router-dom';
import { lazy, Suspense, useEffect } from 'react';
import { AuthProvider, useAuth } from '../features/auth/AuthContext';
import { CreatorProvider, useCreator } from '../features/creator/CreatorContext';
import { BookingProvider } from '../features/bookings/BookingContext';
import Dashboard from '../features/dashboard/Dashboard';
import LoadingSpinner, { SpinnerOverlay } from '../components/LoadingSpinner';
import LoginPage from '../pages/LoginPage';
const OnboardingPage = lazy(() => import('../pages/OnboardingPage'));
const BookingsPage = lazy(() => import('../pages/BookingsPage'));
const AvailabilityPage = lazy(() => import('../pages/AvailabilityPage'));
const HomePage = lazy(() => import('../pages/HomePage'));
const CallPage = lazy(() => import('../pages/CallPage'));
const BookingPreview = lazy(() => import('../pages/BookingPreview'));

function SignedIn() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return (
    <CreatorProvider key={user.id || user.email}>
      <Outlet />
    </CreatorProvider>
  );
}

function SignOut() {
  const { logout } = useAuth();
  useEffect(() => {
    logout();
  }, [logout]);
  return null;
}

function Ready() {
  const { profile, website } = useCreator();
  if (!profile) return <Navigate to="/onboarding/profile" replace />;
  if (!website) return <Navigate to="/onboarding/website" replace />;
  return (
    <BookingProvider>
      <Outlet />
    </BookingProvider>
  );
}

function AppRoutes() {
  const { user } = useAuth();
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return (
    <Routes>
      {['/', '/login', '/forgot-password'].map((path) => (
        <Route
          key={path}
          path={path}
          element={user ? <Navigate to="/dashboard" replace /> : <LoginPage />}
        />
      ))}
      <Route element={<SignedIn />}>
        <Route path="/logout" element={<SignOut />} />
        <Route
          path="/onboarding"
          element={<Navigate to="/onboarding/profile" replace />}
        />
        <Route path="/onboarding/profile" element={<OnboardingPage />} />
        <Route path="/onboarding/website" element={<OnboardingPage />} />
        <Route element={<Ready />}>
          <Route
            path="/bookings"
            element={<Navigate to="/dashboard/bookings" replace />}
          />
          <Route path="/dashboard" element={<Dashboard />}>
            <Route index element={<HomePage />} />
            <Route path="bookings">
              <Route index element={<BookingsPage />} />
              <Route path="setup" element={<BookingsPage />} />
              <Route path="history" element={<BookingsPage history />} />
              <Route path="availability" element={<AvailabilityPage />} />
              <Route path="pricing" element={<AvailabilityPage />} />
            </Route>
          </Route>
          <Route path="/book/:username" element={<BookingPreview />} />
          <Route path="/calls/:id/lobby" element={<CallPage lobby />} />
          <Route path="/calls/:id" element={<CallPage />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Suspense fallback={<SpinnerOverlay />}>
        <AppRoutes />
        <LoadingSpinner />
      </Suspense>
    </AuthProvider>
  );
}
