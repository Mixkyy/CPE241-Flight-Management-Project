import './StatusBadge.css';

const MAP = {
  confirmed: 'green',
  cancelled: 'red',
  canceled: 'red',
  scheduled: 'blue',
  delayed: 'amber',
  delay: 'amber',
  departed: 'teal',
  arrived: 'gray',
  active: 'green',
  maintenance: 'amber',
  inactive: 'gray',
};

export default function StatusBadge({ status, tone }) {
  const key = String(status || '').toLowerCase();
  const color = tone || MAP[key] || 'gray';
  return <span className={`badge badge-${color}`}>{status}</span>;
}

export function ClassBadge({ children }) {
  return <span className="badge badge-class">{children}</span>;
}
