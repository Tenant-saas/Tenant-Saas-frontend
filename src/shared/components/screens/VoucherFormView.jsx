import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useToast } from '../../hooks/useToast.jsx';
import { getCollection } from '../../mock-data/index.js';
import { formatDisplayDate, toIsoDate, todayIsoDate } from '../../utils/dates.js';
import FinanceFormCard from './FinanceFormCard.jsx';

const ACCOUNTS = ['Cash in hand', 'Bank account', 'Sales revenue', 'Accounts receivable', 'Accounts payable'];
const PARTIES = ['Noor Homes', 'Bright Offices', 'Walk-in customer', 'Gulf PV Supply', 'Najd Cables'];
const METHODS = ['Cash', 'Bank transfer', 'Card', 'Cheque'];
const REFERENCES = ['Office rent', 'Supplier payment', 'Fuel', 'Cash deposit', 'Utilities', 'Refund'];

const FIELDS = [
  { name: 'date', label: 'Date', type: 'date' },
  { name: 'account', label: 'Account', type: 'select', placeholder: 'Select account', options: ACCOUNTS },
  { name: 'party', label: 'Party', type: 'select', placeholder: 'Select party', options: PARTIES },
  { name: 'amount', label: 'Amount', type: 'text', placeholder: 'SAR 3,600', focused: true },
  { name: 'method', label: 'Method', type: 'select', placeholder: 'Select method', options: METHODS },
  { name: 'reference', label: 'Reference', type: 'select', placeholder: 'Select reference', options: REFERENCES },
];

function emptyValues() {
  return {
    date: todayIsoDate(),
    account: '',
    party: '',
    amount: 'SAR 3,600',
    method: '',
    reference: '',
  };
}

function valuesFromRecord(record) {
  if (!record) return emptyValues();
  return {
    date: toIsoDate(record.date),
    account: record.account || '',
    party: record.party || '',
    amount: record.amount || 'SAR 3,600',
    method: record.method || '',
    reference: record.voucherRef || record.name || '',
  };
}

export default function VoucherFormView({ screen }) {
  const navigate = useNavigate();
  const { push } = useToast();
  const [params] = useSearchParams();
  const isDetail = screen.view === 'voucher-detail';
  const records = getCollection(screen.data || 'voucherHistory');
  const recordId = params.get('id');
  const record = records.find((item) => String(item.id) === String(recordId)) || null;
  const initial = useMemo(() => valuesFromRecord(isDetail ? record : null), [record, isDetail]);
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    setValues(initial);
    setErrors({});
  }, [initial]);

  function update(name, value) {
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: '' }));
  }

  function handleSubmit() {
    const nextErrors = {};
    FIELDS.forEach((field) => {
      if (!String(values[field.name] || '').trim()) nextErrors[field.name] = 'This field is required';
    });
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      push('Please complete the voucher fields.', 'warning');
      return;
    }
    push(`${screen.screen} saved in demo state.`);
    const next = screen.continueTo || screen.ctaTo;
    const suffix = record?.id ? `?id=${encodeURIComponent(record.id)}` : '';
    navigate(`${next}${suffix}`);
  }

  return (
    <FinanceFormCard
      title={isDetail ? 'Detail' : 'Payment/receipt/journal forms'}
      date={formatDisplayDate(record?.date || new Date())}
      fields={FIELDS}
      values={values}
      errors={errors}
      onChange={update}
      onPreview={() => navigate(screen.previewTo || '/business-admin/vouchers-and-payments/history')}
      onSubmit={handleSubmit}
    />
  );
}
