import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Section from '../../components/Section.jsx';
import { IconPlus, IconChevronRight } from '../../components/Icons.jsx';
import { aircraftsApi, seatClassesApi, seatConfigApi } from '../../api/resources.js';
import './SeatConfiguration.css';

export default function ConfigAircraftSeat() {
  const navigate = useNavigate();
  const [aircraft, setAircraft] = useState([]);
  const [seatClasses, setSeatClasses] = useState([]);
  const [aircraftId, setAircraftId] = useState('');
  const [rows, setRows] = useState([{ id: '', capacity: '' }]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    aircraftsApi.list().then(setAircraft);
    seatClassesApi.list().then(setSeatClasses);
  }, []);

  // when aircraft changes, preload its existing config
  useEffect(() => {
    if (!aircraftId) { setRows([{ id: '', capacity: '' }]); return; }
    seatConfigApi.breakdown(aircraftId).then((existing) => {
      if (existing.length) {
        setRows(existing.map((c) => ({ id: c.seatClassId, capacity: String(c.capacity) })));
      } else {
        setRows([{ id: seatClasses[0]?.id || '', capacity: '' }]);
      }
    });
  }, [aircraftId, seatClasses]);

  const total = rows.reduce((s, r) => s + (Number(r.capacity) || 0), 0);
  const addRow = () => setRows((r) => [...r, { id: '', capacity: '' }]);
  const removeRow = (i) => setRows((r) => r.filter((_, idx) => idx !== i));
  const updateRow = (i, key, val) =>
    setRows((arr) => arr.map((r, idx) => (idx === i ? { ...r, [key]: val } : r)));

  const save = async (e) => {
    e.preventDefault();
    setError(''); setBusy(true);
    try {
      for (const r of rows) {
        if (!r.id || !r.capacity) continue;
        await seatConfigApi.create({
          aircraftId,
          seatClassId: r.id,
          capacity: Number(r.capacity),
        });
      }
      navigate('/seat-configuration');
    } catch (err) {
      setError(err.response?.data?.error?.message || err.message || 'Save failed.');
      setBusy(false);
    }
  };

  return (
    <form onSubmit={save}>
      <div className="page-head">
        <h1 className="page-title">Seat Configuration</h1>
      </div>

      <Section title="Aircraft Seat Configuration" dark className="no-pad-foot">
        <div className="section-pad">
          {error && <div className="login-error" style={{ marginBottom: 14 }}>{error}</div>}

          <div className="field" style={{ maxWidth: 360 }}>
            <label className="field-label">Aircraft ID<span className="req">*</span></label>
            <select className="select" value={aircraftId} onChange={(e) => setAircraftId(e.target.value)} required>
              <option value="">Select</option>
              {aircraft.map((a) => (
                <option key={a.no} value={a.no}>{a.no}</option>
              ))}
            </select>
          </div>

          <h4 className="subsection-title">Seat Class Configuration <span className="req">*</span></h4>
          <div className="seat-config-head">
            <span>Seat Class</span>
            <span>Seat Capacity</span>
            <span />
          </div>
          {rows.map((r, i) => (
            <div className="seat-config-row" key={i}>
              <select className="select" value={r.id} onChange={(e) => updateRow(i, 'id', e.target.value)}>
                <option value="">Select</option>
                {seatClasses.map((c) => (
                  <option key={c.id} value={c.id}>{c.id} - {c.name}</option>
                ))}
              </select>
              <input
                className="input"
                type="number"
                placeholder="0"
                value={r.capacity}
                onChange={(e) => updateRow(i, 'capacity', e.target.value)}
              />
              <button type="button" className="row-chevron" onClick={() => removeRow(i)} title="Remove row">
                <IconChevronRight width={16} height={16} />
              </button>
            </div>
          ))}
          <button type="button" className="add-class-link" onClick={addRow}>
            <IconPlus width={14} height={14} /> Add Seat Class
          </button>
        </div>

        <div className="total-bar">
          <div className="total-bar-col">
            <span className="total-bar-cap">Total Seats</span>
            <span className="total-bar-value">{total}</span>
          </div>
        </div>
      </Section>

      <div className="form-actions">
        <div className="grow" />
        <button type="button" className="btn btn-ghost" onClick={() => navigate('/seat-configuration')}>Cancel</button>
        <button type="submit" className="btn btn-primary" disabled={busy || !aircraftId}>
          {busy ? 'Saving…' : 'Save Configuration'}
        </button>
      </div>
    </form>
  );
}
