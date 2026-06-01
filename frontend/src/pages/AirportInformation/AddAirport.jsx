import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Section from '../../components/Section.jsx';
import { airportsApi } from '../../api/resources.js';

export default function AddAirport() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ code: '', name: '', city: '', country: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const update = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await airportsApi.create({
        code: form.code.toUpperCase(),
        name: form.name,
        city: form.city,
        country: form.country,
      });
      navigate('/airports');
    } catch (err) {
      setError(err.response?.data?.error?.message || err.message || 'Save failed.');
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit}>
      <div className="page-head">
        <h1 className="page-title">Add Airport</h1>
      </div>

      <Section title="Airport Detail" dark>
        {error && <div className="login-error" style={{ marginBottom: 14 }}>{error}</div>}
        <div className="grid-4">
          <Field label="Airport Code" req placeholder="eg.BKK" value={form.code} onChange={(v) => update('code', v)} maxLength={3} />
          <Field label="Airport Name" req placeholder="eg.Suvarnabhumi Airport" value={form.name} onChange={(v) => update('name', v)} />
          <Field label="City" req placeholder="eg.Bangkok" value={form.city} onChange={(v) => update('city', v)} />
          <Field label="Country" req placeholder="eg.Thailand" value={form.country} onChange={(v) => update('country', v)} />
        </div>
        <div className="form-actions" style={{ marginTop: 18 }}>
          <div className="grow" />
          <button type="button" className="btn btn-ghost" onClick={() => navigate('/airports')}>Cancel</button>
          <button type="submit" className="btn btn-primary" disabled={busy}>
            {busy ? 'Saving…' : 'Save Airport'}
          </button>
        </div>
      </Section>
    </form>
  );
}

function Field({ label, req, placeholder, value, onChange, maxLength }) {
  return (
    <div className="field">
      <label className="field-label">{label}{req && <span className="req">*</span>}</label>
      <input
        className="input"
        placeholder={placeholder}
        value={value}
        maxLength={maxLength}
        onChange={(e) => onChange(e.target.value)}
        required={req}
      />
    </div>
  );
}
