const TONES = { Selected: 'good', Rejected: 'critical', Withdrawn: 'muted' };

export default function StatusBadge({ status }) {
  return <span className={`badge badge--${TONES[status] ?? 'active'}`}>{status}</span>;
}
