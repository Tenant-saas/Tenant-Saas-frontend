import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../../hooks/useToast.jsx';
import { formatDisplayDate, todayIsoDate } from '../../utils/dates.js';
import FinanceFormCard from './FinanceFormCard.jsx';

const ACCOUNTS = ['Cash in hand', 'Bank account', 'Sales revenue', 'Cost of goods', 'Accounts receivable', 'Accounts payable'];
const BRANCHES = ['Riyadh Central', 'Jeddah Coast', 'Dammam Hub'];
const DESCRIPTIONS = ['Office rent', 'Supplier payment', 'Fuel', 'Cash deposit', 'Utilities', 'Refund', 'Sales receipt'];

const FIELDS = [
  { name: 'accountType', label: 'Account code/type', type: 'select', options: ACCOUNTS },
  { name: 'debit', label: 'Debit', type: 'select', placeholder: 'Select debit', options: ACCOUNTS },
  { name: 'credit', label: 'Credit', type: 'select', placeholder: 'Select credit', options: ACCOUNTS },
  { name: 'date', label: 'Date', type: 'date' },
  { name: 'branch', label: 'Branch', type: 'select', options: BRANCHES },
  { name: 'description', label: 'Description', type: 'select', placeholder: 'Select description', options: DESCRIPTIONS },
];

function createInitialValues() {
  return {
    accountType: 'Cash in hand',
    debit: '',
    credit: '',
    date: todayIsoDate(),
    branch: 'Riyadh Central',
    description: '',
  };
}

export default function EntryEditorView({ screen }) {
  const navigate = useNavigate();
  const { push } = useToast();
  const [values, setValues] = useState(createInitialValues);
  const [errors, setErrors] = useState({});

  function update(name, value) {
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: '' }));
  }

  function handleSubmit() {
    const nextErrors = {};
    FIELDS.forEach((field) => {
      if (!String(values[field.name] || '').trim()) nextErrors[field.name] = 'This field is required';
    });
    if (values.debit && values.credit && values.debit === values.credit) {
      nextErrors.credit = 'Debit and credit accounts must be different';
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      push('Please complete the journal entry.', 'warning');
      return;
    }
    push('Journal entry saved in demo state.');
    navigate(screen.ctaTo || '/business-admin/chart-of-accounts-and-journals/journal-list');
  }

  return (
    <FinanceFormCard
      title="Entry editor"
      date={formatDisplayDate()}
      fields={FIELDS}
      values={values}
      errors={errors}
      onChange={update}
      onPreview={() => navigate('/business-admin/chart-of-accounts-and-journals/general-ledger')}
      onSubmit={handleSubmit}
    />
  );
}
