import { Link, useLocation } from 'react-router-dom';
import Icon from './Icon.jsx';
import Navbar from './Navbar.jsx';
import { getScreenByPath } from '../utils/screens.js';
import { cn } from '../utils/cn.js';

function isModuleActive(pathname, to) {
  const currentScreen = getScreenByPath(pathname);
  const targetScreen = getScreenByPath(to);
  if (currentScreen && targetScreen) {
    return currentScreen.panel === targetScreen.panel && currentScreen.module === targetScreen.module;
  }
  return pathname === to;
}

export default function Sidebar({
  panelId,
  groups,
  footer,
  open,
  onClose,
}) {
  const { pathname } = useLocation();

  return (
    <>
      {open ? <button type="button" className="fixed inset-0 z-30 bg-[#101c36]/40 lg:hidden" onClick={onClose} aria-label="Close menu" /> : null}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 flex h-screen w-[248px] shrink-0 flex-col overflow-hidden bg-navy text-white transition-transform lg:static lg:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="flex shrink-0 items-center gap-3 px-5 py-5">
          <div className="flex h-9 w-9 items-end justify-center gap-0.5 rounded-[11px] bg-brand-bright px-1.5 pb-1.5">
            <span className="h-3 w-1.5 rounded-sm bg-white" />
            <span className="h-4 w-1.5 rounded-sm bg-white" />
            <span className="h-5 w-1.5 rounded-sm bg-white" />
          </div>
          <span className="text-[23px] font-bold tracking-tight">tenantSaaS</span>
        </div>

        <Navbar activePanel={panelId} />

        <nav className="sidebar-scroll mt-5 min-h-0 flex-1 space-y-5 overflow-y-auto px-3 pb-4">
          {groups.map((group) => (
            <div key={group.label}>
              <p className="px-3 pb-2 text-[11px] font-semibold tracking-[0.16em] text-faint">{group.label}</p>
              <div className="space-y-1">
                {group.items.map((item) => {
                  const active = isModuleActive(pathname, item.to);
                  return (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={onClose}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'flex items-center gap-3 rounded-xl px-3 py-2 text-sm',
                      active ? 'bg-brand text-white' : 'text-sidebar-text hover:bg-navy-soft',
                    )}
                  >
                    <Icon name={item.icon} className="h-4 w-4" />
                    <span className="flex-1">{item.label}</span>
                    {item.badge ? (
                      <span className="rounded-full bg-[#def7ef] px-2 py-0.5 text-xs font-semibold text-success">{item.badge}</span>
                    ) : null}
                  </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {footer ? <div className="shrink-0 border-t border-white/10 px-5 py-4">{footer}</div> : null}
      </aside>
    </>
  );
}
