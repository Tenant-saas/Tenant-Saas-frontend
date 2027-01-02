import { Navigate, Route } from 'react-router-dom';
import BusinessAdminLayout from './layout/BusinessAdminLayout.jsx';
import BusinessDashboardOverview from './pages/BusinessDashboardOverview.jsx';
import BusinessAdminModulePage from './pages/BusinessAdminModulePage.jsx';
import { getScreensByPanel } from '../../shared/utils/screens.js';

const screens = getScreensByPanel('business-admin');

export const businessAdminRoutes = (
  <Route path="/business-admin" element={<BusinessAdminLayout />}>
    <Route index element={<Navigate to="dashboard" replace />} />
    <Route path="dashboard" element={<Navigate to="/business-admin/business-dashboard/overview" replace />} />
    <Route path="settings" element={<Navigate to="/business-admin/business-settings-and-branding/profile" replace />} />
    <Route path="users" element={<Navigate to="/business-admin/users-employees-and-roles/user-list" replace />} />
    <Route path="branches-and-warehouses/branch-list-detail" element={<Navigate to="/business-admin/branches-and-warehouses/branch-list" replace />} />
    <Route path="business-dashboard/overview" element={<BusinessDashboardOverview />} />
    {screens
      .filter((screen) => screen.path !== '/business-admin/business-dashboard/overview')
      .map((screen) => (
        <Route
          key={screen.id}
          path={screen.path.replace('/business-admin/', '')}
          element={<BusinessAdminModulePage />}
        />
      ))}
  </Route>
);
