export const queryKeys = {
  auth: {
    all: ['auth'],
    currentUser: () => [...queryKeys.auth.all, 'current-user'],
  },
  platform: {
    all: ['platform'],
    tenants: (params = {}) => [...queryKeys.platform.all, 'tenants', params],
    businessTypes: (params = {}) => [...queryKeys.platform.all, 'business-types', params],
    modules: (params = {}) => [...queryKeys.platform.all, 'modules', params],
    auditLogs: (params = {}) => [...queryKeys.platform.all, 'audit-logs', params],
  },
  session: {
    all: ['session'],
    bootstrap: () => [...queryKeys.session.all, 'bootstrap'],
  },
  tenant: {
    all: ['tenant'],
    branches: (params = {}) => [...queryKeys.tenant.all, 'branches', params],
    branch: (id) => [...queryKeys.tenant.all, 'branch', id],
    roles: (params = {}) => [...queryKeys.tenant.all, 'roles', params],
    memberships: (params = {}) => [...queryKeys.tenant.all, 'memberships', params],
    settings: () => [...queryKeys.tenant.all, 'settings'],
    auditLogs: (params = {}) => [...queryKeys.tenant.all, 'audit-logs', params],
  },
};
