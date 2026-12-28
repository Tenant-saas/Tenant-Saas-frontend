import { Navigate, Route, Routes } from 'react-router-dom';
import { superAdminRoutes } from '../../panels/super-admin/routes.jsx';
import { businessAdminRoutes } from '../../panels/business-admin/routes.jsx';
import { cashierRoutes } from '../../panels/cashier/routes.jsx';
import { sharedAccountRoutes } from '../../panels/shared-account/routes.jsx';
import AcceptInvitationPage from '../pages/AcceptInvitationPage.jsx';
import ForgotPasswordPage from '../pages/ForgotPasswordPage.jsx';
import LoginPage from '../pages/LoginPage.jsx';
import ResetPasswordPage from '../pages/ResetPasswordPage.jsx';
import RequireAuth from './RequireAuth.jsx';
import RequirePlatformAdmin from './RequirePlatformAdmin.jsx';

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />
      <Route path="/accept-invitation" element={<AcceptInvitationPage />} />
      <Route element={<RequireAuth />}>
        <Route element={<RequirePlatformAdmin />}>{superAdminRoutes}</Route>
        {businessAdminRoutes}
        {cashierRoutes}
        {sharedAccountRoutes}
      </Route>
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}
