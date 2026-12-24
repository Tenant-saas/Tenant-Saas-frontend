import PanelShell from '../../../shared/components/PanelShell.jsx';
import { SHARED_ACCOUNT_NAV } from '../../../shared/constants/navigation.js';

export default function SharedAccountLayout() {
  return <PanelShell panelId="shared-account" groups={SHARED_ACCOUNT_NAV} />;
}
