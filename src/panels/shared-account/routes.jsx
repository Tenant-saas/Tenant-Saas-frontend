import { Navigate, Route } from 'react-router-dom';
import SharedAccountLayout from './layout/SharedAccountLayout.jsx';
import SharedAccountModulePage from './pages/SharedAccountModulePage.jsx';
import { getScreensByPanel } from '../../shared/utils/screens.js';

const screens = getScreensByPanel('shared-account');

export const sharedAccountRoutes = (
  <Route path="/shared-account" element={<SharedAccountLayout />}>
    <Route index element={<Navigate to="dashboard" replace />} />
    <Route path="dashboard" element={<Navigate to="/shared-account/notifications-and-live-updates/notification-center" replace />} />
    <Route path="profile" element={<Navigate to="/shared-account/profile-sessions-and-preferences/profile" replace />} />
    {screens.map((screen) => (
      <Route
        key={screen.id}
        path={screen.path.replace('/shared-account/', '')}
        element={<SharedAccountModulePage />}
      />
    ))}
  </Route>
);
