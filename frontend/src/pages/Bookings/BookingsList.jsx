import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DataTable from '../../components/DataTable.jsx';
import SearchBar from '../../components/SearchBar.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import Avatar from '../../components/Avatar.jsx';
import { IconPlus, IconDots } from '../../components/Icons.jsx';
import { bookingsApi } from '../../api/resources.js';
import './Bookings.css';

const fmt = (n) => n.toLocaleString('en-US');

export default function BookingsList() {
  const navigate = useNavigate();
  const [rows, setRows] = useState([]);
  const [q, setQ] = useState('');

  useEffect(() => {
    bookingsApi.list().then(setRows);
  }, []);

  const filtered = rows.filter(
    (b) =>
      b.no.toLowerCase().includes(q.toLowerCase()) ||
      b.flightNo.toLowerCase().includes(q.toLowerCase())
  );

  const columns = [
    { key: 'no', header: 'Booking No.', render: (r) => <span className="strong">{r.no}</span> },
    { key: 'flightNo', header: 'Flight No.' },
    {
      key: 'passengers',
      header: 'Passengers',
      render: (r) => (
        <div className="pax-cell">
          <div className="pax-avatars">
            {Array.from({ length: Math.min(r.passengers, 3) }).map((_, i) => (
              <Avatar key={i} name={`P${r.no}${i}`} size={22} />
            ))}
          </div>
          <span>{r.passengers} passenger{r.passengers > 1 ? 's' : ''}</span>
        </div>
      ),
    },
    { key: 'from', header: 'From' },
    { key: 'to', header: 'To' },
    { key: 'segments', header: 'Segments' },
    { key: 'total', header: 'Total Price', render: (r) => fmt(r.total) },
    { key: 'booked', header: 'Booked Date' },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'action',
      header: 'Action',
      render: () => <IconDots width={16} height={16} className="table-action" />,
    },
  ];

  return (
    <div>
      <div className="page-head">
        <h1 className="page-title">Bookings</h1>
      </div>

      <div className="page-toolbar">
        <SearchBar value={q} onChange={setQ} placeholder="Search Booking..." />
        <button className="btn btn-primary" onClick={() => navigate('/bookings/new')}>
          <IconPlus width={15} height={15} /> Add Booking
        </button>
      </div>

      <div className="panel">
        <DataTable
          columns={columns}
          rows={filtered}
          onRowClick={(r) => navigate(`/bookings/${r.no}`)}
        />
      </div>
    </div>
  );
}
