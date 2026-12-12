import { useEffect, useState, useCallback } from 'react';
import {
  BarChart3,
  BriefcaseBusiness,
  CheckCircle2,
  Clock,
  FileText,
  Inbox,
  Lock,
  RefreshCw,
  Search,
  SlidersHorizontal,
  X,
  AlertCircle,
} from 'lucide-react';
import {
  fetchAdminCareers,
  fetchAdminDashboard,
  fetchAdminEnquiries,
  updateAdminCareer,
  updateAdminEnquiry,
} from '../services/api';
import { DIVISIONS } from '../data/divisions';

function formatDate(iso) {
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return iso;
  }
}

function DivisionBarChart({ data }) {
  const [hovered, setHovered] = useState(null);
  if (!data || data.length === 0) {
    return <p style={{ color: 'var(--muted)' }}>No division enquiry data yet.</p>;
  }
  const maxVal = Math.max(...data.map((d) => d.count), 1);

  return (
    <div className="bi-chart-box">
      <div className="bi-bars">
        {data.map((item) => {
          const pct = Math.round((item.count / maxVal) * 100);
          const isHovered = hovered === item.division;
          return (
            <div
              key={item.division}
              className="bi-bar-row"
              onMouseEnter={() => setHovered(item.division)}
              onMouseLeave={() => setHovered(null)}
            >
              <div className="bi-bar-label" title={item.division}>
                <span>{item.division}</span>
                <strong>{item.count}</strong>
              </div>
              <div className="bi-bar-track">
                <div
                  className="bi-bar-fill"
                  style={{
                    width: `${pct}%`,
                    background: isHovered ? 'var(--orange)' : 'var(--navy)',
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function MonthlyTrendChart({ data }) {
  const [activeIdx, setActiveIdx] = useState(null);
  if (!data || data.length === 0) {
    return <p style={{ color: 'var(--muted)' }}>No monthly trend data yet.</p>;
  }

  const width = 520;
  const height = 210;
  const padX = 42;
  const padY = 26;
  const maxVal = Math.max(...data.map((d) => d.count), 2);
  const stepX = data.length > 1 ? (width - padX * 2) / (data.length - 1) : 0;

  const points = data.map((d, idx) => {
    const x = data.length === 1 ? width / 2 : padX + idx * stepX;
    const y = height - padY - ((d.count / maxVal) * (height - padY * 2));
    return { ...d, x, y };
  });

  const polylinePts = points.map((p) => `${p.x},${p.y}`).join(' ');
  const areaPts =
    points.length > 1
      ? `${points[0].x},${height - padY} ${polylinePts} ${points[points.length - 1].x},${height - padY}`
      : '';

  return (
    <div className="bi-chart-box">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="trend-svg"
        role="img"
        aria-label="Monthly enquiry trends line chart"
      >
        <defs>
          <linearGradient id="trendGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#147D78" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#147D78" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {[0, 0.5, 1].map((frac) => {
          const yPos = height - padY - frac * (height - padY * 2);
          return (
            <line
              key={frac}
              x1={padX}
              x2={width - padX}
              y1={yPos}
              y2={yPos}
              stroke="#DEDAD1"
              strokeDasharray="4 4"
            />
          );
        })}

        {areaPts && <polygon points={areaPts} fill="url(#trendGrad)" />}
        {points.length > 1 && (
          <polyline
            fill="none"
            stroke="#101D38"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={polylinePts}
          />
        )}

        {points.map((p, idx) => (
          <g
            key={p.month}
            onMouseEnter={() => setActiveIdx(idx)}
            onMouseLeave={() => setActiveIdx(null)}
            style={{ cursor: 'pointer' }}
          >
            <circle
              cx={p.x}
              cy={p.y}
              r={activeIdx === idx ? 7 : 5}
              fill={activeIdx === idx ? '#F06B42' : '#D6B15B'}
              stroke="#101D38"
              strokeWidth="2"
            />
            <text
              x={p.x}
              y={height - 6}
              textAnchor="middle"
              fontSize="11"
              fill="#626E82"
              fontWeight="700"
            >
              {p.month}
            </text>
            <text
              x={p.x}
              y={p.y - 11}
              textAnchor="middle"
              fontSize="11"
              fill="#101D38"
              fontWeight="800"
            >
              {p.count}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

export default function AdminDashboardPage() {
  const [adminKey, setAdminKey] = useState(() => sessionStorage.getItem('kgf_admin_key') || '');
  const [keyInput, setKeyInput] = useState('');
  const [authenticated, setAuthenticated] = useState(Boolean(sessionStorage.getItem('kgf_admin_key')));

  const [tab, setTab] = useState('enquiries'); // enquiries | careers
  const [dashboard, setDashboard] = useState(null);
  const [enquiries, setEnquiries] = useState([]);
  const [careers, setCareers] = useState([]);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [divisionFilter, setDivisionFilter] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [selectedItem, setSelectedItem] = useState(null);
  const [editStatus, setEditStatus] = useState('');
  const [editNote, setEditNote] = useState('');
  const [savingUpdate, setSavingUpdate] = useState(false);

  const loadAll = useCallback(
    async (keyToUse) => {
      if (!keyToUse) return;
      setLoading(true);
      setError('');
      try {
        const [dashData, enqData, carData] = await Promise.all([
          fetchAdminDashboard(keyToUse),
          fetchAdminEnquiries(keyToUse, {
            search,
            status: tab === 'enquiries' ? statusFilter : '',
            division: tab === 'enquiries' ? divisionFilter : '',
          }),
          fetchAdminCareers(keyToUse, {
            search,
            status: tab === 'careers' ? statusFilter : '',
          }),
        ]);
        setDashboard(dashData);
        setEnquiries(enqData.items || []);
        setCareers(carData.items || []);
        setAuthenticated(true);
        sessionStorage.setItem('kgf_admin_key', keyToUse);
      } catch (err) {
        setError(err.message || 'Authentication failed.');
        if (String(err.message).toLowerCase().includes('access key')) {
          setAuthenticated(false);
          sessionStorage.removeItem('kgf_admin_key');
        }
      } finally {
        setLoading(false);
      }
    },
    [search, statusFilter, divisionFilter, tab]
  );

  useEffect(() => {
    if (authenticated && adminKey) {
      loadAll(adminKey);
    }
  }, [authenticated, adminKey, loadAll]);

  const handleLogin = (e) => {
    e.preventDefault();
    setAdminKey(keyInput.trim());
    loadAll(keyInput.trim());
  };

  const openDetails = (item, kind) => {
    setSelectedItem({ ...item, kind });
    setEditStatus(item.status);
    setEditNote('');
  };

  const handleStatusSave = async (e) => {
    e.preventDefault();
    if (!selectedItem || !editNote.trim()) return;
    setSavingUpdate(true);
    try {
      const payload = {
        status: editStatus,
        note: editNote.trim(),
        updated_by: 'Kenchain Operations Admin',
      };
      const updated =
        selectedItem.kind === 'career'
          ? await updateAdminCareer(adminKey, selectedItem.reference_id, payload)
          : await updateAdminEnquiry(adminKey, selectedItem.reference_id, payload);
      setSelectedItem({ ...updated, kind: selectedItem.kind });
      setEditNote('');
      await loadAll(adminKey);
    } catch (err) {
      setError(err.message || 'Could not update status.');
    } finally {
      setSavingUpdate(false);
    }
  };

  if (!authenticated) {
    return (
      <>
        <section className="page-top">
          <div className="container">
            <div className="eyebrow">BUSINESS INTELLIGENCE &amp; OPERATIONS</div>
            <h1>
              Admin <em className="serif-accent">Dashboard.</em>
            </h1>
            <p className="page-top-sub">
              Restricted operational console for enquiry analytics, RFQ management, and candidate
              pipeline updates.
            </p>
          </div>
        </section>

        <section className="section">
          <div className="container" style={{ maxWidth: '520px' }}>
            <div className="form-panel">
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                <Lock size={22} color="#101D38" />
                <h3 style={{ margin: 0 }}>Admin Console Access</h3>
              </div>
              <p className="form-sub">
                Enter your configured <code>ADMIN_ACCESS_KEY</code> to unlock operational
                analytics and management controls. Note: demo access-key auth uses{' '}
                <code>sessionStorage</code> and is not a replacement for multi-user OAuth/JWT
                authentication in high-security production.
              </p>
              <form onSubmit={handleLogin}>
                <div className="field">
                  <label htmlFor="admin-key-input">Access Key</label>
                  <input
                    id="admin-key-input"
                    type="password"
                    placeholder="Enter ADMIN_ACCESS_KEY"
                    value={keyInput}
                    onChange={(e) => setKeyInput(e.target.value)}
                  />
                </div>
                {error && (
                  <div className="status-banner error" role="alert" style={{ marginBottom: '16px' }}>
                    <span>{error}</span>
                  </div>
                )}
                <button type="submit" className="btn" disabled={loading} style={{ width: '100%' }}>
                  <span>{loading ? 'Verifying…' : 'Open Business Intelligence Dashboard'}</span>
                </button>
              </form>
            </div>
          </div>
        </section>
      </>
    );
  }

  const kpis = dashboard?.kpis || {
    total_enquiries: 0,
    pending_enquiries: 0,
    completed_enquiries: 0,
    career_applications: 0,
  };

  return (
    <>
      <section className="page-top" style={{ paddingBottom: '32px' }}>
        <div className="container">
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'space-between',
              gap: '20px',
              flexWrap: 'wrap',
            }}
          >
            <div>
              <div className="eyebrow">KENCHAIN 2.0 BUSINESS INTELLIGENCE</div>
              <h1>
                Operations &amp; <em className="serif-accent">Analytics.</em>
              </h1>
            </div>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => loadAll(adminKey)}
                disabled={loading}
              >
                <RefreshCw size={15} />
                <span>{loading ? 'Refreshing…' : 'Refresh Data'}</span>
              </button>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => {
                  sessionStorage.removeItem('kgf_admin_key');
                  setAuthenticated(false);
                  setAdminKey('');
                }}
              >
                <Lock size={15} />
                <span>Lock Console</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: '44px' }}>
        <div className="container">
          {error && (
            <div className="status-banner error" role="alert" style={{ marginBottom: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <AlertCircle size={17} />
                <span>{error}</span>
              </div>
            </div>
          )}

          {/* KPI Cards */}
          <div className="kpi-grid">
            <div className="kpi-card">
              <div className="kpi-head">
                <span>Total Enquiries</span>
                <Inbox size={19} color="#101D38" />
              </div>
              <div className="kpi-val">{kpis.total_enquiries}</div>
              <div className="kpi-sub">RFQs &amp; Corporate Enquiries</div>
            </div>

            <div className="kpi-card">
              <div className="kpi-head">
                <span>Pending Enquiries</span>
                <Clock size={19} color="#C9822B" />
              </div>
              <div className="kpi-val">{kpis.pending_enquiries}</div>
              <div className="kpi-sub">Submitted, In Review, Quoted</div>
            </div>

            <div className="kpi-card">
              <div className="kpi-head">
                <span>Completed Enquiries</span>
                <CheckCircle2 size={19} color="#147D78" />
              </div>
              <div className="kpi-val">{kpis.completed_enquiries}</div>
              <div className="kpi-sub">Completed &amp; Closed</div>
            </div>

            <div className="kpi-card">
              <div className="kpi-head">
                <span>Career Applications</span>
                <BriefcaseBusiness size={19} color="#3159A8" />
              </div>
              <div className="kpi-val">{kpis.career_applications}</div>
              <div className="kpi-sub">Candidate Profiles &amp; Resumes</div>
            </div>
          </div>

          {/* Analytics Charts & Recent Activities */}
          <div className="bi-charts-grid">
            <div className="info-card">
              <div className="info-card-head">
                <span className="info-icon">
                  <BarChart3 size={19} />
                </span>
                <div>
                  <div className="meta-label">DIVISION ANALYTICS</div>
                  <h3 style={{ fontSize: '20px' }}>Enquiries by Business Division</h3>
                </div>
              </div>
              <DivisionBarChart data={dashboard?.division_analytics || []} />
            </div>

            <div className="info-card">
              <div className="info-card-head">
                <span className="info-icon">
                  <BarChart3 size={19} />
                </span>
                <div>
                  <div className="meta-label">TREND ANALYTICS</div>
                  <h3 style={{ fontSize: '20px' }}>Monthly Enquiry Volume</h3>
                </div>
              </div>
              <MonthlyTrendChart data={dashboard?.monthly_trends || []} />
            </div>
          </div>

          {/* Recent Activities */}
          <div className="info-card" style={{ marginTop: '24px' }}>
            <h3 style={{ fontSize: '20px', marginBottom: '14px' }}>Recent Platform Activities</h3>
            {(dashboard?.recent_activities || []).length === 0 ? (
              <p style={{ margin: 0, color: 'var(--muted)', fontSize: '14.5px' }}>
                No activity recorded yet. Real submissions from Smart RFQ, Contact, and Careers
                will appear here automatically.
              </p>
            ) : (
              <div className="activity-feed">
                {(dashboard?.recent_activities || []).map((act) => (
                  <div className="activity-row" key={act.id}>
                    <span className="pill-badge">{act.type}</span>
                    <strong style={{ fontFamily: 'Manrope, sans-serif' }}>{act.reference_id}</strong>
                    <span className={`status-pill status-${act.status.toLowerCase().replace(/\s+/g, '-')}`}>
                      {act.status}
                    </span>
                    <span style={{ color: 'var(--muted)', flex: 1 }}>{act.note}</span>
                    <span style={{ fontSize: '12.5px', color: 'var(--muted)' }}>
                      {formatDate(act.created_at)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Management Workspace */}
          <div className="info-card" style={{ marginTop: '28px' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '16px',
                flexWrap: 'wrap',
                marginBottom: '20px',
              }}
            >
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className={`filter-btn ${tab === 'enquiries' ? 'active' : ''}`}
                  onClick={() => {
                    setTab('enquiries');
                    setStatusFilter('');
                  }}
                >
                  Enquiries &amp; RFQs ({enquiries.length})
                </button>
                <button
                  type="button"
                  className={`filter-btn ${tab === 'careers' ? 'active' : ''}`}
                  onClick={() => {
                    setTab('careers');
                    setStatusFilter('');
                    setDivisionFilter('');
                  }}
                >
                  Career Applications ({careers.length})
                </button>
              </div>

              <div className="admin-filters">
                <div className="search-box" style={{ minWidth: '220px' }}>
                  <Search size={16} className="search-box-icon" />
                  <input
                    type="search"
                    className="search-input"
                    placeholder="Search ref ID, name, email…"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>

                <select
                  aria-label="Filter by status"
                  className="admin-select"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="">All Statuses</option>
                  {(tab === 'enquiries'
                    ? dashboard?.enquiry_statuses || []
                    : dashboard?.career_statuses || []
                  ).map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>

                {tab === 'enquiries' && (
                  <select
                    aria-label="Filter by division"
                    className="admin-select"
                    value={divisionFilter}
                    onChange={(e) => setDivisionFilter(e.target.value)}
                  >
                    <option value="">All Divisions</option>
                    {DIVISIONS.map((d) => (
                      <option key={d.id} value={d.name}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            </div>

            <div className="table-scroll">
              {tab === 'enquiries' ? (
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Reference ID</th>
                      <th>Customer / Company</th>
                      <th>Division</th>
                      <th>Budget</th>
                      <th>Status</th>
                      <th>Date</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {enquiries.length === 0 ? (
                      <tr>
                        <td colSpan={7} style={{ textAlign: 'center', color: 'var(--muted)', padding: '28px' }}>
                          No enquiries match the active filters.
                        </td>
                      </tr>
                    ) : (
                      enquiries.map((enq) => (
                        <tr key={enq.reference_id}>
                          <td>
                            <strong>{enq.reference_id}</strong>
                            <div style={{ fontSize: '11.5px', color: 'var(--muted)' }}>
                              {enq.enquiry_type}
                            </div>
                          </td>
                          <td>
                            <div style={{ fontWeight: 600 }}>{enq.customer_name}</div>
                            <div style={{ fontSize: '12.5px', color: 'var(--muted)' }}>
                              {enq.company_name || enq.email}
                            </div>
                          </td>
                          <td>{enq.division}</td>
                          <td>{enq.estimated_budget || '—'}</td>
                          <td>
                            <span
                              className={`status-pill status-${enq.status
                                .toLowerCase()
                                .replace(/\s+/g, '-')}`}
                            >
                              {enq.status}
                            </span>
                          </td>
                          <td>{formatDate(enq.created_at)}</td>
                          <td>
                            <button
                              type="button"
                              className="filter-btn"
                              style={{ padding: '7px 14px', fontSize: '12.5px' }}
                              onClick={() => openDetails(enq, 'enquiry')}
                            >
                              <SlidersHorizontal
                                size={13}
                                style={{ verticalAlign: 'text-bottom', marginRight: '5px' }}
                              />
                              Manage
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              ) : (
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Application ID</th>
                      <th>Candidate</th>
                      <th>Position / Track</th>
                      <th>Experience</th>
                      <th>Status</th>
                      <th>Applied</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {careers.length === 0 ? (
                      <tr>
                        <td colSpan={7} style={{ textAlign: 'center', color: 'var(--muted)', padding: '28px' }}>
                          No career applications match the active filters.
                        </td>
                      </tr>
                    ) : (
                      careers.map((app) => (
                        <tr key={app.reference_id}>
                          <td>
                            <strong>{app.reference_id}</strong>
                          </td>
                          <td>
                            <div style={{ fontWeight: 600 }}>{app.full_name}</div>
                            <div style={{ fontSize: '12.5px', color: 'var(--muted)' }}>
                              {app.email}
                            </div>
                          </td>
                          <td>{app.position}</td>
                          <td>{app.experience}</td>
                          <td>
                            <span
                              className={`status-pill status-${app.status
                                .toLowerCase()
                                .replace(/\s+/g, '-')}`}
                            >
                              {app.status}
                            </span>
                          </td>
                          <td>{formatDate(app.created_at)}</td>
                          <td>
                            <button
                              type="button"
                              className="filter-btn"
                              style={{ padding: '7px 14px', fontSize: '12.5px' }}
                              onClick={() => openDetails(app, 'career')}
                            >
                              <SlidersHorizontal
                                size={13}
                                style={{ verticalAlign: 'text-bottom', marginRight: '5px' }}
                              />
                              Manage
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      </section>

      {selectedItem && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedItem(null)}
        >
          <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="modal-body">
              <button
                type="button"
                className="modal-close-btn"
                aria-label="Close detail modal"
                onClick={() => setSelectedItem(null)}
              >
                <X size={20} />
              </button>

              <div className="eyebrow">{selectedItem.reference_id}</div>
              <h3>
                {selectedItem.kind === 'career'
                  ? selectedItem.full_name
                  : selectedItem.customer_name}
              </h3>
              <p style={{ color: 'var(--muted)', marginBottom: '18px' }}>
                {selectedItem.email} · {selectedItem.phone}
              </p>

              <div className="record-summary-grid" style={{ marginBottom: '18px' }}>
                {selectedItem.kind === 'career' ? (
                  <>
                    <div>
                      <div className="meta-label">Position</div>
                      <div className="meta-val">{selectedItem.position}</div>
                    </div>
                    <div>
                      <div className="meta-label">Experience</div>
                      <div className="meta-val">{selectedItem.experience}</div>
                    </div>
                    <div style={{ gridColumn: '1 / -1' }}>
                      <div className="meta-label">Resume</div>
                      <div className="meta-val" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <FileText size={15} color="#147D78" />
                        <span>{selectedItem.resume_filename}</span>
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <div>
                      <div className="meta-label">Company</div>
                      <div className="meta-val">{selectedItem.company_name || 'Individual'}</div>
                    </div>
                    <div>
                      <div className="meta-label">Division</div>
                      <div className="meta-val">{selectedItem.division}</div>
                    </div>
                    <div>
                      <div className="meta-label">Budget</div>
                      <div className="meta-val">{selectedItem.estimated_budget || '—'}</div>
                    </div>
                    <div>
                      <div className="meta-label">Timeline</div>
                      <div className="meta-val">{selectedItem.expected_timeline || '—'}</div>
                    </div>
                    {selectedItem.document_filename && (
                      <div style={{ gridColumn: '1 / -1' }}>
                        <div className="meta-label">Attachment</div>
                        <div className="meta-val">{selectedItem.document_filename}</div>
                      </div>
                    )}
                  </>
                )}
              </div>

              {(selectedItem.requirement || selectedItem.message) && (
                <div style={{ marginBottom: '20px' }}>
                  <div className="meta-label">
                    {selectedItem.kind === 'career' ? 'Candidate Notes' : 'Requirement Details'}
                  </div>
                  <p style={{ margin: '6px 0 0', fontSize: '14.5px' }}>
                    {selectedItem.requirement || selectedItem.message}
                  </p>
                </div>
              )}

              <form
                onSubmit={handleStatusSave}
                style={{
                  padding: '20px',
                  borderRadius: '14px',
                  background: '#F7F5F0',
                  border: '1px solid var(--line)',
                }}
              >
                <h4 style={{ fontSize: '15px', marginBottom: '12px' }}>Update Status</h4>
                <div className="form-grid">
                  <div className="field">
                    <label htmlFor="admin-status-select">New status</label>
                    <select
                      id="admin-status-select"
                      value={editStatus}
                      onChange={(e) => setEditStatus(e.target.value)}
                    >
                      {(selectedItem.kind === 'career'
                        ? dashboard?.career_statuses || []
                        : dashboard?.enquiry_statuses || []
                      ).map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="field">
                    <label htmlFor="admin-status-note">Update note *</label>
                    <input
                      id="admin-status-note"
                      type="text"
                      placeholder="e.g. Commercial quote emailed / Shortlisted for interview"
                      value={editNote}
                      onChange={(e) => setEditNote(e.target.value)}
                      required
                    />
                  </div>
                </div>
                <button type="submit" className="btn" disabled={savingUpdate}>
                  <span>{savingUpdate ? 'Saving…' : 'Save Status & Append History'}</span>
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
