import { Link } from 'react-router-dom';
import { plans } from '../../mock-data/index.js';
import StatusBadge from '../StatusBadge.jsx';

export default function PlansView() {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {plans.map((plan) => (
        <article key={plan.name} className="rounded-2xl border border-line bg-white p-5">
          <StatusBadge>Published</StatusBadge>
          <h3 className="mt-4 text-2xl font-semibold text-ink">{plan.name}</h3>
          <p className="mt-1 text-sm text-muted">{plan.price}</p>
          <dl className="mt-6 space-y-3 text-sm">
            {[
              ['Users', plan.users],
              ['Branches', plan.branches],
              ['Storage', plan.storage],
              ['Support', plan.support],
            ].map(([label, value]) => (
              <div key={label} className="flex justify-between">
                <dt className="text-muted">{label}</dt>
                <dd className="font-medium text-ink">{value}</dd>
              </div>
            ))}
          </dl>
          <Link to="/super-admin/subscription-plans/create-edit" className="mt-6 inline-flex text-sm font-semibold text-brand">
            Edit plan →
          </Link>
        </article>
      ))}
    </div>
  );
}
