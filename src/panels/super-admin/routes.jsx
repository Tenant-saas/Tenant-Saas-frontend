import { Navigate, Route } from 'react-router-dom';
import SuperAdminLayout from './layout/SuperAdminLayout.jsx';
import PlatformDashboardOverview from './pages/PlatformDashboardOverview.jsx';
import SuperAdminModulePage from './pages/SuperAdminModulePage.jsx';
import { getScreensByPanel } from '../../shared/utils/screens.js';

const screens = getScreensByPanel('super-admin');

export const superAdminRoutes = (
  <Route path="/super-admin" element={<SuperAdminLayout />}>
    <Route index element={<Navigate to="dashboard" replace />} />
    <Route path="dashboard" element={<Navigate to="/super-admin/platform-dashboard/overview" replace />} />
    <Route path="tenants" element={<Navigate to="/super-admin/tenant-management/tenant-list" replace />} />
    <Route path="subscription-plans" element={<Navigate to="/super-admin/subscription-plans/plan-list" replace />} />
    <Route path="platform-dashboard/overview" element={<PlatformDashboardOverview />} />
    {screens
      .filter((screen) => screen.path !== '/super-admin/platform-dashboard/overview')
      .map((screen) => (
        <Route
          key={screen.id}
          path={screen.path.replace('/super-admin/', '')}
          element={<SuperAdminModulePage />}
        />
      ))}
  </Route>
);
