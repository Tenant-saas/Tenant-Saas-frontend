export const products = [
  { id: 1, name: 'Solar panel 550 W', sku: 'PV-550', price: 450, warehouse: 'Central', quantity: 12, category: 'Solar', status: 'Active' },
  { id: 2, name: 'Inverter 5 kW', sku: 'PV-551', price: 2100, warehouse: 'Central', quantity: 24, category: 'Solar', status: 'Active' },
  { id: 3, name: 'Battery 100 Ah', sku: 'PV-552', price: 760, warehouse: 'Central', quantity: 36, category: 'Storage', status: 'Active' },
  { id: 4, name: 'DC cable', sku: 'PV-553', price: 22, warehouse: 'Central', quantity: 48, category: 'Accessories', status: 'Active' },
  { id: 5, name: 'Mounting kit', sku: 'PV-554', price: 180, warehouse: 'Central', quantity: 60, category: 'Accessories', status: 'Active' },
  { id: 6, name: 'Charge controller', sku: 'PV-555', price: 320, warehouse: 'Central', quantity: 8, category: 'Solar', status: 'Low stock' },
];

export const branches = [
  { id: 1, name: 'Riyadh Central', city: 'Riyadh', staff: '18', status: 'Active' },
  { id: 2, name: 'Jeddah Coast', city: 'Jeddah', staff: '9', status: 'Active' },
  { id: 3, name: 'Dammam Hub', city: 'Dammam', staff: '6', status: 'Active' },
];

export const warehouses = [
  { id: 1, name: 'Central warehouse', branch: 'Riyadh Central', skuCount: '146', status: 'Active' },
  { id: 2, name: 'West warehouse', branch: 'Jeddah Coast', skuCount: '82', status: 'Active' },
];

export const employees = [
  { id: 1, name: 'Eissa Noor', role: 'Business Admin', branch: 'Riyadh Central', status: 'Active' },
  { id: 2, name: 'Hana Yusuf', role: 'Cashier', branch: 'Riyadh Central', status: 'Active' },
  { id: 3, name: 'Faisal Omar', role: 'Store keeper', branch: 'Jeddah Coast', status: 'Active' },
  { id: 4, name: 'Rana Saleh', role: 'Accountant', branch: 'Riyadh Central', status: 'Invited' },
];

export const customers = [
  { id: 1, name: 'Noor Homes', phone: '055 100 2200', balance: 'SAR 1,240', status: 'Active' },
  { id: 2, name: 'Bright Offices', phone: '055 100 3300', balance: 'SAR 860', status: 'Active' },
  { id: 3, name: 'Walk-in customer', phone: '—', balance: 'SAR 0', status: 'Active' },
];

export const suppliers = [
  { id: 1, name: 'Gulf PV Supply', phone: '011 440 1100', balance: 'SAR 8,400', status: 'Active' },
  { id: 2, name: 'Najd Cables', phone: '011 440 2200', balance: 'SAR 1,150', status: 'Active' },
];

export const stockMovements = [
  { id: 1, name: 'PV-550', type: 'Sale', quantity: '-2', date: '24 Dec 2026', status: 'Posted' },
  { id: 2, name: 'PV-555', type: 'Receipt', quantity: '+12', date: '23 Dec 2026', status: 'Posted' },
  { id: 3, name: 'PV-553', type: 'Transfer', quantity: '10', date: '22 Dec 2026', status: 'Posted' },
];

export const sales = [
  { id: 1, name: 'QT-118', customer: 'Noor Homes', amount: 'SAR 4,200', date: '24 Dec 2026', status: 'Open' },
  { id: 2, name: 'SO-441', customer: 'Bright Offices', amount: 'SAR 2,180', date: '23 Dec 2026', status: 'Paid' },
  { id: 3, name: 'SO-440', customer: 'Walk-in customer', amount: 'SAR 900', date: '23 Dec 2026', status: 'Paid' },
];

export const purchases = [
  { id: 1, name: 'PO-220', supplier: 'Gulf PV Supply', amount: 'SAR 12,400', date: '21 Dec 2026', status: 'Open' },
  { id: 2, name: 'PO-219', supplier: 'Najd Cables', amount: 'SAR 1,860', date: '18 Dec 2026', status: 'Received' },
];

export const expenses = [
  { id: 1, name: 'Rent', category: 'Facilities', amount: 'SAR 3,600', date: '01 Dec 2026', status: 'Approved' },
  { id: 2, name: 'Payroll', category: 'People', amount: 'SAR 3,200', date: '01 Dec 2026', status: 'Approved' },
  { id: 3, name: 'Transport', category: 'Logistics', amount: 'SAR 1,400', date: '12 Dec 2026', status: 'Pending' },
  { id: 4, name: 'Utilities', category: 'Facilities', amount: 'SAR 900', date: '15 Dec 2026', status: 'Approved' },
];

