import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Alert from '../components/Alert';
import Loader from '../components/Loader';
import { useAuth } from '../context/AuthContext';
import api, { getErrorMessage } from '../services/api';

export default function EmployerDashboard() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [deletingId, setDeletingId] = useState('');

  const loadDashboard = async () => {
    setLoading(true);
    setError('');
    try {
      const [jobsRes, appsRes] = await Promise.all([
        api.get('/jobs/my-jobs'),
        api.get('/applications/employer/all'),
      ]);
      setJobs(jobsRes.data.jobs || []);
      setApplications(appsRes.data.applications || []);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load employer dashboard.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const handleDeleteJob = async (jobId, jobTitle) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${jobTitle}"? All applications for this job will also be removed.`
    );
    if (!confirmed) return;

    setDeletingId(jobId);
    setError('');
    setSuccess('');
    try {
      await api.delete(`/jobs/${jobId}`);
      setJobs((prev) => prev.filter((j) => j._id !== jobId));
      setApplications((prev) => prev.filter((a) => a.job?._id !== jobId));
      setSuccess(`Deleted "${jobTitle}" successfully.`);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to delete job posting.'));
    } finally {
      setDeletingId('');
    }
  };

  const stats = {
    totalJobs: jobs.length,
    totalApplicants: applications.length,
    shortlisted: applications.filter((a) => a.status === 'Shortlisted').length,
    selected: applications.filter((a) => a.status === 'Selected').length,
  };

  return (
    <section className="page-section">
      <div className="container">
        <div className="section-header">
          <div>
            <h1>
              {user?.profile?.companyName ? `${user.profile.companyName} Dashboard` : 'Employer Dashboard'}
            </h1>
            <p className="section-subtitle">
              Manage your job postings and review incoming candidate applications.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
            <Link to="/employer/post-job" className="btn btn-primary">
              + Post a Job
            </Link>
            <Link to="/employer/applications" className="btn btn-secondary">
              Manage Applications
            </Link>
          </div>
        </div>

        <Alert type="success" message={success} onClose={() => setSuccess('')} />
        <Alert type="error" message={error} onClose={() => setError('')} />

        {loading ? (
          <Loader text="Loading employer dashboard..." />
        ) : (
          <>
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-label">Posted Jobs</div>
                <div className="stat-value">{stats.totalJobs}</div>
              </div>
              <div className="stat-card">
                <div className="stat-label">Total Applicants</div>
                <div className="stat-value">{stats.totalApplicants}</div>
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
                <h2 style={{ fontSize: '1.25rem' }}>Your Job Postings</h2>
                <Link to="/employer/post-job" className="btn btn-primary btn-sm">
                  Post New Vacancy
                </Link>
              </div>

              {jobs.length === 0 ? (
                <div className="empty-state">
                  <h3>No job postings yet</h3>
                  <p style={{ marginBottom: '1rem' }}>
                    Publish your first job vacancy to start receiving applications.
                  </p>
                  <Link to="/employer/post-job" className="btn btn-primary btn-sm">
                    Post a Job
                  </Link>
                </div>
              ) : (
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Title</th>
                        <th>Location</th>
                        <th>Type</th>
                        <th>Applicants</th>
                        <th>Posted</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {jobs.map((job) => (
                        <tr key={job._id}>
                          <td>
                            <strong>{job.title}</strong>
                            <div style={{ fontSize: '0.82rem', color: 'var(--text-light)' }}>
                              {job.category}
                            </div>
                          </td>
                          <td>{job.location}</td>
                          <td>
                            <span className="meta-pill type">{job.jobType}</span>
                          </td>
                          <td>
                            <strong>{job.applicationCount || 0}</strong>
                          </td>
                          <td>{new Date(job.createdAt).toLocaleDateString('en-IN')}</td>
                          <td>
                            <div className="table-actions">
                              <Link
                                to={`/employer/jobs/${job._id}/applications`}
                                className="btn btn-primary btn-sm"
                              >
                                Applicants
                              </Link>
                              <Link
                                to={`/employer/edit-job/${job._id}`}
                                className="btn btn-secondary btn-sm"
                              >
                                Edit
                              </Link>
                              <button
                                type="button"
                                className="btn btn-danger btn-sm"
                                disabled={deletingId === job._id}
                                onClick={() => handleDeleteJob(job._id, job.title)}
                              >
                                {deletingId === job._id ? 'Deleting...' : 'Delete'}
                              </button>
                            </div>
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
