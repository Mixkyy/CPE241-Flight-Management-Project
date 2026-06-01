import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import DataTable from '../../components/DataTable.jsx';
import {
  airportsApi,
  seatClassesApi,
  paymentMethodsApi,
  reportsApi,
} from '../../api/resources.js';
import { getReportSpec } from './reportSpecs.js';
import './ReportViewer.css';

const SRC_API = {
  airports: airportsApi.list,
  seatClasses: seatClassesApi.list,
  paymentMethods: paymentMethodsApi.list,
};

export default function ReportViewer() {
  const { key } = useParams();
  const navigate = useNavigate();
  const spec = getReportSpec(key);

  const [filters, setFilters] = useState({});
  const [options, setOptions] = useState({}); // dynamic select options by src
  const [rows, setRows] = useState([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  // load dynamic option sources referenced by any filter
  useEffect(() => {
    if (!spec) return;
    const needed = new Set(spec.filters.filter((f) => f.type === 'select-async').map((f) => f.src));
    needed.forEach((src) => {
      if (!SRC_API[src]) return;
      SRC_API[src]().then((data) => setOptions((o) => ({ ...o, [src]: data })));
    });
  }, [key]);

  const run = async (extraFilters) => {
    setBusy(true); setError('');
    try {
      const params = Object.fromEntries(
        Object.entries(extraFilters ?? filters).filter(([, v]) => v !== '' && v != null && v !== 'ALL')
      );
      const data = await reportsApi.run(key, params);
      setRows(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.response?.data?.error?.message || err.message || 'Report failed.');
      setRows([]);
    } finally {
      setBusy(false);
    }
  };

  // auto-run on mount (empty filters → all data)
  useEffect(() => { if (spec) run({}); /* eslint-disable-next-line */ }, [key]);

  const setFilter = (name, value) => setFilters((f) => ({ ...f, [name]: value }));

  const columns = useMemo(
    () =>
      spec
        ? spec.columns.map((c) => ({
            key: c.key,
            header: c.label,
            align: c.align,
            render: c.format ? (r) => c.format(r[c.key]) : (r) => (r[c.key] ?? ''),
          }))
        : [],
    [spec]
  );

  if (!spec) {
    return (
      <div>
        <div className="page-head"><h1 className="page-title">Report not found</h1></div>
        <button className="btn btn-ghost" onClick={() => navigate('/reports')}>Back to Reports</button>
      </div>
    );
  }

  return (
    <div>
      <div className="page-head">
        <div>
          <div className="report-back" onClick={() => navigate('/reports')}>← All reports</div>
          <h1 className="page-title">{spec.title}</h1>
          <p className="report-desc">{spec.desc}</p>
        </div>
      </div>

      <div className="card filter-card">
        <h3 className="filter-title">Query / Filter</h3>
        {spec.filters.length === 0 && (
          <div className="muted" style={{ fontSize: 13 }}>This report has no filters — it returns the full dataset.</div>
        )}
        {spec.filters.length > 0 && (
          <div className="filter-grid">
            {spec.filters.map((f) => (
              <FilterInput
                key={f.name}
                spec={f}
                value={filters[f.name] || ''}
                onChange={(v) => setFilter(f.name, v)}
                options={f.type === 'select-async' ? options[f.src] || [] : null}
              />
            ))}
          </div>
        )}
        <div className="filter-actions">
          <button className="btn btn-ghost" onClick={() => { setFilters({}); run({}); }} disabled={busy}>
            Clear
          </button>
          <button className="btn btn-primary" onClick={() => run()} disabled={busy}>
            {busy ? 'Running…' : 'Run Report'}
          </button>
        </div>
      </div>

      {error && <div className="login-error" style={{ marginBottom: 16 }}>{error}</div>}

      <div className="panel">
        <div className="result-head">
          <span>Output</span>
          <span className="muted">{rows.length} row{rows.length === 1 ? '' : 's'}</span>
        </div>
        <DataTable columns={columns} rows={rows} emptyText={busy ? 'Loading…' : 'No data for these filters.'} />
      </div>
    </div>
  );
}

function FilterInput({ spec, value, onChange, options }) {
  if (spec.type === 'date') {
    return (
      <div className="field">
        <label className="field-label">{spec.label}</label>
        <input className="input" type="date" value={value} onChange={(e) => onChange(e.target.value)} />
      </div>
    );
  }
  if (spec.type === 'number') {
    return (
      <div className="field">
        <label className="field-label">{spec.label}</label>
        <input className="input" type="number" placeholder={spec.placeholder} value={value} onChange={(e) => onChange(e.target.value)} />
      </div>
    );
  }
  if (spec.type === 'select') {
    return (
      <div className="field">
        <label className="field-label">{spec.label}</label>
        <select className="select" value={value || 'ALL'} onChange={(e) => onChange(e.target.value)}>
          {spec.options.map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
      </div>
    );
  }
  if (spec.type === 'select-async') {
    const opts = (options || []).map(spec.toOption);
    return (
      <div className="field">
        <label className="field-label">{spec.label}</label>
        <select className="select" value={value} onChange={(e) => onChange(e.target.value)}>
          <option value="">ALL</option>
          {opts.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </div>
    );
  }
  // default: text
  return (
    <div className="field">
      <label className="field-label">{spec.label}</label>
      <input className="input" placeholder={spec.placeholder} value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}
