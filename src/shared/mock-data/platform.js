export const tenants = [
  { id: 1, name: 'Atlas Retail', plan: 'Professional', owner: 'Sara Ali', type: 'Retail', updated: '24 Dec 2026', status: 'Active' },
  { id: 2, name: 'Sunline Solar', plan: 'Growth', owner: 'Omar Nasser', type: 'Energy', updated: '23 Dec 2026', status: 'Trial' },
  { id: 3, name: 'Cedar Works', plan: 'Enterprise', owner: 'Lina Haddad', type: 'Manufacturing', updated: '22 Dec 2026', status: 'Active' },
  { id: 4, name: 'Meridian Textiles', plan: 'Starter', owner: 'Yousef Karim', type: 'Tailoring', updated: '21 Dec 2026', status: 'Active' },
  { id: 5, name: 'Gulf Energy', plan: 'Growth', owner: 'Maya Saleh', type: 'Energy', updated: '20 Dec 2026', status: 'Suspended' },
  { id: 6, name: 'Northstar Trading', plan: 'Professional', owner: 'Hadi Rahman', type: 'Wholesale', updated: '19 Dec 2026', status: 'Trial' },
];

export const businessTypes = [
  { id: 1, name: 'Retail', modules: 'POS, Inventory, Sales', tenants: '412', status: 'Active' },
  { id: 2, name: 'Energy', modules: 'Projects, Inventory, Sales', tenants: '86', status: 'Active' },
  { id: 3, name: 'Manufacturing', modules: 'MRP, Quality, Costing', tenants: '64', status: 'Active' },
  { id: 4, name: 'Tailoring', modules: 'Measurements, Orders', tenants: '51', status: 'Active' },
  { id: 5, name: 'Services', modules: 'Work orders, Scheduling', tenants: '97', status: 'Active' },
];

export const modules = [
  { id: 1, name: 'Point of sale', code: 'POS', plans: 'Growth+', status: 'Active' },
  { id: 2, name: 'Inventory', code: 'INV', plans: 'Starter+', status: 'Active' },
  { id: 3, name: 'Accounting', code: 'ACC', plans: 'Professional+', status: 'Active' },
  { id: 4, name: 'Manufacturing', code: 'MRP', plans: 'Enterprise', status: 'Active' },
  { id: 5, name: 'Projects', code: 'PRJ', plans: 'Professional+', status: 'Active' },
];

export const plans = [
  { id: 1, name: 'Starter', price: '$10 / month', users: '3', branches: '1', storage: '2 GB', support: 'Email', status: 'Published' },
  { id: 2, name: 'Growth', price: '$30 / month', users: '15', branches: '3', storage: '10 GB', support: 'Chat', status: 'Published' },
  { id: 3, name: 'Professional', price: '$60 / month', users: '50', branches: '12', storage: '80 GB', support: 'Priority', status: 'Published' },
  { id: 4, name: 'Enterprise', price: 'Custom', users: 'Custom', branches: 'Custom', storage: 'Custom', support: 'Dedicated', status: 'Published' },
];

export const subscriptions = [
  { id: 1, name: 'Atlas Retail', plan: 'Professional', renewal: '12 Jan 2027', amount: '$60', status: 'Active' },
  { id: 2, name: 'Sunline Solar', plan: 'Growth', renewal: '04 Jan 2027', amount: '$30', status: 'Trial' },
  { id: 3, name: 'Cedar Works', plan: 'Enterprise', renewal: '28 Jan 2027', amount: 'Custom', status: 'Active' },
  { id: 4, name: 'Gulf Energy', plan: 'Growth', renewal: '02 Jan 2027', amount: '$30', status: 'Suspended' },
];

export const invoices = [
  { id: 1, name: 'INV-2041', tenant: 'Atlas Retail', amount: '$60', date: '12 Dec 2026', status: 'Paid' },
  { id: 2, name: 'INV-2040', tenant: 'Cedar Works', amount: '$240', date: '10 Dec 2026', status: 'Paid' },
  { id: 3, name: 'INV-2039', tenant: 'Sunline Solar', amount: '$30', date: '04 Dec 2026', status: 'Open' },
];

export const featureFlags = [
  { id: 1, name: 'offline-pos', audience: 'Cashier', rollout: '40%', status: 'Active' },
  { id: 2, name: 'mfa-required', audience: 'Platform admins', rollout: '100%', status: 'Active' },
  { id: 3, name: 'new-invoice-theme', audience: 'Business Admin', rollout: '15%', status: 'Draft' },
];

