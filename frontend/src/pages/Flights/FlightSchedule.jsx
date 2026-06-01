import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import StatusBadge from '../../components/StatusBadge.jsx';
import { IconPlus, IconCalendar } from '../../components/Icons.jsx';
import { flightsApi } from '../../api/resources.js';
import './Flights.css';

export default function FlightSchedule() {
  const navigate = useNavigate();
  const [flights, setFlights] = useState([]);

  useEffect(() => {
    flightsApi.list().then(setFlights);
  }, []);

  return (
    <div>
      <div className="page-head">
        <h1 className="page-title">Flight Schedule</h1>
      </div>

      <div className="page-toolbar">
        <div className="input-icon" style={{ width: 180 }}>
          <input className="input" defaultValue="26/03/2026" />
          <IconCalendar width={16} height={16} />
        </div>
        <select className="select" style={{ maxWidth: 320 }}>
          <option>All Route</option>
        </select>
        <div className="grow" />
        <select className="select" style={{ maxWidth: 150 }}>
          <option>Status</option>
          <option>Scheduled</option>
          <option>Departed</option>
          <option>Delayed</option>
          <option>Arrived</option>
        </select>
        <button className="btn btn-primary" onClick={() => navigate('/flights/new')}>
          <IconPlus width={15} height={15} /> Add Flight
        </button>
      </div>

      <div className="flight-board">
        {flights.map((f) => (
          <div className="flight-card" key={f.no}>
            <div className="fc-left">
              <div className="fc-time">{f.depTime}</div>
              <div className="fc-ap">{f.from}</div>
              <StatusBadge status={f.status} />
              <div className="fc-load">
                <div className={`fc-bar fc-bar-${f.bar}`} style={{ width: `${f.load * 100}%` }} />
              </div>
            </div>

            <div className="fc-path">
              <span className="dot" />
              <span className="line" />
              <span className="plane">✈</span>
              <span className="line" />
              <span className="dot" />
            </div>

            <div className="fc-right">
              <div className="fc-time">
                {f.overnight && <span className="fc-nextday">+1</span>}
                {f.arrTime}
              </div>
              <div className="fc-ap">{f.to}</div>
            </div>

            <div className="fc-meta">
              <div className="fc-no">{f.no}</div>
              <div className="fc-route">{f.route} · {f.duration}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