export const journals = [
  { id: 1, name: 'JE-901', account: 'Sales revenue', amount: 'SAR 84,500', date: '31 Dec 2026', status: 'Posted' },
  { id: 2, name: 'JE-902', account: 'Cost of goods', amount: 'SAR 63,340', date: '31 Dec 2026', status: 'Posted' },
];

export const vouchers = [
  { id: 1, name: 'RV-310', type: 'Receipt', party: 'Noor Homes', amount: 'SAR 1,240', status: 'Posted' },
  { id: 2, name: 'PV-188', type: 'Payment', party: 'Gulf PV Supply', amount: 'SAR 4,000', status: 'Posted' },
];

export const voucherHistory = [
  { id: '1042', reference: '#1042', name: 'Office rent', summary: 'SAR 3,600', updated: '22 Dec', status: 'Active', date: '22 Dec 2026', account: 'Cash in hand', party: 'Bright Offices', amount: 'SAR 3,600', method: 'Bank transfer', voucherRef: 'Office rent' },
  { id: '1041', reference: '#1041', name: 'Supplier payment', summary: 'SAR 3,600', updated: '21 Dec', status: 'Active', date: '21 Dec 2026', account: 'Bank account', party: 'Gulf PV Supply', amount: 'SAR 3,600', method: 'Bank transfer', voucherRef: 'Supplier payment' },
  { id: '1040', reference: '#1040', name: 'Fuel', summary: 'SAR 3,600', updated: '20 Dec', status: 'Pending', date: '20 Dec 2026', account: 'Cash in hand', party: 'Najd Cables', amount: 'SAR 3,600', method: 'Cash', voucherRef: 'Fuel' },
  { id: '1039', reference: '#1039', name: 'Cash deposit', summary: 'SAR 3,600', updated: '19 Dec', status: 'Active', date: '19 Dec 2026', account: 'Cash in hand', party: 'Noor Homes', amount: 'SAR 3,600', method: 'Cash', voucherRef: 'Cash deposit' },
  { id: '1038', reference: '#1038', name: 'Utilities', summary: 'SAR 3,600', updated: '18 Dec', status: 'Active', date: '18 Dec 2026', account: 'Bank account', party: 'Bright Offices', amount: 'SAR 3,600', method: 'Bank transfer', voucherRef: 'Utilities' },
  { id: '1037', reference: '#1037', name: 'Refund', summary: 'SAR 3,600', updated: '17 Dec', status: 'Active', date: '17 Dec 2026', account: 'Cash in hand', party: 'Walk-in customer', amount: 'SAR 3,600', method: 'Cash', voucherRef: 'Refund' },
];

export const workOrders = [
  { id: 1, name: 'WO-77', customer: 'Noor Homes', assignee: 'Faisal Omar', status: 'In progress' },
  { id: 2, name: 'WO-76', customer: 'Bright Offices', assignee: 'Hana Yusuf', status: 'Scheduled' },
];

export const projects = [
  { id: 1, name: 'Rooftop solar - North', owner: 'Eissa Noor', due: '18 Jan 2027', status: 'Active' },
  { id: 2, name: 'Warehouse fit-out', owner: 'Faisal Omar', due: '02 Feb 2027', status: 'Active' },
];

export const businessDashboard = {
  stats: [
    { label: 'Net sales', value: '84,500', hint: 'SAR   +8.3%', icon: 'chart' },
    { label: 'Gross profit', value: '21,160', hint: 'SAR   +5.7%', icon: 'wallet' },
    { label: 'Orders', value: '346', hint: '+28 this month', icon: 'cart' },
    { label: 'Low stock', value: '12', hint: 'Reorder now', tone: 'warning', icon: 'box' },
  ],
  salesSeries: [42, 48, 45, 55, 58, 62, 60, 68, 72, 70, 78, 84],
  collectionSeries: [30, 34, 36, 40, 44, 46, 50, 52, 58, 60, 64, 70],
  expenses: [
    { label: 'Rent', value: '3,600', width: '92%', color: '#4654d9' },
    { label: 'Payroll', value: '3,200', width: '82%', color: '#087965' },
    { label: 'Transport', value: '1,400', width: '48%', color: '#a75b0e' },
    { label: 'Utilities', value: '900', width: '32%', color: '#8748ad' },
  ],
};
