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
};
