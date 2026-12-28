import DashboardCard from '../../../shared/components/DashboardCard.jsx';
import { unavailableMessage } from '../utils/mapPlatformRows.js';

export default function SuperAdminFeedView({ screen }) {
  return (
    <DashboardCard title={screen.screen}>
      <p className="text-sm text-muted">{unavailableMessage(screen)}</p>
    </DashboardCard>
  );
}
