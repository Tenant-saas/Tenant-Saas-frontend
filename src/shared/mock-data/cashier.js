export const receipts = [
  { id: '#1042', tender: 'Cash', amount: 'SAR 900' },
  { id: '#1041', tender: 'Card', amount: 'SAR 320' },
  { id: '#1040', tender: 'Cash', amount: 'SAR 750' },
  { id: '#1039', tender: 'Card', amount: 'SAR 180' },
  { id: '#1038', tender: 'Cash', amount: 'SAR 460' },
];

export const cashierDashboard = {
  stats: [
    { label: 'Shift sales', value: 'SAR 3,260', icon: 'receipt' },
    { label: 'Receipts', value: '28', icon: 'file' },
    { label: 'Drawer', value: 'SAR 940', icon: 'wallet' },
    { label: 'Pending sync', value: '2 drafts', icon: 'sync' },
  ],
  receipts,
};

export const cashierNotifications = [
  { id: 1, title: 'Register opened for Riyadh Central', time: '08:02', unread: true },
  { id: 2, title: 'Offline draft waiting to sync', time: '09:14', unread: true },
  { id: 3, title: 'Price update for PV-550', time: 'Yesterday', unread: false },
];
