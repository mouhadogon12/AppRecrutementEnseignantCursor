import { CAMPAIGN_STATUS_LABELS, CAMPAIGN_STATUS_VARIANT } from '../constants';

export default function CampaignStatusBadge({ status }) {
  const label = CAMPAIGN_STATUS_LABELS[status] ?? status;
  const variant = CAMPAIGN_STATUS_VARIANT[status] ?? 'neutral';

  return <span className={`status-badge status-badge--${variant}`}>{label}</span>;
}
