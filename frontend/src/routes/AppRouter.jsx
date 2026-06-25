import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthLayout } from '../layouts/AuthLayout';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { ProtectedRoute } from './ProtectedRoute';
import { RoleRoute } from './RoleRoute';

// Pages
import { Login } from '../pages/Login';
import { Dashboard } from '../pages/Dashboard';
import { Attendance } from '../pages/Attendance';
import { AttendanceHistory } from '../pages/AttendanceHistory';
import { CorrectionRequests } from '../pages/CorrectionRequests';
import { UserManagement } from '../pages/UserManagement';
import { AttendanceRules } from '../pages/AttendanceRules';
import { AuditLogs } from '../pages/AuditLogs';

export const AppRouter = () => {
  return (
    <Routes>
      {/* Public/Auth Routes */}
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<Login />} />
      </Route>

      {/* Protected Dashboard Routes */}
      <Route
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        
        {/* All authenticated users */}
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/history" element={<AttendanceHistory />} />
        <Route path="/corrections" element={<CorrectionRequests />} />

        {/* Employee only */}
        <Route
          path="/attendance"
          element={
            <RoleRoute allowedRoles={['employee']}>
              <Attendance />
            </RoleRoute>
          }
        />

        {/* Admin and HR */}
        <Route
          path="/users"
          element={
            <RoleRoute allowedRoles={['admin', 'hr']}>
              <UserManagement />
            </RoleRoute>
          }
        />

        {/* Admin only */}
        <Route
          path="/rules"
          element={
            <RoleRoute allowedRoles={['admin']}>
              <AttendanceRules />
            </RoleRoute>
          }
        />
        <Route
          path="/audit-logs"
          element={
            <RoleRoute allowedRoles={['admin']}>
              <AuditLogs />
            </RoleRoute>
          }
        />
      </Route>

      {/* Catch all */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
};
