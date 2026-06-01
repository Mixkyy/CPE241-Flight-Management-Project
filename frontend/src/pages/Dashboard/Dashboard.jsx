import { useEffect, useState } from 'react';
import DataTable from '../../components/DataTable.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import {
  IconBooking,
  IconPlane,
  IconAircraftType,
  IconPassenger,
} from '../../components/Icons.jsx';
import { bookingsApi, flightsApi } from '../../api/resources.js';
import './Dashboard.css';

const fmt = (n) => n.toLocaleString('en-US');

const stats = [
  { label: 'Total Bookings', value: '1,016', delta: '+12% this month', Icon: IconBooking, tone: 'blue' },
  { label: 'Active Flights', value: '48', delta: '4 departing today', Icon: IconPlane, tone: 'teal' },
  { label: 'Aircraft', value: '15', delta: '13 active · 2 maintenance', Icon: IconAircraftType, tone: 'amber' },
  { label: 'Passengers', value: '3,420', delta: '+208 this week', Icon: IconPassenger, tone: 'violet' },
];

export default function Dashboard() {
  const [bookings, setBookings] = useState([]);
  const [flights, setFlights] = useState([]);

  useEffect(() => {
    bookingsApi.list().then((b) => setBookings(b.slice(0, 6)));
    flightsApi.list().then(setFlights);
  }, []);

  const bookingCols = [
    { key: 'no', header: 'Booking No.', render: (r) => <span className="strong">{r.no}</span> },
    { key: 'flightNo', header: 'Flight' },
    { key: 'route', header: 'Route', render: (r) => `${r.from} → ${r.to}` },
    { key: 'total', header: 'Total', render: (r) => fmt(r.total) },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
  ];

  return (
    <div>
      <div className="page-head">
        <h1 className="page-title">Dashboard</h1>
      </div>

      <div className="stat-grid">
        {stats.map((s) => (
          <div className="stat-card" key={s.label}>
            <div className={`stat-icon stat-icon-${s.tone}`}>
              <s.Icon width={20} height={20} />
            </div>
            <div className="stat-body">
              <div className="stat-label">{s.label}</div>
              <div className="stat-value">{s.value}</div>
              <div className="stat-delta">{s.delta}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="dash-cols">
        <div className="panel dash-panel">
          <div className="dash-panel-head">Recent Bookings</div>
          <DataTable columns={bookingCols} rows={bookings} />
        </div>

        <div className="panel dash-panel">
          <div className="dash-panel-head">Today's Flights</div>
          <div className="dash-flights">
            {flights.map((f) => (
              <div className="dash-flight" key={f.no}>
                <div>
                  <div className="df-no">{f.no}</div>
                  <div className="df-route">{f.route}</div>
                </div>
                <div className="df-time">
                  <span>{f.depTime} – {f.arrTime}</span>
                  <StatusBadge status={f.status} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
