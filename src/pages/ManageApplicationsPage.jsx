import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Alert from '../components/Alert';
import Loader from '../components/Loader';
import StatusBadge from '../components/StatusBadge';
import { APPLICATION_STATUSES } from '../constants/jobOptions';
import api, { getErrorMessage, resolveAssetUrl } from '../services/api';

export default function ManageApplicationsPage() {
  const { jobId } = useParams();

  const [applications, setApplications] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState(jobId || 'All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [expandedId, setExpandedId] = useState('');

  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchApplications = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (selectedJobId && selectedJobId !== 'All') params.jobId = selectedJobId;
      if (selectedStatus && selectedStatus !== 'All') params.status = selectedStatus;

      const res = await api.get('/applications/employer/all', { params });
      setApplications(res.data.applications || []);
      setJobs(res.data.jobs || []);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load applications.'));
    } finally {
      setLoading(false);
    }
  }, [selectedJobId, selectedStatus]);

  useEffect(() => {
    setSelectedJobId(jobId || 'All');
  }, [jobId]);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  const handleStatusChange = async (applicationId, newStatus) => {
    setUpdatingId(applicationId);
    setError('');
    setSuccess('');
    try {
      const res = await api.patch(`/applications/${applicationId}/status`, {
        status: newStatus,
      });
      setApplications((prev) =>
        prev.map((app) => (app._id === applicationId ? res.data.application : app))
      );
      setSuccess(`Updated application status to ${newStatus}.`);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to update status.'));
    } finally {
      setUpdatingId('');
    }
  };

  return (
    <section className="page-section">
      <div className="container">
        <div className="section-header">
          <div>
            <h1>Manage Candidate Applications</h1>
            <p className="section-subtitle">
              Review applicant profiles, resumes, and update hiring statuses.
            </p>
          </div>
          <Link to="/employer/dashboard" className="btn btn-secondary btn-sm">
            Back to Dashboard
          </Link>
        </div>

        <div className="filters-panel" style={{ gridTemplateColumns: '1fr 1fr auto' }}>
          <div>
            <label htmlFor="filter-job" className="form-label">
              Filter by Job Posting
            </label>
            <select
              id="filter-job"
              className="form-control"
              value={selectedJobId}
              onChange={(e) => setSelectedJobId(e.target.value)}
            >
              <option value="All">All My Job Postings</option>
              {jobs.map((job) => (
                <option key={job._id} value={job._id}>
                  {job.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filter-status" className="form-label">
              Filter by Status
            </label>
            <select
              id="filter-status"
              className="form-control"
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
            >
              <option value="All">All Statuses</option>
              {APPLICATION_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              setSelectedJobId('All');
              setSelectedStatus('All');
            }}
          >
            Reset
          </button>
        </div>

        <Alert type="success" message={success} onClose={() => setSuccess('')} />
        <Alert type="error" message={error} onClose={() => setError('')} />

        {loading ? (
          <Loader text="Loading applications..." />
        ) : applications.length === 0 ? (
          <div className="empty-state">
            <h3>No applications to review</h3>
            <p>When job seekers apply to your job postings, they will appear here.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {applications.map((app) => {
              const applicant = app.applicant || {};
              const profile = applicant.profile || {};
              const isExpanded = expandedId === app._id;

              return (
                <article key={app._id} className="card">
                  <div className="job-card-header" style={{ flexWrap: 'wrap' }}>
                    <div>
                      <h2 style={{ fontSize: '1.15rem', fontWeight: 700 }}>
                        {applicant.name || 'Candidate'}
                      </h2>
                      <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                        Applied for <strong>{app.job?.title || 'Job'}</strong> •{' '}
                        {applicant.email}
                        {applicant.phone ? ` • ${applicant.phone}` : ''}
                      </p>
                      {profile.headline && (
                        <p style={{ color: 'var(--primary)', fontSize: '0.88rem', fontWeight: 600, marginTop: '0.2rem' }}>
                          {profile.headline}
                        </p>
                      )}
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
                      <StatusBadge status={app.status} />
                      <select
                        className="form-control"
                        style={{ width: 'auto', padding: '0.4rem 0.65rem' }}
                        value={app.status}
                        disabled={updatingId === app._id}
                        aria-label={`Update status for ${applicant.name}`}
                        onChange={(e) => handleStatusChange(app._id, e.target.value)}
                      >
                        {APPLICATION_STATUSES.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="job-meta" style={{ marginTop: '0.75rem' }}>
                    <span className="meta-pill">
                      Applied {new Date(app.appliedAt).toLocaleDateString('en-IN')}
                    </span>
                    {profile.location && <span className="meta-pill">{profile.location}</span>}
                    {app.resumeUrl && (
                      <a
                        href={resolveAssetUrl(app.resumeUrl)}
                        target="_blank"
                        rel="noreferrer"
                        className="meta-pill type"
                      >
                        Download Resume ({app.resumeName || 'File'})
                      </a>
                    )}
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => setExpandedId(isExpanded ? '' : app._id)}
                    >
                      {isExpanded ? 'Hide Candidate Details' : 'View Candidate Details'}
                    </button>
                  </div>

                  {isExpanded && (
                    <div
                      style={{
                        marginTop: '1rem',
                        paddingTop: '1rem',
                        borderTop: '1px solid var(--border)',
                        display: 'grid',
                        gap: '0.85rem',
                      }}
                    >
                      <div>
                        <strong>Cover Letter:</strong>
                        <p className="prose-block" style={{ marginTop: '0.25rem' }}>
                          {app.coverLetter}
                        </p>
                      </div>

                      {profile.bio && (
                        <div>
                          <strong>About Candidate:</strong>
                          <p className="prose-block" style={{ marginTop: '0.25rem' }}>
                            {profile.bio}
                          </p>
                        </div>
                      )}

                      {Array.isArray(profile.skills) && profile.skills.length > 0 && (
                        <div>
                          <strong style={{ display: 'block', marginBottom: '0.4rem' }}>
                            Skills:
                          </strong>
                          <div className="skill-tags">
                            {profile.skills.map((skill, idx) => (
                              <span key={`${skill}-${idx}`} className="skill-tag">
                                {skill}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {profile.experience && (
                        <div>
                          <strong>Experience:</strong>
                          <p className="prose-block">{profile.experience}</p>
                        </div>
                      )}

                      {profile.education && (
                        <div>
                          <strong>Education:</strong>
                          <p className="prose-block">{profile.education}</p>
                        </div>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
