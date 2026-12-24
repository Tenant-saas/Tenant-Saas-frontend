import PanelShell from '../../../shared/components/PanelShell.jsx';
import { BUSINESS_ADMIN_NAV } from '../../../shared/constants/navigation.js';

export default function BusinessAdminLayout() {
  return <PanelShell panelId="business-admin" groups={BUSINESS_ADMIN_NAV} />;
}
