import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DataTable from '../../components/DataTable.jsx';
import SearchBar from '../../components/SearchBar.jsx';
import { passengersApi } from '../../api/resources.js';

export default function Passengers() {
  const navigate = useNavigate();
  const [rows, setRows] = useState([]);
  const [q, setQ] = useState('');

  useEffect(() => {
    passengersApi.list().then(setRows);
  }, []);

  const filtered = rows.filter((p) => p.name.toLowerCase().includes(q.toLowerCase()));

  const columns = [
    { key: 'id', header: 'Passenger ID' },
    { key: 'name', header: 'Name', render: (r) => <span className="strong">{r.name}</span> },
    { key: 'country', header: 'Country' },
    { key: 'passport', header: 'Passport / ID' },
    { key: 'dob', header: 'Date of Birth' },
    {
      key: 'action',
      header: 'Action',
      render: (r) => (
        <span className="link" onClick={() => navigate(`/passengers/${r.id}`)}>view</span>
      ),
    },
  ];

  return (
    <div>
      <div className="page-head">
        <h1 className="page-title">Passenger</h1>
      </div>

      <div className="page-toolbar">
        <SearchBar value={q} onChange={setQ} placeholder="Search By Name" />
      </div>

      <div className="panel">
        <DataTable columns={columns} rows={filtered} onRowClick={(r) => navigate(`/passengers/${r.id}`)} />
      </div>
    </div>
  );
}
