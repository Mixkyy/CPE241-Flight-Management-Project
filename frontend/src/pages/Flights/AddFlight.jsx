import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Section from '../../components/Section.jsx';
import { IconCalendar } from '../../components/Icons.jsx';
import {
  airportsApi,
  aircraftsApi,
  seatClassesApi,
  seatConfigApi,
  flightsApi,
  flightPricesApi,
} from '../../api/resources.js';
import './Flights.css';

export default function AddFlight() {
  const navigate = useNavigate();
  const [airports, setAirports] = useState([]);
  const [aircraft, setAircraft] = useState([]);
  const [seatClasses, setSeatClasses] = useState([]);
  const [config, setConfig] = useState([]);

  const [form, setForm] = useState({
    no: '',
    from: '',
    to: '',
    departure: '',
    duration: '',
    aircraftId: '',
    status: 'Scheduled',
  });
  const [prices, setPrices] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    airportsApi.list().then(setAirports);
    aircraftsApi.list().then(setAircraft);
    seatClassesApi.list().then(setSeatClasses);
  }, []);

  useEffect(() => {
    if (!form.aircraftId) { setConfig([]); return; }
    seatConfigApi.breakdown(form.aircraftId).then(setConfig);
  }, [form.aircraftId]);

  const arrival = useMemo(() => {
    if (!form.departure || !form.duration) return '';
    const dep = new Date(form.departure);
    if (Number.isNaN(dep.getTime())) return '';
    const arr = new Date(dep.getTime() + Number(form.duration) * 60000);
    return arr.toISOString().slice(0, 16).replace('T', ' ');
  }, [form.departure, form.duration]);

  const classNameOf = (id) => seatClasses.find((c) => c.id === id)?.name || id;

  const update = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async (e) => {
    e.preventDefault();
    setError(''); setBusy(true);
    try {
      await flightsApi.create({
        no: form.no,
        from: form.from,
        to: form.to,
        departure: form.departure,
        duration: Number(form.duration),
        aircraftId: form.aircraftId,
        status: form.status,
      });
      // create price rows for whatever was filled in
      for (const cfg of config) {
        const p = prices[cfg.seatClassId];
        if (p && Number(p) > 0) {
          await flightPricesApi.create({
            flightNo: form.no,
            seatClassId: cfg.seatClassId,
            basePrice: Number(p),
          });
        }
      }
      navigate('/flights');
    } catch (err) {
      setError(err.response?.data?.error?.message || err.message || 'Save failed.');
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit}>
      <div className="page-head">
        <h1 className="page-title">Flight Schedule</h1>
      </div>

      <Section title="Flight Details" dark>
        {error && <div className="login-error" style={{ marginBottom: 14 }}>{error}</div>}
        <div className="grid-flight">
          <Field label="Flight No." req placeholder="eg.TG900" value={form.no} onChange={(v) => update('no', v)} />

          <div className="field">
            <label className="field-label">Aircraft ID<span className="req">*</span></label>
            <select className="select" value={form.aircraftId} onChange={(e) => update('aircraftId', e.target.value)} required>
              <option value="">Select</option>
              {aircraft.map((a) => (
                <option key={a.no} value={a.no}>{a.no} ({a.status})</option>
              ))}
            </select>
          </div>

          <div className="field">
            <label className="field-label">Departure Airport<span className="req">*</span></label>
            <select className="select" value={form.from} onChange={(e) => update('from', e.target.value)} required>
              <option value="">Select</option>
              {airports.map((a) => (
                <option key={a.code} value={a.code}>{a.code} - {a.name}</option>
              ))}
            </select>
          </div>

          <div className="field">
            <label className="field-label">Destination Airport<span className="req">*</span></label>
            <select className="select" value={form.to} onChange={(e) => update('to', e.target.value)} required>
              <option value="">Select</option>
              {airports.map((a) => (
                <option key={a.code} value={a.code}>{a.code} - {a.name}</option>
              ))}
            </select>
          </div>

          <div className="field">
            <label className="field-label">Departure Date and Time<span className="req">*</span></label>
            <div className="input-icon">
              <input
                className="input"
                type="datetime-local"
                value={form.departure}
                onChange={(e) => update('departure', e.target.value)}
                required
              />
              <IconCalendar width={16} height={16} />
            </div>
          </div>

          <Field
            label="Flight Duration (minutes)"
            req
            placeholder="eg.85"
            type="number"
            value={form.duration}
            onChange={(v) => update('duration', v)}
          />

          <div className="field">
            <label className="field-label">Arrival Time (computed)</label>
            <input className="input" value={arrival} readOnly />
          </div>

          <div className="field">
            <label className="field-label">Status<span className="req">*</span></label>
            <select className="select" value={form.status} onChange={(e) => update('status', e.target.value)}>
              <option>Scheduled</option>
              <option>Departed</option>
              <option>Arrived</option>
              <option>Delayed</option>
              <option>Cancelled</option>
            </select>
          </div>
        </div>

        <h4 className="subsection-title">Seat Pricing <span className="req">*</span></h4>
        {!form.aircraftId && <div className="muted" style={{ fontSize: 13 }}>Select an aircraft to see seat classes.</div>}
        {form.aircraftId && config.length === 0 && (
          <div className="muted" style={{ fontSize: 13 }}>No seat configuration found for this aircraft. Configure it first in Seat Configuration.</div>
        )}
        {config.length > 0 && (
          <table className="data-table pricing-table">
            <thead>
              <tr><th>Seat Class</th><th>Capacity</th><th>Base Price</th></tr>
            </thead>
            <tbody>
              {config.map((c) => (
                <tr key={c.seatClassId}>
                  <td>{c.seatClassId} - {classNameOf(c.seatClassId)}</td>
                  <td>{c.capacity}</td>
                  <td>
                    <input
                      className="input"
                      type="number"
                      style={{ maxWidth: 200 }}
                      placeholder="0"
                      value={prices[c.seatClassId] || ''}
                      onChange={(e) => setPrices((p) => ({ ...p, [c.seatClassId]: e.target.value }))}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Section>

      <div className="form-actions">
        <button type="button" className="btn btn-ghost" onClick={() => navigate('/flights')}>Cancel</button>
        <div className="grow" />
        <button type="submit" className="btn btn-primary" disabled={busy}>
          {busy ? 'Saving…' : 'Save Flight'}
        </button>
      </div>
    </form>
  );
}

function Field({ label, req, placeholder, value, onChange, type }) {
  return (
    <div className="field">
      <label className="field-label">{label}{req && <span className="req">*</span>}</label>
      <input
        className="input"
        type={type || 'text'}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required={req}
      />
    </div>
  );
}
