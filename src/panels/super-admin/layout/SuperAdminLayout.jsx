import PanelShell from '../../../shared/components/PanelShell.jsx';
import { SUPER_ADMIN_NAV } from '../../../shared/constants/navigation.js';

export default function SuperAdminLayout() {
  return <PanelShell panelId="super-admin" groups={SUPER_ADMIN_NAV} />;
}