export const announcements = [
  { id: 1, name: 'Year-end billing window', audience: 'All tenants', date: '24 Dec 2026', status: 'Published' },
  { id: 2, name: 'Scheduled maintenance', audience: 'Platform', date: '28 Dec 2026', status: 'Draft' },
  { id: 3, name: 'POS offline reminder', audience: 'Cashiers', date: '20 Dec 2026', status: 'Published' },
];

export const tickets = [
  { id: 1, name: 'Cannot access register', tenant: 'Atlas Retail', updated: '24 Dec 2026', status: 'Urgent' },
  { id: 2, name: 'Invoice mismatch', tenant: 'Sunline Solar', updated: '23 Dec 2026', status: 'Open' },
  { id: 3, name: 'Branch permissions', tenant: 'Gulf Energy', updated: '22 Dec 2026', status: 'Assigned' },
  { id: 4, name: 'Sync delayed', tenant: 'Cedar Works', updated: '21 Dec 2026', status: 'Urgent' },
  { id: 5, name: 'Receipt logo', tenant: 'Meridian Textiles', updated: '20 Dec 2026', status: 'Waiting' },
  { id: 6, name: 'Storage upgrade', tenant: 'Northstar Trading', updated: '19 Dec 2026', status: 'Open' },
];

export const administrators = [
  { id: 1, name: 'Eissa Noor', role: 'Platform owner', email: 'eissa@example.com', status: 'Active' },
  { id: 2, name: 'Nora Saleh', role: 'Support lead', email: 'nora@example.com', status: 'Active' },
  { id: 3, name: 'Adam Faris', role: 'Billing admin', email: 'adam@example.com', status: 'Invited' },
];

export const loginActivity = [
  { id: 1, name: 'Eissa Noor', device: 'Chrome · Windows', location: 'Riyadh', time: '24 Dec 2026 09:12', status: 'Success' },
  { id: 2, name: 'Nora Saleh', device: 'Safari · iPhone', location: 'Jeddah', time: '24 Dec 2026 08:41', status: 'Success' },
  { id: 3, name: 'Unknown', device: 'Chrome · Linux', location: 'Unknown', time: '23 Dec 2026 22:18', status: 'Failed' },
];

export const sessions = [
  { id: 1, name: 'Eissa Noor', device: 'Windows desktop', lastSeen: '2 min ago', status: 'Active' },
  { id: 2, name: 'Nora Saleh', device: 'iPhone', lastSeen: '18 min ago', status: 'Active' },
];

export const auditLogs = [
  { id: 1, name: 'Tenant suspended', actor: 'Eissa Noor', target: 'Gulf Energy', time: '20 Dec 2026', status: 'Completed' },
  { id: 2, name: 'Plan published', actor: 'Eissa Noor', target: 'Professional', time: '18 Dec 2026', status: 'Completed' },
  { id: 3, name: 'Role updated', actor: 'Nora Saleh', target: 'Support lead', time: '17 Dec 2026', status: 'Completed' },
];

export const jobs = [
  { id: 1, name: 'Invoice reminder', queue: 'billing', attempts: '1', status: 'Failed' },
  { id: 2, name: 'Storage scan', queue: 'usage', attempts: '3', status: 'Failed' },
  { id: 3, name: 'Tenant export', queue: 'reports', attempts: '1', status: 'Queued' },
];

export const tenantUsage = [
  { id: 1, name: 'Atlas Retail', storage: '42 GB', users: '28', status: 'Active' },
  { id: 2, name: 'Cedar Works', storage: '76 GB', users: '61', status: 'Warning' },
  { id: 3, name: 'Gulf Energy', storage: '19 GB', users: '11', status: 'Suspended' },
];

export const platformDashboard = {
  stats: [
    { label: 'Active tenants', value: '1,284', hint: '+8.3%', icon: 'building' },
    { label: 'Monthly revenue', value: '$48,620', hint: '+12.4%', icon: 'chart' },
    { label: 'Paid plans', value: '4', hint: 'All available', icon: 'card' },
    { label: 'Open tickets', value: '24', hint: '6 urgent', tone: 'warning', icon: 'inbox' },
  ],
  attention: [
    { count: '06', label: 'Urgent support tickets', to: '/super-admin/support-tickets/ticket-inbox' },
    { count: '18', label: 'Renewals due this week', to: '/super-admin/subscriptions-and-billing/renewal-calendar' },
    { count: '07', label: 'Storage limits near capacity', to: '/super-admin/usage-and-storage/limit-alerts' },
    { count: '03', label: 'Failed background jobs', to: '/super-admin/system-health-and-jobs/failed-jobs' },
    { count: '02', label: 'Security alerts', to: '/super-admin/security-and-devices/security-alerts' },
  ],
  revenueSeries: [18, 22, 20, 26, 28, 27, 32, 34, 33, 38, 42, 46],
};
