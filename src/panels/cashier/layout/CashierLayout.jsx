import PanelShell from '../../../shared/components/PanelShell.jsx';
import { CASHIER_NAV } from '../../../shared/constants/navigation.js';

export default function CashierLayout() {
  return <PanelShell panelId="cashier" groups={CASHIER_NAV} />;
}
