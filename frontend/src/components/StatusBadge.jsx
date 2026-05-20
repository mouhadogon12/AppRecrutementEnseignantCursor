import { STATUS_LABELS, STATUS_VARIANT } from '../constants';

export default function StatusBadge({ status }) {
  const label = STATUS_LABELS[status] ?? status;
  const variant = STATUS_VARIANT[status] ?? 'neutral';

  return <span className={`status-badge status-badge--${variant}`}>{label}</span>;
}
