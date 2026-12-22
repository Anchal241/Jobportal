import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Alert from '../components/Alert';
import Loader from '../components/Loader';
import StatusBadge from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';
import api, { getErrorMessage } from '../services/api';

export default function JobSeekerDashboard() {
  const { user } = useAuth();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchApps = async () => {
      try {
        const res = await api.get('/applications/my-applications');
        setApplications(res.data.applications || []);
      } catch (err) {
        setError(getErrorMessage(err, 'Failed to load your dashboard data.'));
      } finally {
        setLoading(false);
      }
    };
    fetchApps();
  }, []);

  const stats = {
    total: applications.length,
    pending: applications.filter((a) => a.status === 'Pending').length,
    shortlisted: applications.filter((a) => a.status === 'Shortlisted').length,
    selected: applications.filter((a) => a.status === 'Selected').length,
  };

  return (
    <section className="page-section">
      <div className="container">
        <div className="section-header">
          <div>
            <h1>Welcome, {user?.name}</h1>
            <p className="section-subtitle">
              Track your job applications and keep your profile ready for employers.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
            <Link to="/jobs" className="btn btn-primary">
              Browse Jobs
            </Link>
            <Link to="/profile" className="btn btn-secondary">
              Update Profile
            </Link>
          </div>
        </div>

        <Alert type="error" message={error} onClose={() => setError('')} />

        {loading ? (
          <Loader text="Loading your dashboard..." />
        ) : (
          <>
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-label">Total Applied</div>
                <div className="stat-value">{stats.total}</div>
              </div>
              <div className="stat-card">
                <div className="stat-label">Pending</div>
                <div className="stat-value">{stats.pending}</div>
              </div>
              <div className="stat-card">
                <div className="stat-label">Shortlisted</div>
                <div className="stat-value">{stats.shortlisted}</div>
              </div>
              <div className="stat-card">
                <div className="stat-label">Selected</div>
                <div className="stat-value">{stats.selected}</div>
              </div>
            </div>

            <div className="card">
              <div className="section-header" style={{ marginBottom: '1rem' }}>
                <h2 style={{ fontSize: '1.25rem' }}>Recent Applications</h2>
                <Link to="/seeker/applications" className="btn btn-secondary btn-sm">
                  View All
                </Link>
              </div>

              {applications.length === 0 ? (
                <div className="empty-state">
                  <h3>No applications yet</h3>
                  <p style={{ marginBottom: '1rem' }}>
                    Start exploring open roles and submit your first application.
                  </p>
                  <Link to="/jobs" className="btn btn-primary btn-sm">
                    Find Jobs
                  </Link>
                </div>
              ) : (
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Job Title</th>
                        <th>Company</th>
                        <th>Location</th>
                        <th>Applied Date</th>
                        <th>Status</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {applications.slice(0, 5).map((app) => (
                        <tr key={app._id}>
                          <td>
                            <strong>{app.job?.title || 'Job Removed'}</strong>
                          </td>
                          <td>{app.job?.company || '-'}</td>
                          <td>{app.job?.location || '-'}</td>
                          <td>{new Date(app.appliedAt).toLocaleDateString('en-IN')}</td>
                          <td>
                            <StatusBadge status={app.status} />
                          </td>
                          <td>
                            {app.job?._id && (
                              <Link to={`/jobs/${app.job._id}`} className="btn btn-secondary btn-sm">
                                View Job
                              </Link>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
