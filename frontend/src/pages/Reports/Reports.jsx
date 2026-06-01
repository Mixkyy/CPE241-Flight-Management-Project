import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { IconPlane } from '../../components/Icons.jsx';
import { reportsApi } from '../../api/resources.js';
import './Reports.css';

export default function Reports() {
  const navigate = useNavigate();
  const [reports, setReports] = useState([]);

  useEffect(() => {
    reportsApi.list().then(setReports);
  }, []);

  return (
    <div>
      <div className="page-head">
        <h1 className="page-title">Reports</h1>
      </div>

      <div className="reports-grid">
        {reports.map((r) => (
          <button
            className="report-card"
            key={r.key}
            onClick={() => navigate(`/reports/${r.key}`)}
          >
            <span className="report-icon">
              <IconPlane width={18} height={18} stroke="#2563eb" />
            </span>
            <span className="report-title">{r.title}</span>
            <span className="report-desc">{r.desc}</span>
            <span className="report-owner">By {r.owner}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
