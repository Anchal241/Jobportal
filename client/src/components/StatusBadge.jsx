const STATUS_CLASS_MAP = {
  Pending: 'status-pending',
  Shortlisted: 'status-shortlisted',
  Selected: 'status-selected',
  Rejected: 'status-rejected',
};

export default function StatusBadge({ status }) {
  const badgeClass = STATUS_CLASS_MAP[status] || 'status-pending';
  return <span className={`status-badge ${badgeClass}`}>{status}</span>;
}
