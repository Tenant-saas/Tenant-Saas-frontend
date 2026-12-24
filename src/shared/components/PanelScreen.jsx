import { Navigate, useLocation } from 'react-router-dom';
import ScreenPage from './screens/ScreenPage.jsx';
import { getScreenByPath } from '../utils/screens.js';

export default function PanelScreen({ fallback }) {
  const location = useLocation();
  const screen = getScreenByPath(location.pathname);
  if (!screen) return <Navigate to={fallback} replace />;
  return <ScreenPage screen={screen} />;
}
