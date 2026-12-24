import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import JobCard from '../components/JobCard';
import Loader from '../components/Loader';
import SearchBar from '../components/SearchBar';
import { JOB_CATEGORIES } from '../constants/jobOptions';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function HomePage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [recentJobs, setRecentJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchRecentJobs = async () => {
      try {
        const res = await api.get('/jobs', { params: { limit: 6 } });
        setRecentJobs(res.data.jobs || []);
      } catch {
        setRecentJobs([]);
      } finally {
        setLoading(false);
      }
    };
    fetchRecentJobs();
  }, []);

  const handleSearch = (query) => {
    const params = new URLSearchParams();
    if (query.trim()) {
      params.set('search', query.trim());
    }
    navigate(`/jobs?${params.toString()}`);
  };

  return (
    <div>
      <section className="hero">
        <div className="container">
          <div className="hero-content">
            <span className="hero-eyebrow">MERN Stack Career Platform</span>
            <h1>Find the right opportunity or hire top talent faster.</h1>
            <p>
              CareerBridge connects job seekers with verified employers across tech, design,
              business, and internships — with live application tracking from submission to offer.
            </p>

            <SearchBar
              value={searchQuery}
              onChange={setSearchQuery}
              onSubmit={handleSearch}
              placeholder="Search by job title, company, or city..."
            />

            <div className="chip-row">
              {JOB_CATEGORIES.slice(0, 5).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className="category-chip"
                  onClick={() => navigate(`/jobs?category=${encodeURIComponent(cat)}`)}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="hero-actions">
              <Link to="/jobs" className="btn btn-accent">
                Browse All Jobs
              </Link>
              {!isAuthenticated ? (
                <Link to="/register" className="btn btn-secondary">
                  Create Free Account
                </Link>
              ) : user?.role === 'employer' ? (
                <Link to="/employer/post-job" className="btn btn-secondary">
                  Post a Job Vacancy
                </Link>
              ) : (
                <Link to="/seeker/dashboard" className="btn btn-secondary">
                  Go to My Dashboard
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="page-section">
        <div className="container">
          <div className="section-header">
            <div>
              <h2>Latest Job Openings</h2>
              <p className="section-subtitle">
                Fresh vacancies posted directly by employers in MongoDB.
              </p>
            </div>
            <Link to="/jobs" className="btn btn-secondary">
              View All Jobs
            </Link>
          </div>

          {loading ? (
            <Loader text="Loading latest opportunities..." />
          ) : recentJobs.length === 0 ? (
            <div className="empty-state">
              <h3>No jobs posted yet</h3>
              <p>Register as an Employer to post the first job opening!</p>
            </div>
          ) : (
            <div className="grid-3">
              {recentJobs.map((job) => (
                <JobCard key={job._id} job={job} />
              ))}
            </div>
          )}

          <div className="grid-2" style={{ marginTop: '3rem' }}>
            <div className="card">
              <h3 style={{ marginBottom: '0.5rem' }}>For Job Seekers</h3>
              <p style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>
                Build your profile, upload your resume, search across roles and locations, apply in
                seconds, and track whether you are Pending, Shortlisted, Selected, or Rejected.
              </p>
              <Link to="/register" className="btn btn-primary btn-sm">
                Register as Job Seeker
              </Link>
            </div>

            <div className="card">
              <h3 style={{ marginBottom: '0.5rem' }}>For Employers</h3>
              <p style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>
                Create your company profile, publish or edit job vacancies, review applicant resumes
                and cover letters, and update hiring statuses in real time.
              </p>
              <Link to="/register" className="btn btn-accent btn-sm">
                Register as Employer
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
