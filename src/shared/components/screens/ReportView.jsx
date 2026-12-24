import TableView from './TableView.jsx';
import { getCollection } from '../../mock-data/index.js';

export default function ReportView({ screen }) {
  const sample = getCollection(screen.data)[0] || {};
  const inferred = Object.keys(sample)
    .filter((key) => key !== 'id')
    .slice(0, 4)
    .map((key) => ({ key, label: key.toUpperCase() }));

  return <TableView screen={{ ...screen, columns: screen.columns || inferred }} />;
}
