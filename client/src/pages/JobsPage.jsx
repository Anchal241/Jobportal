import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Alert from '../components/Alert';
import JobCard from '../components/JobCard';
import Loader from '../components/Loader';
import { JOB_CATEGORIES, JOB_TYPES } from '../constants/jobOptions';
import api, { getErrorMessage } from '../services/api';

export default function JobsPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [jobType, setJobType] = useState(searchParams.get('jobType') || 'All');
  const [page, setPage] = useState(Number(searchParams.get('page')) || 1);

  const [jobs, setJobs] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchJobs = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { page, limit: 9 };
      if (search.trim()) params.search = search.trim();
      if (category !== 'All') params.category = category;
      if (jobType !== 'All') params.jobType = jobType;

      const res = await api.get('/jobs', { params });
      setJobs(res.data.jobs || []);
      setTotal(res.data.total || 0);
      setTotalPages(res.data.totalPages || 1);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load jobs.'));
    } finally {
      setLoading(false);
    }
  }, [search, category, jobType, page]);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  const syncParams = (next) => {
    const params = new URLSearchParams();
    if (next.search?.trim()) params.set('search', next.search.trim());
    if (next.category && next.category !== 'All') params.set('category', next.category);
    if (next.jobType && next.jobType !== 'All') params.set('jobType', next.jobType);
    if (next.page && next.page > 1) params.set('page', String(next.page));
    setSearchParams(params);
  };

  const handleFilterSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    syncParams({ search, category, jobType, page: 1 });
  };

  const handleCategoryChange = (value) => {
    setCategory(value);
    setPage(1);
    syncParams({ search, category: value, jobType, page: 1 });
  };

  const handleJobTypeChange = (value) => {
    setJobType(value);
    setPage(1);
    syncParams({ search, category, jobType: value, page: 1 });
  };

  const handleReset = () => {
    setSearch('');
    setCategory('All');
    setJobType('All');
    setPage(1);
    setSearchParams({});
  };

  const handlePageChange = (nextPage) => {
    setPage(nextPage);
    syncParams({ search, category, jobType, page: nextPage });
  };

  return (
    <section className="page-section">
      <div className="container">
        <div className="section-header">
          <div>
            <h1>Browse Job Openings</h1>
            <p className="section-subtitle">
              {total} {total === 1 ? 'job' : 'jobs'} available — search by title, company, or
              location.
            </p>
          </div>
        </div>

        <form className="filters-panel" onSubmit={handleFilterSubmit}>
          <div>
            <label htmlFor="job-search" className="form-label">
              Search
            </label>
            <input
              id="job-search"
              type="text"
              className="form-control"
              placeholder="Title, company, or location..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div>
            <label htmlFor="job-category" className="form-label">
              Category
            </label>
            <select
              id="job-category"
              className="form-control"
              value={category}
              onChange={(e) => handleCategoryChange(e.target.value)}
            >
              <option value="All">All Categories</option>
              {JOB_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="job-type" className="form-label">
              Job Type
            </label>
            <select
              id="job-type"
              className="form-control"
              value={jobType}
              onChange={(e) => handleJobTypeChange(e.target.value)}
            >
              <option value="All">All Types</option>
              {JOB_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button type="submit" className="btn btn-primary">
              Search
            </button>
            <button type="button" className="btn btn-secondary" onClick={handleReset}>
              Clear
            </button>
          </div>
        </form>

        <Alert type="error" message={error} onClose={() => setError('')} />

        {loading ? (
          <Loader text="Searching jobs..." />
        ) : jobs.length === 0 ? (
          <div className="empty-state">
            <h3>No matching jobs found</h3>
            <p style={{ marginBottom: '1rem' }}>
              Try adjusting your search keywords or clearing your filters.
            </p>
            <button type="button" className="btn btn-primary btn-sm" onClick={handleReset}>
              Show All Jobs
            </button>
          </div>
        ) : (
          <>
            <div className="grid-3">
              {jobs.map((job) => (
                <JobCard key={job._id} job={job} />
              ))}
            </div>

            {totalPages > 1 && (
              <div className="pagination">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={page <= 1}
                  onClick={() => handlePageChange(page - 1)}
                >
                  Previous
                </button>
                <span style={{ fontWeight: 600, color: 'var(--text-muted)' }}>
                  Page {page} of {totalPages}
                </span>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={page >= totalPages}
                  onClick={() => handlePageChange(page + 1)}
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
