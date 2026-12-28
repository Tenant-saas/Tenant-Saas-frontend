import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import PageHeader from '../../../shared/components/PageHeader.jsx';
import Tabs from '../../../shared/components/Tabs.jsx';
import WorkflowBanner from '../../../shared/components/WorkflowBanner.jsx';
import { findTabPath, getScreenByPath } from '../../../shared/utils/screens.js';
import SuperAdminBusinessTypeEditor from '../views/SuperAdminBusinessTypeEditor.jsx';
import SuperAdminModuleEditor from '../views/SuperAdminModuleEditor.jsx';
import SuperAdminTenantEditor from '../views/SuperAdminTenantEditor.jsx';
import SuperAdminDashboardView from '../views/SuperAdminDashboardView.jsx';
import SuperAdminDetailView from '../views/SuperAdminDetailView.jsx';
import SuperAdminModuleDetail from '../views/SuperAdminModuleDetail.jsx';
import SuperAdminTenantDetail from '../views/SuperAdminTenantDetail.jsx';
import SuperAdminFeedView from '../views/SuperAdminFeedView.jsx';
import SuperAdminFormView from '../views/SuperAdminFormView.jsx';
import SuperAdminPlansView from '../views/SuperAdminPlansView.jsx';
import SuperAdminTableView from '../views/SuperAdminTableView.jsx';

function resolveView(screen) {
  if (screen.view === 'dashboard') return <SuperAdminDashboardView screen={screen} />;
  if (screen.view === 'plans') return <SuperAdminPlansView />;
  if (screen.view === 'feed') return <SuperAdminFeedView screen={screen} />;
  if (screen.view === 'table') return <SuperAdminTableView screen={screen} />;
  if (screen.view === 'form') return <SuperAdminFormView screen={screen} />;
  if (screen.view === 'business-type-editor') return <SuperAdminBusinessTypeEditor screen={screen} />;
  if (screen.view === 'module-editor') return <SuperAdminModuleEditor screen={screen} />;
  if (screen.view === 'tenant-editor') return <SuperAdminTenantEditor screen={screen} />;
  if (screen.view === 'detail' && screen.data === 'tenants') return <SuperAdminTenantDetail />;
  if (screen.view === 'detail' && screen.data === 'modules') return <SuperAdminModuleDetail />;
  return <SuperAdminDetailView screen={screen} />;
}

export default function SuperAdminScreenPage({ fallback }) {
  const location = useLocation();
  const navigate = useNavigate();
  const screen = getScreenByPath(location.pathname);
  if (!screen) return <Navigate to={fallback} replace />;

  const tabItems = (screen.tabs || [])
    .map((label) => ({ label, to: findTabPath(screen, label) }))
    .filter((item) => item.to);

  return (
    <div className="space-y-5">
      <PageHeader
        title={screen.heading}
        subtitle={screen.subtitle}
        cta={screen.cta}
        onCta={() => navigate(screen.ctaTo)}
      />
      {tabItems.length ? <Tabs items={tabItems} fallbackTo={screen.hideFromTabs ? screen.ctaTo : screen.listTo} /> : null}
      <div key={screen.id}>{resolveView(screen)}</div>
      <WorkflowBanner workflow={screen.workflow} constraint={screen.constraint} flowStep={screen.flowStep} />
    </div>
  );
}
