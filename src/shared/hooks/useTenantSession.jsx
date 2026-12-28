import { createContext, useContext, useEffect, useMemo } from 'react';
import { persistWorkspace, tenantIdFromBootstrap, workspaceBranchName, workspaceName } from '../../api/session.api.js';
import { useAuth } from './useAuth.jsx';
import { useSessionBootstrap } from '../../queries/session/session.queries.js';

const TenantSessionContext = createContext(null);

export function TenantSessionProvider({ children }) {
  const { session } = useAuth();
  const bootstrapQuery = useSessionBootstrap({
    enabled: Boolean(session && session.platformAdmin === false),
  });
  const bootstrap = bootstrapQuery.data || null;
  const tenantId = tenantIdFromBootstrap(bootstrap);

  if (bootstrap) persistWorkspace(bootstrap);

  useEffect(() => {
    if (!bootstrap) persistWorkspace(null);
  }, [bootstrap]);

  const value = useMemo(
    () => ({
      bootstrap,
      tenantId,
      tenantName: workspaceName(bootstrap),
      branchName: workspaceBranchName(bootstrap),
      isLoading: bootstrapQuery.isLoading,
      error: bootstrapQuery.error,
      ready: Boolean(session?.platformAdmin === false && tenantId),
    }),
    [bootstrap, bootstrapQuery.error, bootstrapQuery.isLoading, session?.platformAdmin, tenantId],
  );

  return <TenantSessionContext.Provider value={value}>{children}</TenantSessionContext.Provider>;
}

export function useTenantSession() {
  const context = useContext(TenantSessionContext);
  if (!context) {
    throw new Error('useTenantSession must be used within TenantSessionProvider');
  }
  return context;
}
