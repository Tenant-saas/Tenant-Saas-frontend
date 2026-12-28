import { useNavigate } from 'react-router-dom';
import { useLogout } from '../../queries/auth/auth.queries.js';
import { useAuth } from '../hooks/useAuth.jsx';
import Dropdown from './Dropdown.jsx';
import Icon from './Icon.jsx';

export default function Header({
  rootLabel,
  currentLabel,
  meta,
  userName,
  statusLabel,
  headerContext,
  liveData = false,
  onMenu,
}) {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const logoutMutation = useLogout();

  return (
    <header className="flex shrink-0 items-center justify-between gap-3 border-b border-line bg-white px-4 py-3 md:px-6">
      <div className="flex items-center gap-3">
        <button type="button" className="rounded-lg p-2 text-ink lg:hidden" onClick={onMenu} aria-label="Open menu">
          <Icon name="menu" />
        </button>
        <p className="truncate text-sm text-muted">
          {rootLabel} <span className="px-2 text-ink">/ {currentLabel}</span>
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-2 text-sm md:gap-3">
        <span className="hidden items-center gap-1 rounded-full bg-success-soft px-2.5 py-1 text-xs font-semibold text-success sm:inline-flex">
          ● {statusLabel || 'Online'}
        </span>
        {headerContext ? (
          <div className="hidden max-w-[320px] items-center gap-2 rounded-full border border-line bg-[#f7f9fd] py-1 pl-1 pr-3 sm:inline-flex">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand">
              <Icon name={headerContext.icon} className="h-3.5 w-3.5" />
            </span>
            <span className="shrink-0 text-[10px] font-semibold tracking-[0.14em] text-brand">{headerContext.label}</span>
            <span className="hidden h-3 w-px shrink-0 bg-line lg:block" />
            <span className="hidden min-w-0 truncate text-xs font-semibold text-ink lg:inline">{headerContext.primary}</span>
            <span className="hidden truncate text-xs text-muted xl:inline">· {headerContext.secondary}</span>
          </div>
        ) : null}
        {meta ? <span className="hidden text-muted xl:inline">{meta}</span> : null}
        <Dropdown
          label="EN"
          items={[
            { id: 'en', label: 'English' },
            { id: 'ar', label: 'Arabic' },
          ]}
        />
        <Dropdown
          label={userName}
          items={[
            { id: 'profile', label: 'Profile', onClick: () => navigate('/shared-account/profile-sessions-and-preferences/profile') },
            {
              id: 'sign-out',
              label: 'Sign out',
              variant: 'danger',
              onClick: async () => {
                try {
                  await logoutMutation.mutateAsync();
                } catch {
                  // Local session still clears if the API logout call fails.
                }
                logout();
                navigate('/login', { replace: true });
              },
            },
          ]}
        />
        <span className={`hidden rounded-md px-2 py-1 text-[11px] font-semibold sm:inline ${liveData ? 'bg-success-soft text-success' : 'bg-warning-soft text-warning'}`}>
          {liveData ? 'Live API' : 'Demo data'}
        </span>
      </div>
    </header>
  );
}
