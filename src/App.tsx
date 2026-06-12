import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { useStore } from '@/store/useStore';
import Layout from '@/components/layout/Layout';
import Login from '@/pages/Login';
import Dashboard from '@/pages/Dashboard';
import FactoryDetail from '@/pages/FactoryDetail';
import AlertCenter from '@/pages/AlertCenter';
import AlertDetail from '@/pages/AlertDetail';
import PlanManagement from '@/pages/PlanManagement';
import Reports from '@/pages/Reports';
import ReportDetail from '@/pages/ReportDetail';
import Factories from '@/pages/Factories';
import Settings from '@/pages/Settings';
import type { UserRole } from '@/types';

interface PrivateRouteProps {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
}

const PrivateRoute: React.FC<PrivateRouteProps> = ({ children, allowedRoles }) => {
  const { user } = useStore();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
};

export default function App() {
  return (
    <Router>
      <AnimatePresence mode="wait">
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<Navigate to="/dashboard" replace />} />

          <Route element={<Layout />}>
            <Route
              path="/dashboard"
              element={
                <PrivateRoute>
                  <Dashboard />
                </PrivateRoute>
              }
            />

            <Route
              path="/factories"
              element={
                <PrivateRoute>
                  <Factories />
                </PrivateRoute>
              }
            />

            <Route
              path="/factory/:id"
              element={
                <PrivateRoute>
                  <FactoryDetail />
                </PrivateRoute>
              }
            />

            <Route
              path="/alerts"
              element={
                <PrivateRoute>
                  <AlertCenter />
                </PrivateRoute>
              }
            />

            <Route
              path="/alerts/:id"
              element={
                <PrivateRoute allowedRoles={['group', 'region', 'factory', 'shiftSupervisor', 'epa']}>
                  <AlertDetail />
                </PrivateRoute>
              }
            />

            <Route
              path="/plan"
              element={
                <PrivateRoute allowedRoles={['group', 'region', 'factory']}>
                  <PlanManagement />
                </PrivateRoute>
              }
            />

            <Route
              path="/reports"
              element={
                <PrivateRoute>
                  <Reports />
                </PrivateRoute>
              }
            />

            <Route
              path="/reports/:id"
              element={
                <PrivateRoute>
                  <ReportDetail />
                </PrivateRoute>
              }
            />

            <Route
              path="/settings"
              element={
                <PrivateRoute allowedRoles={['group']}>
                  <Settings />
                </PrivateRoute>
              }
            />
          </Route>

          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </AnimatePresence>
    </Router>
  );
}
