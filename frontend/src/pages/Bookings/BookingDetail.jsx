import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Section from '../../components/Section.jsx';
import StatusBadge, { ClassBadge } from '../../components/StatusBadge.jsx';
import Avatar from '../../components/Avatar.jsx';
import { IconEdit } from '../../components/Icons.jsx';
import { bookingsApi, paymentsApi } from '../../api/resources.js';
import './Bookings.css';

const fmt = (n) => Number(n || 0).toLocaleString('en-US');

export default function BookingDetail() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [paymentRef, setPaymentRef] = useState('');
  const [paymentAmount, setPaymentAmount] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    bookingsApi.get(id).then((d) => {
      setData(d);
      setPaymentRef(d.payment?.ref || '');
      setPaymentAmount(String(d.payment?.amount || 0));
    });
  }, [id]);

  if (!data) return null;
  const total = data.itinerary.reduce((s, i) => s + Number(i.price || 0), 0);

  const save = async (e) => {
    e.preventDefault();
    setError(''); setBusy(true);
    try {
      if (data.payment?.no) {
        await paymentsApi.update(data.payment.no, {
          methodId: undefined, // not changing here
          reference: paymentRef,
          amountPaid: Number(paymentAmount),
        });
      }
      navigate('/bookings');
    } catch (err) {
      setError(err.response?.data?.error?.message || err.message || 'Save failed.');
      setBusy(false);
    }
  };

  return (
    <form className="booking-detail" onSubmit={save}>
      <div className="page-head">
        <h1 className="page-title">Bookings</h1>
      </div>

      {error && <div className="login-error" style={{ marginBottom: 14 }}>{error}</div>}

      <div className="field" style={{ maxWidth: 220, marginBottom: 16 }}>
        <label className="field-label">Booking No.</label>
        <input className="input" value={data.no} readOnly />
      </div>

      <Section title="Passenger" action={<IconEdit width={15} height={15} />}>
        <div className="pax-list">
          {data.passengers.map((p) => (
            <div className="pax-row" key={p.passport || p.name}>
              <Avatar name={p.name} size={36} />
              <div>
                <div className="pax-name">{p.name}</div>
                <div className="pax-meta">Passport ID: {p.passport}</div>
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Itinerary" action={<IconEdit width={15} height={15} />} className="no-pad">
        <table className="data-table itinerary-table">
          <thead>
            <tr>
              <th>Flight</th><th>Route</th><th>Departure</th><th>Arrival</th>
              <th>Passenger</th><th>Class</th><th style={{ textAlign: 'right' }}>Price</th>
            </tr>
          </thead>
          <tbody>
            {data.itinerary.map((i, idx) => (
              <tr key={idx}>
                <td className="strong">{i.flight}</td>
                <td>{i.route}</td>
                <td>{i.departure}</td>
                <td>{i.arrival}</td>
                <td>{i.passenger}</td>
                <td><ClassBadge>{i.cls}</ClassBadge></td>
                <td style={{ textAlign: 'right' }}>{fmt(i.price)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="total-bar">
          <div className="total-bar-label">Total Price</div>
          <div className="total-bar-value">{fmt(total)}</div>
        </div>
      </Section>

      <Section title="Payment" action={<StatusBadge status={data.status} />}>
        <div className="grid-2">
          <div className="field">
            <label className="field-label">Payment Reference No.</label>
            <input className="input" value={paymentRef} onChange={(e) => setPaymentRef(e.target.value)} />
          </div>
          <div className="field">
            <label className="field-label">Amount Receive<span className="req">*</span></label>
            <input className="input" value={paymentAmount} onChange={(e) => setPaymentAmount(e.target.value)} />
            <span className="field-hint">Enter the amount transferred</span>
          </div>
        </div>
      </Section>

      <div className="form-actions">
        <button type="button" className="btn btn-ghost" onClick={() => navigate('/bookings')}>Cancel</button>
        <div className="grow" />
        <button type="submit" className="btn btn-primary" disabled={busy}>
          {busy ? 'Saving…' : 'Save Booking'}
        </button>
      </div>
    </form>
  );
}
