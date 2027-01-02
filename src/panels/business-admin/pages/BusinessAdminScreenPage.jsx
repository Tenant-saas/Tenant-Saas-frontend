import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import PageHeader from '../../../shared/components/PageHeader.jsx';
import Tabs from '../../../shared/components/Tabs.jsx';
import WorkflowBanner from '../../../shared/components/WorkflowBanner.jsx';
import AuthView from '../../../shared/components/screens/AuthView.jsx';
import BoardView from '../../../shared/components/screens/BoardView.jsx';
import BusinessTypeEditorView from '../../../shared/components/screens/BusinessTypeEditorView.jsx';
import DashboardView from '../../../shared/components/screens/DashboardView.jsx';
import DetailView from '../../../shared/components/screens/DetailView.jsx';
import EntryEditorView from '../../../shared/components/screens/EntryEditorView.jsx';
import FeedView from '../../../shared/components/screens/FeedView.jsx';
import FormView from '../../../shared/components/screens/FormView.jsx';
import PlansView from '../../../shared/components/screens/PlansView.jsx';
import PosView from '../../../shared/components/screens/PosView.jsx';
import ReceiptView from '../../../shared/components/screens/ReceiptView.jsx';
import ReportView from '../../../shared/components/screens/ReportView.jsx';
import TableView from '../../../shared/components/screens/TableView.jsx';
import VoucherFormView from '../../../shared/components/screens/VoucherFormView.jsx';
import VoucherHistoryView from '../../../shared/components/screens/VoucherHistoryView.jsx';
import { findTabPath, getScreenByPath } from '../../../shared/utils/screens.js';
import { isLiveTenantScreen } from '../utils/mapTenantRows.js';
import TenantBranchEditor from '../views/TenantBranchEditor.jsx';
import TenantDetailView from '../views/TenantDetailView.jsx';
import TenantFormView from '../views/TenantFormView.jsx';
import TenantMembershipEditor from '../views/TenantMembershipEditor.jsx';
import TenantRoleEditor from '../views/TenantRoleEditor.jsx';
import TenantSettingsView from '../views/TenantSettingsView.jsx';
import TenantTableView from '../views/TenantTableView.jsx';

function resolveMockView(screen) {
  if (screen.view === 'auth') return <AuthView screen={screen} />;
  if (screen.view === 'dashboard') return <DashboardView screen={screen} />;
  if (screen.view === 'plans') return <PlansView />;
  if (screen.view === 'pos') return <PosView screen={screen} />;
  if (screen.view === 'receipt') return <ReceiptView />;
  if (screen.view === 'board') return <BoardView />;
  if (screen.view === 'feed') return <FeedView screen={screen} />;
  if (screen.view === 'report') return <ReportView screen={screen} />;
  if (screen.view === 'table') return <TableView screen={screen} />;
  if (screen.view === 'form') return <FormView screen={screen} />;
  if (screen.view === 'entry-editor') return <EntryEditorView screen={screen} />;
  if (screen.view === 'business-type-editor') return <BusinessTypeEditorView screen={screen} />;
  if (screen.view === 'voucher-form' || screen.view === 'voucher-detail') return <VoucherFormView screen={screen} />;
  if (screen.view === 'voucher-history') return <VoucherHistoryView screen={screen} />;
  return <DetailView screen={screen} />;
}

function resolveView(screen) {
  if (!isLiveTenantScreen(screen)) return resolveMockView(screen);
  if (screen.module === 'Business Settings and Branding') return <TenantSettingsView screen={screen} />;
  if (screen.view === 'table') return <TenantTableView screen={screen} />;
  if (screen.view === 'form') return <TenantFormView screen={screen} />;
  if (screen.view === 'branch-editor') return <TenantBranchEditor screen={screen} />;
  if (screen.view === 'role-editor') return <TenantRoleEditor screen={screen} />;
  if (screen.view === 'membership-editor') return <TenantMembershipEditor screen={screen} />;
  return <TenantDetailView screen={screen} />;
}

export default function BusinessAdminScreenPage({ fallback }) {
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
        secondaryCta={screen.secondaryCta}
        onSecondaryCta={() => navigate(screen.secondaryCtaTo)}
      />
      {tabItems.length ? <Tabs items={tabItems} fallbackTo={screen.hideFromTabs ? screen.ctaTo : screen.listTo} /> : null}
      <div key={screen.id}>{resolveView(screen)}</div>
      <WorkflowBanner workflow={screen.workflow} constraint={screen.constraint} flowStep={screen.flowStep} />
    </div>
  );
}
