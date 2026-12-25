import { useNavigate } from 'react-router-dom';
import PageHeader from '../PageHeader.jsx';
import Tabs from '../Tabs.jsx';
import WorkflowBanner from '../WorkflowBanner.jsx';
import { findTabPath } from '../../utils/screens.js';
import AuthView from './AuthView.jsx';
import BoardView from './BoardView.jsx';
import BusinessTypeEditorView from './BusinessTypeEditorView.jsx';
import DashboardView from './DashboardView.jsx';
import DetailView from './DetailView.jsx';
import EntryEditorView from './EntryEditorView.jsx';
import FeedView from './FeedView.jsx';
import FormView from './FormView.jsx';
import PlansView from './PlansView.jsx';
import PosView from './PosView.jsx';
import ReceiptView from './ReceiptView.jsx';
import ReportView from './ReportView.jsx';
import TableView from './TableView.jsx';
import VoucherFormView from './VoucherFormView.jsx';
import VoucherHistoryView from './VoucherHistoryView.jsx';

function resolveView(screen) {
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

export default function ScreenPage({ screen }) {
  const navigate = useNavigate();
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
