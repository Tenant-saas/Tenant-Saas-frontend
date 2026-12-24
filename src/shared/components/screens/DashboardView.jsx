import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { buttonClass } from '../Button.jsx';
import DashboardCard from '../DashboardCard.jsx';
import DataTable from '../DataTable.jsx';
import Icon from '../Icon.jsx';
import LineChart from '../LineChart.jsx';
import StatCard from '../StatCard.jsx';
import { businessDashboard, cashierDashboard, platformDashboard } from '../../mock-data/index.js';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function Spark({ color = '#4654d9' }) {
  return (
    <svg viewBox="0 0 72 28" className="h-8 w-[72px]" aria-hidden="true">
      <path d="M2 20 L14 16 L26 18 L38 10 L50 12 L70 4 L70 28 L2 28 Z" fill={color} opacity="0.08" />
      <polyline fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" points="2,20 14,16 26,18 38,10 50,12 70,4" />
    </svg>
  );
}

const RECEIPT_COLUMNS = [
  { key: 'id', label: 'Receipt' },
  { key: 'tender', label: 'Tender' },
  { key: 'amount', label: 'Amount' },
];

export default function DashboardView({ screen }) {
  const navigate = useNavigate();

  if (screen.dashboard === 'platform') {
    return (
      <div className="space-y-5">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {platformDashboard.stats.map((stat) => (
            <StatCard key={stat.label} {...stat} spark={<Spark color={stat.tone === 'warning' ? '#a75b0e' : '#4654d9'} />} />
          ))}
        </div>
        <div className="grid gap-4 xl:grid-cols-[1.6fr_0.9fr]">
          <DashboardCard title="Revenue performance" action={<span className="text-sm font-medium text-brand">2026</span>}>
            <p className="mb-3 text-sm text-muted">Monthly recurring revenue / USD</p>
            <LineChart series={platformDashboard.revenueSeries} labels={MONTHS} primaryLabel="Revenue" />
          </DashboardCard>
          <DashboardCard title="Needs attention">
            <div className="space-y-3">
              {platformDashboard.attention.map((item) => (
                <Link key={item.label} to={item.to} className="flex items-center justify-between rounded-xl px-1 py-2 hover:bg-canvas">
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-semibold text-brand">{item.count}</span>
                    <span className="text-sm text-ink">{item.label}</span>
                  </div>
                  <Icon name="chevron" className="h-4 w-4 text-muted" />
                </Link>
              ))}
            </div>
          </DashboardCard>
        </div>
      </div>
    );
  }

  if (screen.dashboard === 'business') {
    return (
      <div className="space-y-5">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {businessDashboard.stats.map((stat) => (
            <StatCard key={stat.label} {...stat} spark={<Spark />} />
          ))}
        </div>
        <div className="grid gap-4 xl:grid-cols-[1.6fr_0.9fr]">
          <DashboardCard title="Sales and collections" action={<span className="text-sm text-muted">2026 / SAR</span>}>
            <LineChart
              series={businessDashboard.salesSeries}
              secondary={businessDashboard.collectionSeries}
              labels={MONTHS}
              primaryLabel="Sales"
              secondaryLabel="Payments received"
            />
          </DashboardCard>
          <DashboardCard title="December expenses">
            <div className="space-y-5">
              {businessDashboard.expenses.map((item) => (
                <div key={item.label}>
                  <div className="mb-2 flex justify-between text-sm">
                    <span>{item.label}</span>
                    <span className="text-muted">{item.value}</span>
                  </div>
                  <div className="h-2 rounded-full bg-canvas">
                    <div className="h-2 rounded-full" style={{ width: item.width, background: item.color }} />
                  </div>
                </div>
              ))}
            </div>
          </DashboardCard>
        </div>
      </div>
    );
  }

  if (screen.dashboard === 'cashier') {
    return (
      <div className="space-y-5">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {cashierDashboard.stats.map((stat) => (
            <StatCard key={stat.label} {...stat} />
          ))}
        </div>
        <div className="grid gap-4 xl:grid-cols-[1.5fr_0.8fr]">
          <DashboardCard title="Latest receipts" action={<span className="text-sm text-brand">5 records</span>}>
            <DataTable
              label="Latest receipts"
              columns={RECEIPT_COLUMNS}
              rows={cashierDashboard.receipts}
              onRowClick={() => navigate('/cashier/point-of-sale/receipt')}
            />
          </DashboardCard>
          <DashboardCard title="Quick actions">
            <div className="space-y-3">
              <Link to="/cashier/point-of-sale/product-search" className={buttonClass('primary', 'w-full')}>
                Find a product
                <ArrowRight className="h-4 w-4" strokeWidth={2.2} aria-hidden="true" />
              </Link>
              {[
                ['Review cart', '/cashier/point-of-sale/cart'],
                ['Take payment', '/cashier/point-of-sale/payment'],
                ['Find customer', '/cashier/customers/customer-list'],
                ['Close register', '/cashier/point-of-sale/register-closing'],
              ].map(([label, to]) => (
                <Link key={to} to={to} className={buttonClass('secondary', 'w-full')}>
                  {label}
                  <ArrowRight className="h-4 w-4" strokeWidth={2.2} aria-hidden="true" />
                </Link>
              ))}
            </div>
          </DashboardCard>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Services" value="Online" hint="Demo status" icon="pulse" />
        <StatCard label="Queues" value="3" hint="Mock jobs" icon="layers" />
        <StatCard label="Storage" value="68%" hint="Demo usage" icon="database" />
        <StatCard label="Alerts" value="2" hint="Review now" tone="warning" icon="bell" />
      </div>
      <DashboardCard title={screen.screen}>
        <LineChart series={platformDashboard.revenueSeries} labels={MONTHS} primaryLabel="Trend" />
      </DashboardCard>
    </div>
  );
}
