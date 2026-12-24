export const PANELS = [
  { id: 'super-admin', label: 'Super Admin', home: '/super-admin/dashboard' },
  { id: 'business-admin', label: 'Business Admin', home: '/business-admin/dashboard' },
  { id: 'cashier', label: 'Cashier', home: '/cashier/dashboard' },
  { id: 'shared-account', label: 'Shared Account', home: '/shared-account/dashboard' },
];

export const PANEL_PROFILES = {
  'super-admin': {
    breadcrumbRoot: 'Super Admin',
    userName: 'Zakirya',
    userRole: 'Platform owner',
    headerMeta: 'Notifications  (3)',
    statusLabel: 'All services online',
  },
  'business-admin': {
    breadcrumbRoot: 'Noor Trading',
    userName: 'Eissa Noor',
    userRole: 'Business Admin',
    headerContext: {
      icon: 'building',
      label: 'WORKSPACE',
      primary: 'Noor Trading',
      secondary: 'Riyadh Central',
    },
  },
  cashier: {
    breadcrumbRoot: 'Noor Trading',
    userName: 'Eissa Noor',
    userRole: 'Cashier',
    headerContext: {
      icon: 'pos',
      label: 'REGISTER 01',
      primary: 'Riyadh Central',
      secondary: 'Assigned branch',
    },
  },
  'shared-account': {
    breadcrumbRoot: 'Noor Trading',
    userName: 'Eissa Noor',
    userRole: 'Account center',
    headerContext: {
      icon: 'user',
      label: 'SESSION',
      primary: 'Noor Trading',
      secondary: 'Workspace access',
    },
  },
};
