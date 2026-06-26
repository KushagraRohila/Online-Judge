import React, { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { ProtectedRoute, PublicRoute } from './RouteGuards';
import { MainLayout } from '../layouts/MainLayout';
import { Loader2 } from 'lucide-react';

// Lazy load page components for route-based code splitting
const Login = lazy(() => import('../pages/Login'));
const Register = lazy(() => import('../pages/Register'));
const Problems = lazy(() => import('../pages/Problems'));
const ProblemDetails = lazy(() => import('../pages/ProblemDetails'));
const Submissions = lazy(() => import('../pages/Submissions'));
const SubmissionDetails = lazy(() => import('../pages/SubmissionDetails'));
const Profile = lazy(() => import('../pages/Profile'));
const Admin = lazy(() => import('../pages/Admin'));

const LoadingFallback = () => (
  <div className="flex h-[50vh] items-center justify-center bg-background text-foreground">
    <Loader2 className="h-8 w-8 animate-spin text-primary" />
  </div>
);

export const AppRoutes: React.FC = () => {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <Routes>
        {/* Public authentication routes */}
        <Route
          path="/login"
          element={
            <PublicRoute>
              <Login />
            </PublicRoute>
          }
        />
        <Route
          path="/register"
          element={
            <PublicRoute>
              <Register />
            </PublicRoute>
          }
        />

        {/* Protected Dashboard core routes */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <MainLayout />
            </ProtectedRoute>
          }
        >
          {/* Default redirect to problems list */}
          <Route index element={<Navigate to="/problems" replace />} />
          
          <Route path="problems" element={<Problems />} />
          <Route path="problems/:id" element={<ProblemDetails />} />
          <Route path="submissions" element={<Submissions />} />
          <Route path="submissions/:id" element={<SubmissionDetails />} />
          <Route path="profile" element={<Profile />} />
          <Route path="admin" element={<Admin />} />
        </Route>

        {/* Catch-all fallback redirect */}
        <Route path="*" element={<Navigate to="/problems" replace />} />
      </Routes>
    </Suspense>
  );
};
export default AppRoutes;
