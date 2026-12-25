import { useNavigate } from 'react-router-dom';
import Icon from '../Icon.jsx';
import StatusBadge from '../StatusBadge.jsx';
import { getCollection } from '../../mock-data/index.js';
import { formatDisplayDate } from '../../utils/dates.js';

export default function VoucherHistoryView({ screen }) {
  const navigate = useNavigate();
  const rows = getCollection(screen.data || 'voucherHistory');

  function openDetail(row) {
    navigate(`/business-admin/vouchers-and-payments/detail?id=${encodeURIComponent(row.id)}`);
  }

  return (
    <section className="overflow-hidden rounded-[22px] border border-[#e6edf6] bg-white shadow-[0_12px_32px_rgba(20,40,80,0.04)]">
      <div className="flex items-center justify-between gap-3 px-5 py-5 md:px-7">
        <h2 className="text-[22px] font-semibold tracking-tight text-ink">History</h2>
        <p className="text-sm text-[#8aa0b8]">{formatDisplayDate()}</p>
      </div>
      <div className="divide-y divide-[#f1f4f8] md:hidden">
        {rows.map((row) => (
          <button
            key={row.id}
            type="button"
            className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left"
            onClick={() => openDetail(row)}
          >
            <div className="min-w-0">
              <p className="text-sm font-semibold text-brand">{row.reference}</p>
              <p className="mt-1 text-sm font-semibold text-ink">{row.name}</p>
              <p className="mt-1 text-xs text-muted">
                {row.summary} · {row.updated}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <StatusBadge>{row.status}</StatusBadge>
              <Icon name="chevron" className="h-4 w-4 text-[#b7c4d6]" />
            </div>
          </button>
        ))}
      </div>
      <div className="hidden overflow-x-auto md:block">
        <table className="min-w-[640px] w-full text-left">
          <thead>
            <tr className="border-y border-[#eef2f7] bg-[#f7f9fc] text-[11px] font-semibold tracking-[0.12em] text-[#8aa0b8]">
              <th className="px-5 py-3 font-semibold md:px-7">REFERENCE</th>
              <th className="px-4 py-3 font-semibold">VOUCHERS</th>
              <th className="px-4 py-3 font-semibold">SUMMARY</th>
              <th className="px-4 py-3 font-semibold">UPDATED</th>
              <th className="px-4 py-3 font-semibold">STATUS</th>
              <th className="px-4 py-3">
                <span className="sr-only">Open</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr
                key={row.id}
                className="cursor-pointer border-b border-[#f1f4f8] last:border-b-0 hover:bg-[#f8faff]"
                onClick={() => openDetail(row)}
              >
                <td className="px-5 py-4 text-sm font-semibold text-brand md:px-7">{row.reference}</td>
                <td className="px-4 py-4 text-sm font-semibold text-ink">{row.name}</td>
                <td className="px-4 py-4 text-sm text-muted">{row.summary}</td>
                <td className="px-4 py-4 text-sm text-muted">{row.updated}</td>
                <td className="px-4 py-4">
                  <StatusBadge>{row.status}</StatusBadge>
                </td>
                <td className="px-4 py-4 text-right">
                  <Icon name="chevron" className="ml-auto h-4 w-4 text-[#b7c4d6]" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
