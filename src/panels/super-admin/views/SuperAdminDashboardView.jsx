import { Link } from 'react-router-dom';
import DashboardCard from '../../../shared/components/DashboardCard.jsx';
import Icon from '../../../shared/components/Icon.jsx';
import LineChart from '../../../shared/components/LineChart.jsx';
import LoadingSpinner from '../../../shared/components/LoadingSpinner.jsx';
import StatCard from '../../../shared/components/StatCard.jsx';
import { countLabel } from '../../../shared/utils/platformRecords.js';
import { useAuditLogs, useBusinessTypes, useModules, useTenants } from '../../../queries/platform/platform.queries.js';
import { unavailableMessage } from '../utils/mapPlatformRows.js';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const EMPTY_SERIES = MONTHS.map(() => 0);

function Spark({ color = '#4654d9' }) {
  return (
    <svg viewBox="0 0 72 28" className="h-8 w-[72px]" aria-hidden="true">
      <path d="M2 20 L14 16 L26 18 L38 10 L50 12 L70 4 L70 28 L2 28 Z" fill={color} opacity="0.08" />
      <polyline fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" points="2,20 14,16 26,18 38,10 50,12 70,4" />
    </svg>
  );
}

export default function SuperAdminDashboardView({ screen }) {
  const tenantsQuery = useTenants({ limit: 50 });
  const typesQuery = useBusinessTypes({ limit: 50 });
  const modulesQuery = useModules({ limit: 50 });
  const auditQuery = useAuditLogs({ limit: 20 });
  const tenants = tenantsQuery.data?.items || [];
  const suspended = tenants.filter((item) => String(item.status || '').toLowerCase() === 'suspended').length;
  const loading = tenantsQuery.isLoading || typesQuery.isLoading || modulesQuery.isLoading;

  if (screen.dashboard === 'platform') {
    const stats = [
      { label: 'Active tenants', value: countLabel(tenants.filter((item) => String(item.status || 'active').toLowerCase() !== 'suspended').length, tenantsQuery.data?.meta), hint: 'From listTenants', icon: 'building' },
      { label: 'Business types', value: countLabel((typesQuery.data?.items || []).length, typesQuery.data?.meta), hint: 'From listBusinessTypes', icon: 'layers' },
      { label: 'Modules', value: countLabel((modulesQuery.data?.items || []).length, modulesQuery.data?.meta), hint: 'From listModules', icon: 'box' },
      { label: 'Suspended tenants', value: String(suspended), hint: suspended ? 'Needs review' : 'None suspended', tone: suspended ? 'warning' : 'success', icon: 'shield' },
    ];
    const attention = [
      { count: String(suspended).padStart(2, '0'), label: 'Suspended tenants', to: '/super-admin/tenant-management/suspension-history' },
      { count: String((auditQuery.data?.items || []).length).padStart(2, '0'), label: 'Recent audit events', to: '/super-admin/audit-logs/audit-list' },
      { count: countLabel((typesQuery.data?.items || []).length, typesQuery.data?.meta).padStart(2, '0'), label: 'Business types', to: '/super-admin/business-types/business-type-list' },
      { count: countLabel((modulesQuery.data?.items || []).length, modulesQuery.data?.meta).padStart(2, '0'), label: 'Catalogue modules', to: '/super-admin/module-management/module-catalogue' },
    ];

    return (
      <div className="space-y-5">
        {loading ? <LoadingSpinner label="Loading platform overview" /> : null}
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => (
            <StatCard key={stat.label} {...stat} spark={<Spark color={stat.tone === 'warning' ? '#a75b0e' : '#4654d9'} />} />
          ))}
        </div>
        <div className="grid gap-4 xl:grid-cols-[1.6fr_0.9fr]">
          <DashboardCard title="Revenue performance" action={<span className="text-sm font-medium text-brand">2026</span>}>
            <p className="mb-3 text-sm text-muted">The platform API does not expose revenue yet.</p>
            <LineChart series={EMPTY_SERIES} labels={MONTHS} primaryLabel="Revenue" />
          </DashboardCard>
          <DashboardCard title="Needs attention">
            <div className="space-y-3">
              {attention.map((item) => (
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

  return (
    <div className="space-y-5">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Services" value="—" hint="No platform method" icon="pulse" />
        <StatCard label="Queues" value="—" hint="No platform method" icon="layers" />
        <StatCard label="Storage" value="—" hint="No platform method" icon="database" />
        <StatCard label="Alerts" value="—" hint="No platform method" tone="warning" icon="bell" />
      </div>
      <DashboardCard title={screen.screen}>
        <p className="mb-3 text-sm text-muted">{unavailableMessage(screen)}</p>
        <LineChart series={EMPTY_SERIES} labels={MONTHS} primaryLabel="Trend" />
      </DashboardCard>
    </div>
  );
}
