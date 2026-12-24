import DashboardCard from '../DashboardCard.jsx';
import { products } from '../../mock-data/index.js';

export default function ReceiptView() {
  const lines = products.slice(0, 3);
  const total = lines.reduce((sum, item) => sum + item.price, 0);
  return (
    <DashboardCard title="Receipt" className="max-w-xl">
      <p className="text-sm text-muted">Noor Trading · Riyadh Central · Demo receipt</p>
      <div className="mt-4 space-y-3">
        {lines.map((item) => (
          <div key={item.id} className="flex justify-between text-sm">
            <span>{item.name}</span>
            <span>SAR {item.price}</span>
          </div>
        ))}
      </div>
      <div className="mt-4 flex justify-between border-t border-line pt-4 font-semibold">
        <span>Total</span>
        <span>SAR {total}</span>
      </div>
    </DashboardCard>
  );
}
