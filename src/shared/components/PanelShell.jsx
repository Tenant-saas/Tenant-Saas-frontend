import { useEffect, useRef } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useDisclosure } from '../hooks/useDisclosure.js';
import { PANEL_PROFILES } from '../constants/panels.js';
import { useAuth } from '../hooks/useAuth.jsx';
import { getScreenByPath } from '../utils/screens.js';
import Header from './Header.jsx';
import Sidebar from './Sidebar.jsx';
import ToastHost from './ToastHost.jsx';

export default function PanelShell({ panelId, groups, footer }) {
  const location = useLocation();
  const menu = useDisclosure();
  const mainRef = useRef(null);
  const { session } = useAuth();
  const profile = PANEL_PROFILES[panelId];
  const screen = getScreenByPath(location.pathname);
  const currentLabel = screen?.screen || screen?.module || 'Overview';

  useEffect(() => {
    mainRef.current?.scrollTo(0, 0);
  }, [location.pathname]);

  return (
    <div className="flex h-screen overflow-hidden bg-canvas">
      <Sidebar panelId={panelId} groups={groups} footer={footer} open={menu.open} onClose={menu.onClose} />
      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <Header
          rootLabel={profile.breadcrumbRoot}
          currentLabel={currentLabel}
          meta={profile.headerMeta}
          userName={session?.name || profile.userName}
          userRole={session?.role || profile.userRole}
          statusLabel={profile.statusLabel}
          headerContext={profile.headerContext}
          liveData={panelId === 'super-admin'}
          onMenu={menu.onOpen}
        />
        <main ref={mainRef} className="min-h-0 flex-1 overflow-y-auto px-4 py-6 md:px-8">
          <Outlet />
        </main>
      </div>
      <ToastHost />
    </div>
  );
}
