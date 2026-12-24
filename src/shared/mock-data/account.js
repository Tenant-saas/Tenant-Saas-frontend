export const demoUser = {
  name: 'Eissa Noor',
  email: 'eissa@example.com',
  role: 'Account center',
};

export const workspaces = [
  { id: 1, name: 'Noor Trading', panel: '/business-admin/dashboard' },
  { id: 2, name: 'Atlas Retail', panel: '/business-admin/dashboard' },
  { id: 3, name: 'Platform console', panel: '/super-admin/dashboard' },
  { id: 4, name: 'Cashier register', panel: '/cashier/dashboard' },
];

export const accountNotifications = [
  { id: 1, title: 'Invitation accepted for Noor Trading', time: '12 min ago', unread: true },
  { id: 2, title: 'New sign-in from Chrome on Windows', time: '1 hr ago', unread: true },
  { id: 3, title: 'Password updated', time: 'Yesterday', unread: false },
];

export const accountSessions = [
  { id: 1, name: 'Windows · Chrome', location: 'Riyadh', lastSeen: 'Now', status: 'Active' },
  { id: 2, name: 'iPhone · Safari', location: 'Riyadh', lastSeen: 'Yesterday', status: 'Active' },
];
