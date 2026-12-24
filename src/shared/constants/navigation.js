export const SUPER_ADMIN_NAV = [
  {
    label: 'WORKSPACE',
    items: [
      { label: 'Overview', to: '/super-admin/platform-dashboard/overview', icon: 'grid' },
      { label: 'Tenants', to: '/super-admin/tenant-management/tenant-list', icon: 'building' },
      { label: 'Business types', to: '/super-admin/business-types/business-type-list', icon: 'layers' },
      { label: 'Modules', to: '/super-admin/module-management/module-catalogue', icon: 'box' },
    ],
  },
  {
    label: 'COMMERCIAL',
    items: [
      { label: 'Plans', to: '/super-admin/subscription-plans/plan-list', icon: 'card' },
      { label: 'Billing', to: '/super-admin/subscriptions-and-billing/subscriptions-list', icon: 'receipt' },
      { label: 'Feature flags', to: '/super-admin/feature-flags/flag-list', icon: 'flag' },
      { label: 'Announcements', to: '/super-admin/announcements-and-maintenance/announcement-list', icon: 'megaphone' },
    ],
  },
  {
    label: 'OPERATIONS',
    items: [
      { label: 'Support inbox', to: '/super-admin/support-tickets/ticket-inbox', icon: 'inbox', badge: '24' },
      { label: 'Administrators', to: '/super-admin/platform-administrators-and-roles/platform-accounts', icon: 'users' },
      { label: 'Security', to: '/super-admin/security-and-devices/login-activity', icon: 'shield' },
      { label: 'Audit logs', to: '/super-admin/audit-logs/audit-list', icon: 'file' },
    ],
  },
  {
    label: 'SYSTEM',
    items: [
      { label: 'System health', to: '/super-admin/system-health-and-jobs/health-overview', icon: 'pulse' },
      { label: 'Usage & storage', to: '/super-admin/usage-and-storage/usage-dashboard', icon: 'database' },
      { label: 'Settings', to: '/super-admin/platform-settings-and-analytics/global-settings', icon: 'settings' },
    ],
  },
];

export const BUSINESS_ADMIN_NAV = [
  {
    label: 'WORKSPACE',
    items: [
      { label: 'Overview', to: '/business-admin/business-dashboard/overview', icon: 'grid' },
      { label: 'Locations', to: '/business-admin/branches-and-warehouses/branch-list-detail', icon: 'pin' },
      { label: 'People & roles', to: '/business-admin/users-employees-and-roles/user-list', icon: 'users' },
      { label: 'Products', to: '/business-admin/products-categories-and-attributes/product-list', icon: 'box' },
      { label: 'Customers', to: '/business-admin/customers/customer-list', icon: 'user' },
      { label: 'Suppliers', to: '/business-admin/suppliers/supplier-list', icon: 'truck' },
    ],
  },
  {
    label: 'TRADE & STOCK',
    items: [
      { label: 'Inventory', to: '/business-admin/inventory-stock-and-traceability/stock-overview', icon: 'database' },
      { label: 'Transfers & damage', to: '/business-admin/transfers-adjustments-and-damage/approval-and-history', icon: 'swap' },
      { label: 'Sales & quotes', to: '/business-admin/sales-and-quotations/quotations', icon: 'receipt' },
      { label: 'Sales returns', to: '/business-admin/sales-returns/return-list', icon: 'undo' },
      { label: 'Purchasing', to: '/business-admin/purchases-and-receiving/po-list-editor', icon: 'cart' },
      { label: 'Purchase returns', to: '/business-admin/purchase-returns/return-list', icon: 'undo' },
      { label: 'Point of sale', to: '/business-admin/point-of-sale/register-opening', icon: 'pos' },
    ],
  },
  {
    label: 'FINANCE',
    items: [
      { label: 'Accounts & journals', to: '/business-admin/chart-of-accounts-and-journals/account-tree', icon: 'book' },
      { label: 'Vouchers', to: '/business-admin/vouchers-and-payments/voucher-list', icon: 'file' },
      { label: 'Expenses', to: '/business-admin/expenses/expense-list-editor', icon: 'wallet' },
      { label: 'Financial reports', to: '/business-admin/financial-reports/profit-and-loss', icon: 'chart' },
      { label: 'Operations reports', to: '/business-admin/operational-reports-and-exports/sales', icon: 'chart' },
    ],
  },
  {
    label: 'OPERATIONS',
    items: [
      { label: 'Service orders', to: '/business-admin/services-and-work-orders/service-catalogue', icon: 'tool' },
      { label: 'Tailoring', to: '/business-admin/tailoring-and-measurements/measurement-templates', icon: 'scissors' },
      { label: 'Manufacturing', to: '/business-admin/manufacturing-and-mrp/bom-list-editor', icon: 'factory' },
      { label: 'Quality control', to: '/business-admin/quality-control/quality-templates', icon: 'check' },
      { label: 'Production costs', to: '/business-admin/production-costing/cost-summary', icon: 'wallet' },
      { label: 'Projects', to: '/business-admin/projects-tasks-and-timesheets/project-list-detail', icon: 'kanban' },
    ],
  },
  {
    label: 'MANAGEMENT',
    items: [
      { label: 'Subscription', to: '/business-admin/subscriptions-and-plan-access/plan-details', icon: 'card' },
      { label: 'Business settings', to: '/business-admin/business-settings-and-branding/profile', icon: 'settings' },
      { label: 'Support', to: '/business-admin/business-support/ticket-list', icon: 'inbox' },
      { label: 'Activity log', to: '/business-admin/business-audit-and-activity/audit-list', icon: 'file' },
    ],
  },
];

export const CASHIER_NAV = [
  {
    label: 'CASHIER',
    items: [
      { label: 'My shift', to: '/cashier/cashier-dashboard/my-shift', icon: 'grid' },
      { label: 'Point of sale', to: '/cashier/point-of-sale/register-opening', icon: 'pos' },
      { label: 'Customers', to: '/cashier/customers/customer-list', icon: 'user' },
      { label: 'Notifications', to: '/cashier/notifications-and-live-updates/notification-center', icon: 'bell' },
      { label: 'Offline sync', to: '/cashier/offline-and-synchronization/connectivity-badge', icon: 'sync' },
      { label: 'Profile', to: '/cashier/profile-sessions-and-preferences/profile', icon: 'user' },
    ],
  },
];

export const SHARED_ACCOUNT_NAV = [
  {
    label: 'ACCOUNT CENTER',
    items: [
      { label: 'Sign in', to: '/shared-account/authentication-and-onboarding/login', icon: 'login' },
      { label: 'Notifications', to: '/shared-account/notifications-and-live-updates/notification-center', icon: 'bell' },
      { label: 'Offline sync', to: '/shared-account/offline-and-synchronization/connectivity-badge', icon: 'sync' },
      { label: 'Profile', to: '/shared-account/profile-sessions-and-preferences/profile', icon: 'user' },
    ],
  },
];
