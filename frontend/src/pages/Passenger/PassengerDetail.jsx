import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Section from '../../components/Section.jsx';
import { IconEdit, IconCalendar } from '../../components/Icons.jsx';
import { passengersApi } from '../../api/resources.js';

export default function PassengerDetail() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [form, setForm] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    passengersApi.get(id).then((p) => {
      setForm({
        firstName: p.firstName || '',
        lastName: p.lastName || '',
        dob: p.dob || '',
        country: p.country || 'Thailand',
        passport: p.passport || '',
        address: p.address || '',
      });
    });
  }, [id]);

  const update = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const save = async (e) => {
    e.preventDefault();
    setBusy(true); setError('');
    try {
      await passengersApi.update(id, form);
      navigate('/passengers');
    } catch (err) {
      setError(err.response?.data?.error?.message || err.message || 'Save failed.');
      setBusy(false);
    }
  };

  if (!form) return null;

  return (
    <form onSubmit={save}>
      <div className="page-head">
        <h1 className="page-title">Passenger</h1>
      </div>

      <Section title="Passengers Information" action={<IconEdit width={15} height={15} />}>
        {error && <div className="login-error" style={{ marginBottom: 14 }}>{error}</div>}
        <div className="grid-4">
          <div className="field">
            <label className="field-label">Name<span className="req">*</span></label>
            <input className="input" value={form.firstName} onChange={(e) => update('firstName', e.target.value)} required />
          </div>
          <div className="field">
            <label className="field-label">Surname<span className="req">*</span></label>
            <input className="input" value={form.lastName} onChange={(e) => update('lastName', e.target.value)} required />
          </div>
          <div className="field">
            <label className="field-label">Date of Birth<span className="req">*</span></label>
            <div className="input-icon">
              <input className="input" placeholder="YYYY-MM-DD" value={form.dob} onChange={(e) => update('dob', e.target.value)} required />
              <IconCalendar width={16} height={16} />
            </div>
          </div>
          <div className="field">
            <label className="field-label">Nationality<span className="req">*</span></label>
            <input className="input" value={form.country} onChange={(e) => update('country', e.target.value)} required />
          </div>
        </div>

        <div className="grid-2" style={{ marginTop: 14, gridTemplateColumns: '1fr 3fr' }}>
          <div className="field">
            <label className="field-label">Passport ID<span className="req">*</span></label>
            <input className="input" value={form.passport} onChange={(e) => update('passport', e.target.value)} required />
          </div>
          <div className="field">
            <label className="field-label">Address<span className="req">*</span></label>
            <input className="input" value={form.address} onChange={(e) => update('address', e.target.value)} required />
          </div>
        </div>
      </Section>

      <div className="form-actions">
        <button type="button" className="btn btn-ghost" onClick={() => navigate('/passengers')}>Cancel</button>
        <div className="grow" />
        <button type="submit" className="btn btn-primary" disabled={busy}>
          {busy ? 'Saving…' : 'Save Passenger'}
        </button>
      </div>
    </form>
  );
}
