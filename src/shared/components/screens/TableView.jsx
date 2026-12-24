import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardCard from '../DashboardCard.jsx';
import DataTable from '../DataTable.jsx';
import SearchBar from '../SearchBar.jsx';
import Select from '../Select.jsx';
import { getCollection } from '../../mock-data/index.js';
import { nextScreenPath } from '../../utils/screens.js';

export default function TableView({ screen }) {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('All');

  const columns = screen.columns || [];
  const rows = getCollection(screen.data);
  const statusKey = columns.find((column) => column.key === 'status')?.key;

  const filtered = useMemo(() => {
    return rows.filter((row) => {
      const haystack = Object.values(row).join(' ').toLowerCase();
      const matchesQuery = haystack.includes(query.toLowerCase());
      const matchesStatus = status === 'All' || !statusKey || row[statusKey] === status;
      return matchesQuery && matchesStatus;
    });
  }, [rows, query, status, statusKey]);

  const statuses = ['All', ...new Set(rows.map((row) => row[statusKey]).filter(Boolean))];

  function openRecord(path, row) {
    if (!path) return;
    const id = row.id ?? row.name;
    navigate(id == null ? path : `${path}?id=${encodeURIComponent(id)}`);
  }

  return (
    <DashboardCard
      title={screen.screen}
      action={<span className="text-sm font-medium text-brand">{filtered.length} records</span>}
    >
      <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <SearchBar value={query} onChange={setQuery} />
        {statusKey ? (
          <Select
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            options={statuses}
            className="md:w-48"
          />
        ) : null}
      </div>
      <DataTable
        label={screen.screen}
        columns={columns}
        rows={filtered}
        pagination
        onDetail={screen.detailTo ? (row) => openRecord(screen.detailTo, row) : undefined}
        onEdit={screen.editTo ? (row) => openRecord(screen.editTo, row) : undefined}
        onRowClick={
          screen.detailTo || screen.editTo
            ? undefined
            : () => navigate(nextScreenPath(screen))
        }
      />
      <p className="mt-3 text-xs text-muted">Demonstration records only. These values come from project mock data.</p>
    </DashboardCard>
  );
}
