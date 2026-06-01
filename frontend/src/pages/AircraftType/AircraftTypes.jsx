import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DataTable from '../../components/DataTable.jsx';
import SearchBar from '../../components/SearchBar.jsx';
import Modal from '../../components/Modal.jsx';
import { IconPlus } from '../../components/Icons.jsx';
import { aircraftTypesApi, aircraftsApi } from '../../api/resources.js';
import './AircraftType.css';

const EMPTY_AIRCRAFT = { no: '', manufactured: '', status: 'Active' };

export default function AircraftTypes() {
  const navigate = useNavigate();
  const [types, setTypes] = useState([]);
  const [q, setQ] = useState('');
  const [openType, setOpenType] = useState(null);
  const [aircraft, setAircraft] = useState([]);
  const [editing, setEditing] = useState(null); // existing aircraft or new draft
  const [isNew, setIsNew] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const loadTypes = () => aircraftTypesApi.list().then(setTypes);
  useEffect(() => { loadTypes(); }, []);

  const showAircraft = async (type) => {
    setOpenType(type);
    setAircraft(await aircraftTypesApi.aircraft(type.id));
  };

  const reloadAircraft = async () => {
    if (!openType) return;
    setAircraft(await aircraftTypesApi.aircraft(openType.id));
    await loadTypes(); // refresh counts
  };

  const openEdit = (row) => { setEditing({ ...row }); setIsNew(false); setError(''); };
  const openAdd = () => { setEditing({ ...EMPTY_AIRCRAFT }); setIsNew(true); setError(''); };
  const closeEdit = () => { setEditing(null); setError(''); };

  const saveAircraft = async () => {
    setBusy(true); setError('');
    try {
      if (isNew) {
        await aircraftsApi.create({
          no: editing.no,
          typeId: openType.id,
          manufactured: editing.manufactured,
          status: editing.status,
        });
      } else {
        await aircraftsApi.update(editing.no, {
          no: editing.no,
          typeId: openType.id,
          manufactured: editing.manufactured,
          status: editing.status,
        });
      }
      closeEdit();
      await reloadAircraft();
    } catch (err) {
      setError(err.response?.data?.error?.message || err.message || 'Save failed.');
    } finally {
      setBusy(false);
    }
  };

  const deleteAircraft = async () => {
    if (!window.confirm(`Delete aircraft ${editing.no}?`)) return;
    setBusy(true); setError('');
    try {
      await aircraftsApi.remove(editing.no);
      closeEdit();
      await reloadAircraft();
    } catch (err) {
      setError(err.response?.data?.error?.message || err.message || 'Delete failed.');
    } finally {
      setBusy(false);
    }
  };

  const filtered = types.filter(
    (t) =>
      t.id.toLowerCase().includes(q.toLowerCase()) ||
      t.name.toLowerCase().includes(q.toLowerCase())
  );

  const columns = [
    { key: 'id', header: 'Type ID', render: (r) => <span className="strong">{r.id}</span> },
    { key: 'name', header: 'Aircraft Type Name' },
    { key: 'count', header: 'Aircraft Count' },
    {
      key: 'actions',
      header: 'Actions',
      render: (r) => <span className="table-action" onClick={() => showAircraft(r)}>More...</span>,
    },
  ];

  return (
    <div>
      <div className="page-head">
        <h1 className="page-title">Aircraft Types</h1>
      </div>

      <div className="page-toolbar">
        <SearchBar value={q} onChange={setQ} placeholder="Search Aircraft Type..." />
        <button className="btn btn-primary" onClick={() => navigate('/aircraft-types/new')}>
          <IconPlus width={15} height={15} /> Add Aircraft Type
        </button>
      </div>

      <div className="panel">
        <DataTable columns={columns} rows={filtered} />
      </div>

      {/* Aircraft list modal */}
      <Modal
        open={!!openType}
        onClose={() => setOpenType(null)}
        width={640}
        title={
          <div className="modal-title-row">
            <span>{openType?.name}</span>
            <button className="btn btn-primary btn-sm" onClick={openAdd}>
              <IconPlus width={13} height={13} /> Add Aircraft
            </button>
          </div>
        }
      >
        <table className="data-table">
          <thead>
            <tr><th>Aircraft No.</th><th>Manufacturing Date</th><th>Status</th></tr>
          </thead>
          <tbody>
            {aircraft.map((a) => (
              <tr key={a.no} className="row-clickable" onClick={() => openEdit(a)}>
                <td className="strong">{a.no}</td>
                <td>{a.manufactured}</td>
                <td>
                  <span className={a.status === 'Active' ? 'txt-green' : 'txt-amber'}>{a.status}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Modal>

      {/* Edit/Add aircraft modal */}
      <Modal
        open={!!editing}
        onClose={closeEdit}
        width={620}
        dark
        title="Aircraft Details"
        footer={
          <>
            {!isNew && (
              <button className="btn btn-danger" onClick={deleteAircraft} disabled={busy}>Delete</button>
            )}
            <div className="grow" />
            <button className="btn btn-ghost" onClick={closeEdit} disabled={busy}>Cancel</button>
            <button className="btn btn-primary" onClick={saveAircraft} disabled={busy}>
              {busy ? 'Saving…' : 'Save Aircraft'}
            </button>
          </>
        }
      >
        {error && <div className="login-error" style={{ marginBottom: 14 }}>{error}</div>}
        <div className="grid-3">
          <div className="field">
            <label className="field-label">Aircraft No.<span className="req">*</span></label>
            <input
              className="input"
              placeholder="eg.AC020"
              value={editing?.no || ''}
              readOnly={!isNew}
              onChange={(e) => setEditing((s) => ({ ...s, no: e.target.value }))}
            />
          </div>
          <div className="field">
            <label className="field-label">Manufacturing date<span className="req">*</span></label>
            <input
              className="input"
              placeholder="YYYY-MM-DD"
              value={editing?.manufactured || ''}
              onChange={(e) => setEditing((s) => ({ ...s, manufactured: e.target.value }))}
            />
          </div>
          <div className="field">
            <label className="field-label">Status<span className="req">*</span></label>
            <select
              className="select"
              value={editing?.status || 'Active'}
              onChange={(e) => setEditing((s) => ({ ...s, status: e.target.value }))}
            >
              <option>Active</option>
              <option>Maintenance</option>
              <option>Inactive</option>
            </select>
          </div>
        </div>
      </Modal>
    </div>
  );
}
