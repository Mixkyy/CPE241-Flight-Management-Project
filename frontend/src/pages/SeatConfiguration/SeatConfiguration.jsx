import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DataTable from '../../components/DataTable.jsx';
import SearchBar from '../../components/SearchBar.jsx';
import Modal from '../../components/Modal.jsx';
import { IconPlus, IconDots } from '../../components/Icons.jsx';
import { seatConfigApi } from '../../api/resources.js';
import './SeatConfiguration.css';

export default function SeatConfiguration() {
  const navigate = useNavigate();
  const [rows, setRows] = useState([]);
  const [q, setQ] = useState('');
  const [view, setView] = useState(null);

  useEffect(() => {
    seatConfigApi.list().then(setRows);
  }, []);

  const filtered = rows.filter((r) => r.no.toLowerCase().includes(q.toLowerCase()));

  const columns = [
    { key: 'no', header: 'Aircraft No.', render: (r) => <span className="strong">{r.no}</span> },
    { key: 'model', header: 'Aircraft Model' },
    { key: 'totalSeats', header: 'Total Seats' },
    { key: 'classes', header: 'Classes' },
    {
      key: 'action',
      header: 'Action',
      render: (r) => (
        <IconDots
          width={16}
          height={16}
          className="table-action"
          onClick={(e) => { e.stopPropagation(); setView(r); }}
        />
      ),
    },
  ];

  // breakdown for the view modal (falls back to derived split)
  const breakdown = view
    ? (view.classes.includes('F')
        ? { first: 20, business: 80, economy: view.totalSeats - 100 }
        : { business: Math.round(view.totalSeats * 0.2), economy: view.totalSeats - Math.round(view.totalSeats * 0.2) })
    : null;

  return (
    <div>
      <div className="page-head">
        <h1 className="page-title">Seat Configuration</h1>
      </div>

      <div className="page-toolbar">
        <SearchBar value={q} onChange={setQ} placeholder="Search By Aircraft ID..." />
        <button className="btn btn-primary" onClick={() => navigate('/seat-configuration/new')}>
          <IconPlus width={15} height={15} /> Configure Aircraft
        </button>
      </div>

      <div className="panel">
        <DataTable columns={columns} rows={filtered} onRowClick={(r) => setView(r)} />
      </div>

      <Modal open={!!view} onClose={() => setView(null)} width={560} title={view?.no}>
        {breakdown && (
          <>
            <div className="seat-summary">
              {breakdown.first != null && (
                <div className="ss-col"><span className="ss-cap">First Class</span><span className="ss-val">{breakdown.first}</span></div>
              )}
              <div className="ss-col"><span className="ss-cap">Business Class</span><span className="ss-val">{breakdown.business}</span></div>
              <div className="ss-col"><span className="ss-cap">Economy Class</span><span className="ss-val">{breakdown.economy}</span></div>
            </div>
            <SeatMap />
            <div className="seat-class-label">First Class</div>
          </>
        )}
      </Modal>
    </div>
  );
}

function SeatMap() {
  const rows = [1, 2, 3, 4, 5];
  return (
    <div className="seat-map">
      {rows.map((r) => (
        <div className="seat-row" key={r}>
          <span className="seat-rownum">{r}</span>
          <div className="seat-pair">
            <span className="seat">{r}A</span>
            <span className="seat">{r}B</span>
          </div>
          <span className="seat-aisle" />
          <div className="seat-pair">
            <span className="seat">{r}C</span>
            <span className="seat">{r}D</span>
          </div>
        </div>
      ))}
    </div>
  );
}
