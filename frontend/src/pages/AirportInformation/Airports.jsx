import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DataTable from '../../components/DataTable.jsx';
import SearchBar from '../../components/SearchBar.jsx';
import Modal from '../../components/Modal.jsx';
import { IconPlus } from '../../components/Icons.jsx';
import { airportsApi } from '../../api/resources.js';

export default function Airports() {
  const navigate = useNavigate();
  const [rows, setRows] = useState([]);
  const [q, setQ] = useState('');
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', city: '', country: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const load = () => airportsApi.list().then(setRows);
  useEffect(() => { load(); }, []);

  const openEdit = (row) => {
    setEditing(row);
    setForm({ name: row.name, city: row.city, country: row.country });
    setError('');
  };
  const close = () => { setEditing(null); setError(''); };

  const save = async () => {
    setBusy(true); setError('');
    try {
      await airportsApi.update(editing.code, { code: editing.code, ...form });
      close();
      await load();
    } catch (err) {
      setError(err.response?.data?.error?.message || err.message || 'Save failed.');
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!window.confirm(`Delete airport ${editing.code}? This may fail if flights reference it.`)) return;
    setBusy(true); setError('');
    try {
      await airportsApi.remove(editing.code);
      close();
      await load();
    } catch (err) {
      setError(err.response?.data?.error?.message || err.message || 'Delete failed.');
    } finally {
      setBusy(false);
    }
  };

  const filtered = rows.filter(
    (a) =>
      a.code.toLowerCase().includes(q.toLowerCase()) ||
      a.name.toLowerCase().includes(q.toLowerCase()) ||
      a.city.toLowerCase().includes(q.toLowerCase())
  );

  const columns = [
    { key: 'code', header: 'Code', render: (r) => <span className="strong">{r.code}</span> },
    { key: 'name', header: 'Airport Name' },
    { key: 'city', header: 'City' },
    { key: 'country', header: 'Country' },
    {
      key: 'actions',
      header: 'Actions',
      render: (r) => (
        <span className="table-action" onClick={() => openEdit(r)}>Edit</span>
      ),
    },
  ];

  return (
    <div>
      <div className="page-head">
        <h1 className="page-title">Airport Information</h1>
      </div>

      <div className="page-toolbar">
        <SearchBar value={q} onChange={setQ} placeholder="Search Airport" />
        <button className="btn btn-primary" onClick={() => navigate('/airports/new')}>
          <IconPlus width={15} height={15} /> Add Airport
        </button>
      </div>

      <div className="panel">
        <DataTable columns={columns} rows={filtered} />
      </div>

      <Modal
        open={!!editing}
        onClose={close}
        width={760}
        dark
        title="Airport Details"
        footer={
          <>
            <button className="btn btn-danger" onClick={remove} disabled={busy}>Delete</button>
            <div className="grow" />
            <button className="btn btn-ghost" onClick={close} disabled={busy}>Cancel</button>
            <button className="btn btn-primary" onClick={save} disabled={busy}>
              {busy ? 'Saving…' : 'Save Changes'}
            </button>
          </>
        }
      >
        {error && <div className="login-error" style={{ marginBottom: 14 }}>{error}</div>}
        <div className="grid-4">
          <div className="field">
            <label className="field-label">Airport code<span className="req">*</span></label>
            <input className="input" value={editing?.code || ''} readOnly />
          </div>
          <div className="field">
            <label className="field-label">Airport name<span className="req">*</span></label>
            <input
              className="input"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            />
          </div>
          <div className="field">
            <label className="field-label">City<span className="req">*</span></label>
            <input
              className="input"
              value={form.city}
              onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))}
            />
          </div>
          <div className="field">
            <label className="field-label">Country<span className="req">*</span></label>
            <input
              className="input"
              value={form.country}
              onChange={(e) => setForm((f) => ({ ...f, country: e.target.value }))}
            />
          </div>
        </div>
      </Modal>
    </div>
  );
}
