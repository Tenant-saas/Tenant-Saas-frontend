import { Navigate, Route, Routes } from 'react-router-dom';
import { superAdminRoutes } from '../../panels/super-admin/routes.jsx';
import { businessAdminRoutes } from '../../panels/business-admin/routes.jsx';
import { cashierRoutes } from '../../panels/cashier/routes.jsx';
import { sharedAccountRoutes } from '../../panels/shared-account/routes.jsx';
import LoginPage from '../pages/LoginPage.jsx';
import RequireAuth from './RequireAuth.jsx';

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<LoginPage />} />
      <Route element={<RequireAuth />}>
        {superAdminRoutes}
        {businessAdminRoutes}
        {cashierRoutes}
        {sharedAccountRoutes}
      </Route>
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}
