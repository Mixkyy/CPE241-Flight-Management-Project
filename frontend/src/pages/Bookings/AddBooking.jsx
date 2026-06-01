import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Stepper from '../../components/Stepper.jsx';
import Section from '../../components/Section.jsx';
import Avatar from '../../components/Avatar.jsx';
import { ClassBadge } from '../../components/StatusBadge.jsx';
import { IconChevronRight, IconCalendar } from '../../components/Icons.jsx';
import {
  airportsApi,
  flightsApi,
  flightPricesApi,
  seatClassesApi,
  paymentMethodsApi,
  passengersApi,
  bookingsApi,
  bookingPassengersApi,
  bookingSegmentsApi,
  paymentsApi,
  paymentLinesApi,
} from '../../api/resources.js';
import './Bookings.css';

const STEPS = ['Trip Details', 'Passengers', 'Seat Class', 'Payment'];
const fmt = (n) => Number(n || 0).toLocaleString('en-US');
const today = () => new Date().toISOString().slice(0, 10);

export default function AddBooking() {
  const navigate = useNavigate();

  // reference data
  const [airports, setAirports] = useState([]);
  const [seatClasses, setSeatClasses] = useState([]);
  const [paymentMethods, setPaymentMethods] = useState([]);

  // wizard state
  const [step, setStep] = useState(0);
  const [paxCount, setPaxCount] = useState(2);
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [travelDate, setTravelDate] = useState(today());
  const [searched, setSearched] = useState(false);
  const [searchResults, setSearchResults] = useState([]);
  const [flight, setFlight] = useState(null);
  const [flightPrices, setFlightPrices] = useState([]);

  const [pax, setPax] = useState([]);
  const [classes, setClasses] = useState([]);

  const [methodId, setMethodId] = useState('');
  const [paymentReference, setPaymentReference] = useState('');

  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    airportsApi.list().then(setAirports);
    seatClassesApi.list().then(setSeatClasses);
    paymentMethodsApi.list().then((m) => {
      setPaymentMethods(m);
      if (m[0]) setMethodId(m[0].id);
    });
    setPaymentReference(`REF-${Date.now().toString().slice(-6)}`);
  }, []);

  const priceFor = (seatClassId) =>
    Number(flightPrices.find((p) => p.seatClassId === seatClassId)?.basePrice || 0);
  const classNameOf = (seatClassId) =>
    seatClasses.find((c) => c.id === seatClassId)?.name || seatClassId;

  const total = useMemo(
    () => classes.reduce((s, c) => s + priceFor(c), 0),
    [classes, flightPrices]
  );

  // ---- step 0 ----
  const doSearch = async () => {
    setError(''); setBusy(true);
    try {
      const results = await flightsApi.search({ from, to });
      const filtered = travelDate
        ? results.filter((r) => String(r.departure).slice(0, 10) === travelDate)
        : results;
      setSearchResults(filtered);
      setSearched(true);
    } catch (err) {
      setError(err.response?.data?.error?.message || err.message || 'Search failed.');
    } finally {
      setBusy(false);
    }
  };

  const selectFlight = async (f) => {
    setBusy(true); setError('');
    try {
      setFlight(f);
      const prices = await flightPricesApi.list({ flightNo: f.no });
      setFlightPrices(prices);
      const defaultClass = prices[0]?.seatClassId || '';
      setPax(Array.from({ length: paxCount }).map(() => ({
        firstName: '', lastName: '', dob: '', country: 'Thailand', passport: '', address: '',
      })));
      setClasses(Array.from({ length: paxCount }).fill(defaultClass));
      setStep(1);
    } catch (err) {
      setError(err.response?.data?.error?.message || err.message || 'Could not load flight prices.');
    } finally {
      setBusy(false);
    }
  };

  // ---- confirm cascade ----
  const confirm = async () => {
    setBusy(true); setError('');
    try {
      // 1. find-or-create each passenger
      const passengerIds = [];
      for (const p of pax) {
        const existing = await passengersApi.findByPassport(p.passport);
        if (existing) {
          passengerIds.push(existing.id);
        } else {
          const created = await passengersApi.create(p);
          passengerIds.push(created.id);
        }
      }

      // 2. create booking
      const booking = await bookingsApi.create({});
      const bookingNo = booking.no;

      // 3 + 4. link passengers and create segments
      for (let i = 0; i < passengerIds.length; i++) {
        const link = await bookingPassengersApi.create({
          bookingNo, passengerId: passengerIds[i],
        });
        await bookingSegmentsApi.create({
          bookingPassengerId: link.id,
          flightNo: flight.no,
          seatClassId: classes[i],
          seatPrice: priceFor(classes[i]),
          status: 'Confirmed',
        });
      }

      // 5. payment + payment line
      const payment = await paymentsApi.create({
        methodId,
        amountPaid: total,
        reference: paymentReference,
      });
      await paymentLinesApi.create({
        paymentNo: payment.no, bookingNo, amountDue: total,
      });

      navigate(`/bookings/${bookingNo}`);
    } catch (err) {
      setError(err.response?.data?.error?.message || err.message || 'Booking failed.');
      setBusy(false);
    }
  };

  return (
    <div className="add-booking">
      <div className="page-head">
        <h1 className="page-title">Bookings</h1>
      </div>

      <div className="card stepper-card">
        <Stepper steps={STEPS} current={step} />
      </div>

      {error && <div className="login-error" style={{ marginBottom: 14 }}>{error}</div>}

      {step === 0 && (
        <div className="card step-card">
          <div className="trip-grid">
            <div className="field">
              <label className="field-label">From</label>
              <select className="select" value={from} onChange={(e) => setFrom(e.target.value)}>
                <option value="">Select an Option</option>
                {airports.map((a) => (
                  <option key={a.code} value={a.code}>{a.code} - {a.name}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label className="field-label">To</label>
              <select className="select" value={to} onChange={(e) => setTo(e.target.value)}>
                <option value="">Select an Option</option>
                {airports.map((a) => (
                  <option key={a.code} value={a.code}>{a.code} - {a.name}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label className="field-label">Travel Date</label>
              <div className="input-icon">
                <input className="input" type="date" value={travelDate} onChange={(e) => setTravelDate(e.target.value)} />
                <IconCalendar width={16} height={16} />
              </div>
            </div>
            <div className="field">
              <label className="field-label">Number of Passengers</label>
              <div className="counter">
                <button type="button" onClick={() => setPaxCount((n) => Math.max(1, n - 1))}>−</button>
                <span>{paxCount}</span>
                <button type="button" onClick={() => setPaxCount((n) => Math.min(9, n + 1))}>+</button>
              </div>
              <span className="field-hint">Maximum 9 per booking</span>
            </div>
          </div>

          {searched && (
            <div className="flight-results">
              <h3 className="results-title">Flights ({searchResults.length})</h3>
              {searchResults.length === 0 && (
                <div className="muted" style={{ fontSize: 13 }}>No flights match your criteria.</div>
              )}
              {searchResults.map((f) => (
                <div className="result-card" key={f.no}>
                  <div className="result-time">
                    <div className="time">{f.depTime}</div>
                    <div className="ap">{f.from}</div>
                  </div>
                  <div className="result-path">
                    <span className="dot" /><span className="line" /><span className="plane">✈</span><span className="line" /><span className="dot" />
                  </div>
                  <div className="result-time right">
                    {f.overnight && <div className="next-day">+1</div>}
                    <div className="time">{f.arrTime}</div>
                    <div className="ap">{f.to}</div>
                  </div>
                  <div className="result-info">
                    <div className="result-no">{f.no}</div>
                    <div className="result-route">{f.route}</div>
                    <div className="result-dur">{f.duration}</div>
                  </div>
                  <button
                    className="btn btn-primary btn-sm select-btn"
                    onClick={() => selectFlight(f)}
                    disabled={busy}
                  >
                    Select <IconChevronRight width={14} height={14} />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="form-actions">
            <button className="btn btn-ghost" onClick={() => navigate('/bookings')}>Cancel</button>
            <div className="grow" />
            <button className="btn btn-primary" onClick={doSearch} disabled={busy || !from || !to}>
              {busy ? 'Searching…' : 'Search'}
            </button>
          </div>
        </div>
      )}

      {step === 1 && (
        <div>
          {pax.map((p, i) => (
            <Section
              key={i}
              title={<span className="pax-num"><span className="pax-badge">{i + 1}</span> Passenger {i + 1}</span>}
            >
              <div className="grid-4">
                <Field label="Name" req value={p.firstName} onChange={(v) => updatePax(i, 'firstName', v)} />
                <Field label="Surname" req value={p.lastName} onChange={(v) => updatePax(i, 'lastName', v)} />
                <Field label="Date of Birth" req placeholder="YYYY-MM-DD" value={p.dob} onChange={(v) => updatePax(i, 'dob', v)} />
                <Field label="Nationality" req value={p.country} onChange={(v) => updatePax(i, 'country', v)} />
              </div>
              <div className="grid-2" style={{ marginTop: 14 }}>
                <Field label="Passport ID" req value={p.passport} onChange={(v) => updatePax(i, 'passport', v)} />
                <Field label="Address" req value={p.address} onChange={(v) => updatePax(i, 'address', v)} />
              </div>
            </Section>
          ))}
          <div className="form-actions">
            <button className="btn btn-ghost" onClick={() => setStep(0)}>Back</button>
            <div className="grow" />
            <button className="btn btn-primary" onClick={() => setStep(2)} disabled={pax.some(noBlankPax)}>Next</button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div>
          <Section title="Seat Class" className="no-pad">
            <table className="data-table">
              <thead>
                <tr><th>Passenger</th><th>Seat Class</th><th>Seat Price</th></tr>
              </thead>
              <tbody>
                {pax.map((p, i) => (
                  <tr key={i}>
                    <td>
                      <div className="pax-cell">
                        <Avatar name={`${p.firstName} ${p.lastName}`} size={24} />
                        <span>{p.firstName} {p.lastName}</span>
                      </div>
                    </td>
                    <td>
                      <select
                        className="select"
                        style={{ maxWidth: 280 }}
                        value={classes[i] || ''}
                        onChange={(e) => updateClass(i, e.target.value)}
                      >
                        {flightPrices.map((fp) => (
                          <option key={fp.seatClassId} value={fp.seatClassId}>
                            {classNameOf(fp.seatClassId)} ({fmt(fp.basePrice)})
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <input className="input" style={{ maxWidth: 160 }} value={fmt(priceFor(classes[i]))} readOnly />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="total-bar">
              <div className="total-bar-col"><span className="total-bar-cap">Passengers</span><span>{pax.length}</span></div>
              <div className="total-bar-col"><span className="total-bar-cap">Total Price</span><span className="total-bar-value">{fmt(total)}</span></div>
            </div>
          </Section>
          <div className="form-actions">
            <button className="btn btn-ghost" onClick={() => setStep(1)}>Back</button>
            <div className="grow" />
            <button className="btn btn-primary" onClick={() => setStep(3)} disabled={classes.some((c) => !c)}>Next</button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div>
          <Section title="Passenger">
            <div className="pax-list">
              {pax.map((p, i) => (
                <div className="pax-row" key={i}>
                  <Avatar name={`${p.firstName} ${p.lastName}`} size={34} />
                  <div>
                    <div className="pax-name">{p.firstName} {p.lastName}</div>
                    <div className="pax-meta">Passport ID: {p.passport}</div>
                  </div>
                </div>
              ))}
            </div>
          </Section>

          <Section title="Itinerary" className="no-pad">
            <table className="data-table itinerary-table">
              <thead>
                <tr><th>Flight</th><th>Route</th><th>Passenger</th><th>Class</th><th style={{ textAlign: 'right' }}>Price</th></tr>
              </thead>
              <tbody>
                {pax.map((p, i) => (
                  <tr key={i}>
                    <td className="strong">{flight?.no}</td>
                    <td>{flight ? `${flight.from} – ${flight.to}` : ''}</td>
                    <td>{p.firstName} {p.lastName?.[0]}.</td>
                    <td><ClassBadge>{classNameOf(classes[i])}</ClassBadge></td>
                    <td style={{ textAlign: 'right' }}>{fmt(priceFor(classes[i]))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="total-bar">
              <div className="total-bar-col"><span className="total-bar-cap">Total Price</span><span className="total-bar-value">{fmt(total)}</span></div>
            </div>
          </Section>

          <Section title="Payment">
            <div className="method-grid">
              {paymentMethods.map((m) => (
                <button
                  key={m.id}
                  className={'method-card' + (methodId === m.id ? ' method-card-on' : '')}
                  onClick={() => setMethodId(m.id)}
                >
                  <MethodIcon method={m.name} />
                  <span>{m.name}</span>
                </button>
              ))}
            </div>
            <div className="grid-2" style={{ marginTop: 16 }}>
              <div className="field">
                <label className="field-label">Payment Reference No.</label>
                <input className="input" value={paymentReference} onChange={(e) => setPaymentReference(e.target.value)} />
              </div>
              <div className="field">
                <label className="field-label">Amount Receive<span className="req">*</span></label>
                <input className="input" value={fmt(total)} readOnly />
                <span className="field-hint">Enter the amount transferred</span>
              </div>
            </div>
          </Section>

          <div className="form-actions">
            <button className="btn btn-ghost" onClick={() => setStep(2)} disabled={busy}>Back</button>
            <div className="grow" />
            <button className="btn btn-primary" onClick={confirm} disabled={busy || !methodId}>
              {busy ? 'Booking…' : 'Confirm Booking'}
            </button>
          </div>
        </div>
      )}
    </div>
  );

  function updatePax(i, key, val) {
    setPax((arr) => arr.map((p, idx) => (idx === i ? { ...p, [key]: val } : p)));
  }
  function updateClass(i, val) {
    setClasses((arr) => arr.map((c, idx) => (idx === i ? val : c)));
  }
}

const noBlankPax = (p) => !p.firstName || !p.lastName || !p.dob || !p.passport;

function Field({ label, req, placeholder, value, onChange }) {
  return (
    <div className="field">
      <label className="field-label">{label}{req && <span className="req">*</span>}</label>
      <input
        className="input"
        placeholder={placeholder}
        value={value ?? ''}
        onChange={onChange ? (e) => onChange(e.target.value) : undefined}
        required={req}
      />
    </div>
  );
}

function MethodIcon({ method }) {
  const p = {
    width: 26, height: 26, viewBox: '0 0 24 24', fill: 'none',
    stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round',
    className: 'method-icon',
  };
  const name = String(method).toLowerCase();
  if (name.includes('bank') || name.includes('transfer'))
    return (<svg {...p}><path d="M3 21h18M4 10h16M5 10l7-6 7 6M6 10v8M10 10v8M14 10v8M18 10v8" /></svg>);
  if (name.includes('cash'))
    return (<svg {...p}><rect x="2" y="6" width="20" height="12" rx="2" /><circle cx="12" cy="12" r="2.5" /></svg>);
  if (name.includes('card') || name.includes('credit'))
    return (<svg {...p}><rect x="2" y="5" width="20" height="14" rx="2" /><path d="M2 10h20M6 15h4" /></svg>);
  return (<svg {...p}><path d="M5 3h11l3 3v15l-2-1.3L16 21l-2-1.3L12 21l-2-1.3L8 21l-2-1.3L5 21V3z" /><path d="M8 8h7M8 12h7" /></svg>);
}
