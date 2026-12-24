import { getCollection } from '../../mock-data/index.js';
import Notification from '../Notification.jsx';
import DashboardCard from '../DashboardCard.jsx';

export default function FeedView({ screen }) {
  const items = getCollection(screen.data).map((item, index) => ({
    id: item.id || index,
    title: item.title || item.name,
    time: item.time || item.updated || 'Demo',
    unread: Boolean(item.unread),
  }));

  return (
    <DashboardCard title={screen.screen}>
      <div className="space-y-3">
        {items.map((item) => (
          <Notification key={item.id} {...item} />
        ))}
      </div>
    </DashboardCard>
  );
}
