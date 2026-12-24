import { useSearchParams } from 'react-router-dom';
import DashboardCard from '../DashboardCard.jsx';
import { getCollection } from '../../mock-data/index.js';

export default function DetailView({ screen }) {
  const [params] = useSearchParams();
  const records = getCollection(screen.data);
  const recordId = params.get('id');
  const record = records.find((item) => String(item.id ?? item.name) === String(recordId)) || records[0] || {};
  const facts = Object.entries(record)
    .filter(([key]) => key !== 'id')
    .map(([label, value]) => ({ label, value: String(value) }));

  return (
    <DashboardCard title={record.name || screen.screen}>
      <dl className="grid gap-4 md:grid-cols-2">
        {facts.map((fact) => (
          <div key={fact.label} className="rounded-xl bg-canvas px-4 py-3">
            <dt className="text-xs uppercase tracking-wide text-muted">{fact.label}</dt>
            <dd className="mt-1 text-sm font-medium text-ink">{fact.value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 text-xs text-muted">Demonstration record from project mock data.</p>
    </DashboardCard>
  );
}
