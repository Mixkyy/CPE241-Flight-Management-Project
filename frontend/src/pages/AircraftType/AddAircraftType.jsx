import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Section from '../../components/Section.jsx';
import { aircraftTypesApi } from '../../api/resources.js';

export default function AddAircraftType() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ id: '', name: '', baseCapacity: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError(''); setBusy(true);
    try {
      await aircraftTypesApi.create({
        id: form.id,
        name: form.name,
        baseCapacity: Number(form.baseCapacity),
      });
      navigate('/aircraft-types');
    } catch (err) {
      setError(err.response?.data?.error?.message || err.message || 'Save failed.');
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit}>
      <div className="page-head">
        <h1 className="page-title">Aircraft Types</h1>
      </div>

      <Section title="Aircraft Type Details" dark>
        {error && <div className="login-error" style={{ marginBottom: 14 }}>{error}</div>}
        <div className="grid-3">
          <div className="field">
            <label className="field-label">Aircraft Type ID<span className="req">*</span></label>
            <input
              className="input"
              placeholder="eg.AT06"
              value={form.id}
              onChange={(e) => setForm((f) => ({ ...f, id: e.target.value }))}
              required
            />
          </div>
          <div className="field">
            <label className="field-label">Aircraft Type Name<span className="req">*</span></label>
            <input
              className="input"
              placeholder="eg.Boeing 737-800"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              required
            />
          </div>
          <div className="field">
            <label className="field-label">Base Capacity<span className="req">*</span></label>
            <input
              className="input"
              type="number"
              placeholder="eg.180"
              value={form.baseCapacity}
              onChange={(e) => setForm((f) => ({ ...f, baseCapacity: e.target.value }))}
              required
            />
          </div>
        </div>
        <div className="form-actions" style={{ marginTop: 18 }}>
          <div className="grow" />
          <button type="button" className="btn btn-ghost" onClick={() => navigate('/aircraft-types')}>Cancel</button>
          <button type="submit" className="btn btn-primary" disabled={busy}>
            {busy ? 'Saving…' : 'Save Aircraft Type'}
          </button>
        </div>
      </Section>
    </form>
  );
}
