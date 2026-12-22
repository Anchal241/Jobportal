import { useCallback, useEffect, useState } from 'react';
import Alert from '../components/Alert';
import Loader from '../components/Loader';
import api, { getErrorMessage } from '../services/api';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState({ items: [], total: 0, page: 1, totalPages: 1 });
  const [jobs, setJobs] = useState({ items: [], total: 0, page: 1, totalPages: 1 });
  const [userSearchInput, setUserSearchInput] = useState('');
  const [userSearch, setUserSearch] = useState('');
  const [userRoleInput, setUserRoleInput] = useState('');
  const [userRole, setUserRole] = useState('');
  const [jobSearchInput, setJobSearchInput] = useState('');
  const [jobSearch, setJobSearch] = useState('');
  const [userPage, setUserPage] = useState(1);
  const [jobPage, setJobPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [actionKey, setActionKey] = useState('');

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/admin/dashboard', {
        params: { userSearch, userRole, userPage, jobSearch, jobPage },
      });
      setStats(res.data.stats);
      setUsers(res.data.users || { items: [], total: 0, page: 1, totalPages: 1 });
      setJobs(res.data.jobs || { items: [], total: 0, page: 1, totalPages: 1 });
      if (userPage > res.data.users.totalPages) setUserPage(res.data.users.totalPages);
      if (jobPage > res.data.jobs.totalPages) setJobPage(res.data.jobs.totalPages);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load the admin dashboard.'));
    } finally {
      setLoading(false);
    }
  }, [jobPage, jobSearch, userPage, userRole, userSearch]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleDeleteUser = async (user) => {
    const related = user.role === 'employer' ? ' Their job postings and applications will also be deleted.' : ' Their applications will also be deleted.';
    if (!window.confirm(`Delete ${user.name} (${user.email})?${related}`)) return;

    setActionKey(`user:${user._id}`);
    setError('');
    setSuccess('');
    try {
      await api.delete(`/admin/users/${user._id}`);
      setSuccess(`Deleted ${user.name} and related records.`);
      await loadDashboard();
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to delete user.'));
    } finally {
      setActionKey('');
    }
  };

  const handleDeleteJob = async (job) => {
    if (!window.confirm(`Delete “${job.title}” and all applications for it?`)) return;

    setActionKey(`job:${job._id}`);
    setError('');
    setSuccess('');
    try {
      await api.delete(`/admin/jobs/${job._id}`);
      setSuccess(`Deleted “${job.title}” and its applications.`);
      await loadDashboard();
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to delete job.'));
    } finally {
      setActionKey('');
    }
  };

  return (
    <section className="page-section">
      <div className="container">
        <div className="section-header">
          <div>
            <h1>Admin Dashboard</h1>
            <p className="section-subtitle">Review platform activity and manage user accounts and job posts.</p>
          </div>
          <button type="button" className="btn btn-secondary" onClick={() => loadDashboard()} disabled={loading}>
            Refresh
          </button>
        </div>

        <Alert type="success" message={success} onClose={() => setSuccess('')} />
        <Alert type="error" message={error} onClose={() => setError('')} />

        {loading ? (
          <Loader text="Loading admin dashboard..." />
        ) : stats ? (
          <>
            <div className="stats-grid">
              <div className="stat-card"><div className="stat-label">All Users</div><div className="stat-value">{stats.totalUsers}</div></div>
              <div className="stat-card"><div className="stat-label">Job Seekers</div><div className="stat-value">{stats.jobSeekers}</div></div>
              <div className="stat-card"><div className="stat-label">Employers</div><div className="stat-value">{stats.employers}</div></div>
              <div className="stat-card"><div className="stat-label">Job Posts</div><div className="stat-value">{stats.totalJobs}</div></div>
              <div className="stat-card"><div className="stat-label">Applications</div><div className="stat-value">{stats.totalApplications}</div></div>
            </div>

            <div className="card" style={{ marginBottom: '1.5rem' }}>
              <div className="section-header" style={{ marginBottom: '1rem' }}>
                <h2 style={{ fontSize: '1.25rem' }}>User Accounts</h2>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>{users.total} account(s)</span>
              </div>
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  setUserSearch(userSearchInput.trim());
                  setUserRole(userRoleInput);
                  setUserPage(1);
                }}
                style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1rem' }}
              >
                <input
                  className="form-control"
                  aria-label="Search users"
                  placeholder="Search name or email"
                  value={userSearchInput}
                  onChange={(event) => setUserSearchInput(event.target.value)}
                  style={{ flex: '1 1 220px' }}
                />
                <select
                  className="form-control"
                  aria-label="Filter users by role"
                  value={userRoleInput}
                  onChange={(event) => setUserRoleInput(event.target.value)}
                  style={{ flex: '0 1 190px' }}
                >
                  <option value="">All roles</option>
                  <option value="jobseeker">Job Seekers</option>
                  <option value="employer">Employers</option>
                </select>
                <button type="submit" className="btn btn-primary">Search users</button>
              </form>
              {users.items.length === 0 ? (
                <div className="empty-state"><h3>{users.total ? 'No users on this page' : 'No matching user accounts'}</h3></div>
              ) : (
                <div className="table-wrap">
                  <table>
                    <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Joined</th><th>Actions</th></tr></thead>
                    <tbody>
                      {users.items.map((user) => (
                        <tr key={user._id}>
                          <td><strong>{user.name}</strong></td>
                          <td>{user.email}</td>
                          <td><span className="meta-pill type">{user.role === 'jobseeker' ? 'Job Seeker' : 'Employer'}</span></td>
                          <td>{new Date(user.createdAt).toLocaleDateString('en-IN')}</td>
                          <td>
                            <button type="button" className="btn btn-danger btn-sm" disabled={Boolean(actionKey)} onClick={() => handleDeleteUser(user)}>
                              {actionKey === `user:${user._id}` ? 'Deleting...' : 'Delete account'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              <div className="pagination">
                <button type="button" className="btn btn-secondary btn-sm" disabled={userPage <= 1 || loading} onClick={() => setUserPage((page) => page - 1)}>Previous</button>
                <span>Page {users.page} of {users.totalPages}</span>
                <button type="button" className="btn btn-secondary btn-sm" disabled={userPage >= users.totalPages || loading} onClick={() => setUserPage((page) => page + 1)}>Next</button>
              </div>
            </div>

            <div className="card">
              <div className="section-header" style={{ marginBottom: '1rem' }}>
                <h2 style={{ fontSize: '1.25rem' }}>Job Posts</h2>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>{jobs.total} listing(s)</span>
              </div>
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  setJobSearch(jobSearchInput.trim());
                  setJobPage(1);
                }}
                style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1rem' }}
              >
                <input
                  className="form-control"
                  aria-label="Search job posts"
                  placeholder="Search title, company, location, or employer"
                  value={jobSearchInput}
                  onChange={(event) => setJobSearchInput(event.target.value)}
                  style={{ flex: '1 1 260px' }}
                />
                <button type="submit" className="btn btn-primary">Search jobs</button>
              </form>
              {jobs.items.length === 0 ? (
                <div className="empty-state"><h3>{jobs.total ? 'No jobs on this page' : 'No matching job posts'}</h3></div>
              ) : (
                <div className="table-wrap">
                  <table>
                    <thead><tr><th>Title</th><th>Company</th><th>Employer</th><th>Posted</th><th>Actions</th></tr></thead>
                    <tbody>
                      {jobs.items.map((job) => (
                        <tr key={job._id}>
                          <td><strong>{job.title}</strong><div style={{ fontSize: '0.82rem', color: 'var(--text-light)' }}>{job.location}</div></td>
                          <td>{job.company}</td>
                          <td>{job.employer?.name || 'Account removed'}<div style={{ fontSize: '0.82rem', color: 'var(--text-light)' }}>{job.employer?.email || ''}</div></td>
                          <td>{new Date(job.createdAt).toLocaleDateString('en-IN')}</td>
                          <td>
                            <button type="button" className="btn btn-danger btn-sm" disabled={Boolean(actionKey)} onClick={() => handleDeleteJob(job)}>
                              {actionKey === `job:${job._id}` ? 'Deleting...' : 'Delete post'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              <div className="pagination">
                <button type="button" className="btn btn-secondary btn-sm" disabled={jobPage <= 1 || loading} onClick={() => setJobPage((page) => page - 1)}>Previous</button>
                <span>Page {jobs.page} of {jobs.totalPages}</span>
                <button type="button" className="btn btn-secondary btn-sm" disabled={jobPage >= jobs.totalPages || loading} onClick={() => setJobPage((page) => page + 1)}>Next</button>
              </div>
            </div>
          </>
        ) : null}
      </div>
    </section>
  );
}
