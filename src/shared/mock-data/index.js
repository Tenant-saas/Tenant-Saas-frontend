export * from './platform.js';
export * from './business.js';
export * from './cashier.js';
export * from './account.js';

import * as platform from './platform.js';
import * as business from './business.js';
import * as cashier from './cashier.js';
import * as account from './account.js';

export const collections = {
  tenants: platform.tenants,
  businessTypes: platform.businessTypes,
  modules: platform.modules,
  plans: platform.plans,
  subscriptions: platform.subscriptions,
  invoices: platform.invoices,
  featureFlags: platform.featureFlags,
  announcements: platform.announcements,
  tickets: platform.tickets,
  administrators: platform.administrators,
  loginActivity: platform.loginActivity,
  sessions: platform.sessions,
  auditLogs: platform.auditLogs,
  jobs: platform.jobs,
  tenantUsage: platform.tenantUsage,
  products: business.products,
  branches: business.branches,
  warehouses: business.warehouses,
  employees: business.employees,
  customers: business.customers,
  suppliers: business.suppliers,
  stockMovements: business.stockMovements,
  sales: business.sales,
  purchases: business.purchases,
  expenses: business.expenses,
  journals: business.journals,
  vouchers: business.vouchers,
  voucherHistory: business.voucherHistory,
  workOrders: business.workOrders,
  projects: business.projects,
  receipts: cashier.receipts,
  cashierNotifications: cashier.cashierNotifications,
  workspaces: account.workspaces,
  accountNotifications: account.accountNotifications,
  accountSessions: account.accountSessions,
};

export function getCollection(name) {
  return collections[name] || [];
}
