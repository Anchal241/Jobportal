import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Alert from '../components/Alert';
import Loader from '../components/Loader';
import StatusBadge from '../components/StatusBadge';
import { APPLICATION_STATUSES } from '../constants/jobOptions';
import api, { getErrorMessage, resolveAssetUrl } from '../services/api';

export default function MyApplicationsPage() {
  const [applications, setApplications] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchMyApps = async () => {
      try {
        const res = await api.get('/applications/my-applications');
        setApplications(res.data.applications || []);
      } catch (err) {
        setError(getErrorMessage(err, 'Failed to load your applications.'));
      } finally {
        setLoading(false);
      }
    };
    fetchMyApps();
  }, []);

  const filteredApps =
    statusFilter === 'All'
      ? applications
      : applications.filter((app) => app.status === statusFilter);

  return (
    <section className="page-section">
      <div className="container">
        <div className="section-header">
          <div>
            <h1>My Applications</h1>
            <p className="section-subtitle">
              Monitor all jobs you have applied for and track real-time hiring decisions.
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <select
              className="form-control"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter applications by status"
            >
              <option value="All">All Statuses</option>
              {APPLICATION_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
            <Link to="/jobs" className="btn btn-primary" style={{ whiteSpace: 'nowrap' }}>
              Browse More Jobs
            </Link>
          </div>
        </div>

        <Alert type="error" message={error} onClose={() => setError('')} />

        {loading ? (
          <Loader text="Loading your applications..." />
        ) : filteredApps.length === 0 ? (
          <div className="empty-state">
            <h3>No applications found</h3>
            <p style={{ marginBottom: '1rem' }}>
              {statusFilter === 'All'
                ? "You haven't applied to any jobs yet."
                : `No applications currently marked as "${statusFilter}".`}
            </p>
            <Link to="/jobs" className="btn btn-primary btn-sm">
              Explore Open Roles
            </Link>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {filteredApps.map((app) => (
              <article key={app._id} className="card">
                <div className="job-card-header" style={{ marginBottom: '0.65rem' }}>
                  <div>
                    <h2 style={{ fontSize: '1.2rem', fontWeight: 700 }}>
                      {app.job?.title || 'Job No Longer Available'}
                    </h2>
                    <p className="job-company">
                      {app.job?.company || '-'} • {app.job?.location || '-'}
                    </p>
                  </div>
                  <StatusBadge status={app.status} />
                </div>

                <div className="job-meta" style={{ marginBottom: '0.85rem' }}>
                  {app.job?.jobType && <span className="meta-pill type">{app.job.jobType}</span>}
                  {app.job?.salary && <span className="meta-pill">{app.job.salary}</span>}
                  <span className="meta-pill">
                    Applied {new Date(app.appliedAt).toLocaleDateString('en-IN')}
                  </span>
                </div>

                <div style={{ background: 'var(--surface-muted)', padding: '0.85rem', borderRadius: 'var(--radius-sm)' }}>
                  <strong style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    Your Cover Letter:
                  </strong>
                  <p style={{ marginTop: '0.3rem', fontSize: '0.92rem', color: 'var(--text)' }}>
                    {app.coverLetter}
                  </p>
                </div>

                <div
                  style={{
                    marginTop: '0.9rem',
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '0.75rem',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <div>
                    {app.resumeUrl ? (
                      <a
                        href={resolveAssetUrl(app.resumeUrl)}
                        target="_blank"
                        rel="noreferrer"
                        style={{ color: 'var(--primary)', fontWeight: 600, fontSize: '0.9rem' }}
                      >
                        Download Attached Resume ({app.resumeName || 'Resume'})
                      </a>
                    ) : (
                      <span style={{ color: 'var(--text-light)', fontSize: '0.88rem' }}>
                        No resume file attached
                      </span>
                    )}
                  </div>

                  {app.job?._id && (
                    <Link to={`/jobs/${app.job._id}`} className="btn btn-secondary btn-sm">
                      View Job Details
                    </Link>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
