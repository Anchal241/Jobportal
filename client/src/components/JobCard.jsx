import { Link } from 'react-router-dom';

export default function JobCard({ job }) {
  const postedDate = job.createdAt
    ? new Date(job.createdAt).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : '';

  return (
    <article className="job-card">
      <div>
        <div className="job-card-header">
          <div>
            <h3 className="job-title">{job.title}</h3>
            <p className="job-company">{job.company}</p>
          </div>
          <span className="meta-pill type">{job.jobType}</span>
        </div>

        <div className="job-meta">
          <span className="meta-pill">{job.location}</span>
          <span className="meta-pill category">{job.category}</span>
          {postedDate && <span className="meta-pill">Posted {postedDate}</span>}
        </div>

        <p className="job-excerpt" style={{ marginTop: '0.85rem' }}>
          {job.description}
        </p>
      </div>

      <div className="job-card-footer">
        <span className="salary-text">{job.salary || 'Competitive'}</span>
        <Link to={`/jobs/${job._id}`} className="btn btn-primary btn-sm">
          View Details
        </Link>
      </div>
    </article>
  );
}
