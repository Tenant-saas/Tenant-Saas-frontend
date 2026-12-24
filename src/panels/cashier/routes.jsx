import { Navigate, Route } from 'react-router-dom';
import CashierLayout from './layout/CashierLayout.jsx';
import CashierDashboard from './pages/CashierDashboard.jsx';
import CashierModulePage from './pages/CashierModulePage.jsx';
import { getScreensByPanel } from '../../shared/utils/screens.js';

const screens = getScreensByPanel('cashier');

export const cashierRoutes = (
  <Route path="/cashier" element={<CashierLayout />}>
    <Route index element={<Navigate to="dashboard" replace />} />
    <Route path="dashboard" element={<Navigate to="/cashier/cashier-dashboard/my-shift" replace />} />
    <Route path="transactions" element={<Navigate to="/cashier/point-of-sale/receipt" replace />} />
    <Route path="cashier-dashboard/my-shift" element={<CashierDashboard />} />
    {screens
      .filter((screen) => screen.path !== '/cashier/cashier-dashboard/my-shift')
      .map((screen) => (
        <Route key={screen.id} path={screen.path.replace('/cashier/', '')} element={<CashierModulePage />} />
      ))}
  </Route>
);
