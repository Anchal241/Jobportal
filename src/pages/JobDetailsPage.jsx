import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Alert from '../components/Alert';
import Loader from '../components/Loader';
import StatusBadge from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';
import api, { getErrorMessage, resolveAssetUrl } from '../services/api';

export default function JobDetailsPage() {
  const { id } = useParams();
  const { user, isAuthenticated } = useAuth();

  const [job, setJob] = useState(null);
  const [existingApplication, setExistingApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [coverLetter, setCoverLetter] = useState('');
  const [resumeFile, setResumeFile] = useState(null);
  const [applyError, setApplyError] = useState('');
  const [applySuccess, setApplySuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchJobDetails = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await api.get(`/jobs/${id}`);
        setJob(res.data.job);

        if (isAuthenticated && user?.role === 'jobseeker') {
          const appsRes = await api.get('/applications/my-applications');
          const match = (appsRes.data.applications || []).find(
            (app) => app.job && app.job._id === id
          );
          if (match) {
            setExistingApplication(match);
          }
        }
      } catch (err) {
        setError(getErrorMessage(err, 'Unable to load job details.'));
      } finally {
        setLoading(false);
      }
    };

    fetchJobDetails();
  }, [id, isAuthenticated, user?.role]);

  const handleApply = async (e) => {
    e.preventDefault();
    setApplyError('');
    setApplySuccess('');

    if (coverLetter.trim().length < 10) {
      setApplyError('Please write a cover letter of at least 10 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('jobId', id);
      formData.append('coverLetter', coverLetter.trim());
      if (resumeFile) {
        formData.append('resume', resumeFile);
      }

      const res = await api.post('/applications', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setExistingApplication(res.data.application);
      setApplySuccess('Application submitted successfully!');
      setCoverLetter('');
      setResumeFile(null);
    } catch (err) {
      setApplyError(getErrorMessage(err, 'Could not submit application.'));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Loader text="Loading job details..." />;

  if (error || !job) {
    return (
      <section className="page-section">
        <div className="container">
          <Alert type="error" message={error || 'Job not found.'} />
          <Link to="/jobs" className="btn btn-secondary">
            Back to Job Listings
          </Link>
        </div>
      </section>
    );
  }

  const isJobOwner =
    user?.role === 'employer' && job.employer && job.employer._id === user._id;

  return (
    <section className="page-section">
      <div className="container">
        <div style={{ marginBottom: '1.25rem' }}>
          <Link to="/jobs" className="btn btn-secondary btn-sm">
            ← Back to Jobs
          </Link>
        </div>

        <div className="details-layout">
          <div className="card">
            <div className="job-card-header">
              <div>
                <h1 style={{ fontSize: '1.8rem', fontWeight: 800 }}>{job.title}</h1>
                <p className="job-company" style={{ fontSize: '1.05rem', marginTop: '0.2rem' }}>
                  {job.company}
                </p>
              </div>
              <span className="meta-pill type">{job.jobType}</span>
            </div>

            <div className="job-meta" style={{ marginTop: '1rem' }}>
              <span className="meta-pill">{job.location}</span>
              <span className="meta-pill category">{job.category}</span>
              <span className="meta-pill">Salary: {job.salary || 'Competitive'}</span>
              <span className="meta-pill">
                Posted {new Date(job.createdAt).toLocaleDateString('en-IN')}
              </span>
            </div>

            <hr className="divider" />

            <h2 style={{ fontSize: '1.15rem', marginBottom: '0.5rem' }}>Job Description</h2>
            <p className="prose-block">{job.description}</p>

            <hr className="divider" />

            <h2 style={{ fontSize: '1.15rem', marginBottom: '0.5rem' }}>Requirements</h2>
            <p className="prose-block">{job.requirements}</p>

            {job.employer?.profile?.companyDescription && (
              <>
                <hr className="divider" />
                <h2 style={{ fontSize: '1.15rem', marginBottom: '0.5rem' }}>
                  About {job.employer.profile.companyName || job.company}
                </h2>
                <p className="prose-block">{job.employer.profile.companyDescription}</p>
                {job.employer.profile.companyWebsite && (
                  <p style={{ marginTop: '0.6rem' }}>
                    <a
                      href={job.employer.profile.companyWebsite}
                      target="_blank"
                      rel="noreferrer"
                      style={{ color: 'var(--primary)', fontWeight: 600 }}
                    >
                      Visit Company Website
                    </a>
                  </p>
                )}
              </>
            )}
          </div>

          <div className="card">
            <h2 style={{ fontSize: '1.25rem', marginBottom: '0.75rem' }}>Apply for This Role</h2>

            <Alert type="success" message={applySuccess} onClose={() => setApplySuccess('')} />
            <Alert type="error" message={applyError} onClose={() => setApplyError('')} />

            {!isAuthenticated && (
              <div>
                <p style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>
                  Please log in or register as a Job Seeker to apply for this vacancy.
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                  <Link to="/login" className="btn btn-primary btn-block">
                    Log In to Apply
                  </Link>
                  <Link to="/register" className="btn btn-secondary btn-block">
                    Create Job Seeker Account
                  </Link>
                </div>
              </div>
            )}

            {isAuthenticated && user?.role === 'employer' && (
              <div>
                <p style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>
                  You are signed in as an Employer. Job applications are submitted by Job Seeker
                  accounts.
                </p>
                {isJobOwner && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                    <Link
                      to={`/employer/jobs/${job._id}/applications`}
                      className="btn btn-primary btn-block"
                    >
                      View Applicants
                    </Link>
                    <Link
                      to={`/employer/edit-job/${job._id}`}
                      className="btn btn-secondary btn-block"
                    >
                      Edit This Job
                    </Link>
                  </div>
                )}
              </div>
            )}

            {isAuthenticated && user?.role === 'jobseeker' && existingApplication && (
              <div>
                <div className="alert alert-info">
                  You have already applied to this position.
                </div>
                <p style={{ marginBottom: '0.6rem' }}>
                  <strong>Current Status:</strong>{' '}
                  <StatusBadge status={existingApplication.status} />
                </p>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '0.75rem' }}>
                  Applied on{' '}
                  {new Date(existingApplication.appliedAt).toLocaleDateString('en-IN')}
                </p>
                {existingApplication.resumeUrl && (
                  <p style={{ marginBottom: '1rem' }}>
                    <a
                      href={resolveAssetUrl(existingApplication.resumeUrl)}
                      target="_blank"
                      rel="noreferrer"
                      style={{ color: 'var(--primary)', fontWeight: 600 }}
                    >
                      View Submitted Resume ({existingApplication.resumeName || 'Resume'})
                    </a>
                  </p>
                )}
                <Link to="/seeker/applications" className="btn btn-secondary btn-block">
                  Go to My Applications
                </Link>
              </div>
            )}

            {isAuthenticated && user?.role === 'jobseeker' && !existingApplication && (
              <form onSubmit={handleApply} noValidate>
                <div className="form-group">
                  <label htmlFor="coverLetter" className="form-label">
                    Cover Letter *
                  </label>
                  <textarea
                    id="coverLetter"
                    className="form-control"
                    placeholder="Introduce yourself and explain why you are a great fit for this job..."
                    value={coverLetter}
                    onChange={(e) => setCoverLetter(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="resumeFile" className="form-label">
                    Upload Resume (PDF, DOC, DOCX - max 5MB)
                  </label>
                  <input
                    id="resumeFile"
                    type="file"
                    accept=".pdf,.doc,.docx"
                    className="form-control"
                    onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
                  />
                  {user?.profile?.resumeUrl && (
                    <p className="form-hint">
                      Optional: If left blank, your saved profile resume (
                      {user.profile.resumeName || 'Resume'}) will be attached.
                    </p>
                  )}
                </div>

                <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
                  {submitting ? 'Submitting Application...' : 'Submit Application'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
