import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Alert from '../components/Alert';
import Loader from '../components/Loader';
import { JOB_CATEGORIES, JOB_TYPES } from '../constants/jobOptions';
import { useAuth } from '../context/AuthContext';
import api, { getErrorMessage } from '../services/api';

export default function PostJobPage() {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const { user } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: '',
    company: user?.profile?.companyName || '',
    location: user?.profile?.companyLocation || '',
    salary: '',
    jobType: 'Full-Time',
    category: 'Software Development',
    description: '',
    requirements: '',
  });

  const [loading, setLoading] = useState(isEditing);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (!isEditing) return;

    const loadJob = async () => {
      try {
        const res = await api.get(`/jobs/${id}`);
        const job = res.data.job;
        setFormData({
          title: job.title || '',
          company: job.company || '',
          location: job.location || '',
          salary: job.salary || '',
          jobType: job.jobType || 'Full-Time',
          category: job.category || 'Software Development',
          description: job.description || '',
          requirements: job.requirements || '',
        });
      } catch (err) {
        setError(getErrorMessage(err, 'Failed to load job for editing.'));
      } finally {
        setLoading(false);
      }
    };

    loadJob();
  }, [id, isEditing]);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const validate = () => {
    if (formData.title.trim().length < 3) return 'Job title must be at least 3 characters.';
    if (!formData.company.trim()) return 'Company name is required.';
    if (!formData.location.trim()) return 'Job location is required.';
    if (formData.description.trim().length < 20) {
      return 'Job description must be at least 20 characters.';
    }
    if (!formData.requirements.trim()) return 'Job requirements are required.';
    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        ...formData,
        title: formData.title.trim(),
        company: formData.company.trim(),
        location: formData.location.trim(),
        salary: formData.salary.trim() || 'Competitive',
        description: formData.description.trim(),
        requirements: formData.requirements.trim(),
      };

      if (isEditing) {
        await api.put(`/jobs/${id}`, payload);
        setSuccess('Job posting updated successfully!');
      } else {
        await api.post('/jobs', payload);
        setSuccess('Job posted successfully!');
      }

      setTimeout(() => {
        navigate('/employer/dashboard');
      }, 700);
    } catch (err) {
      setError(getErrorMessage(err, 'Could not save job posting.'));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Loader text="Loading job details..." />;

  return (
    <section className="page-section">
      <div className="container" style={{ maxWidth: '820px' }}>
        <div className="section-header">
          <div>
            <h1>{isEditing ? 'Edit Job Posting' : 'Post a New Job Vacancy'}</h1>
            <p className="section-subtitle">
              {isEditing
                ? 'Update your vacancy details below.'
                : 'Fill out the job details to attract qualified candidates.'}
            </p>
          </div>
          <Link to="/employer/dashboard" className="btn btn-secondary btn-sm">
            Back to Dashboard
          </Link>
        </div>

        <div className="form-card">
          <Alert type="success" message={success} onClose={() => setSuccess('')} />
          <Alert type="error" message={error} onClose={() => setError('')} />

          <form onSubmit={handleSubmit} noValidate>
            <div className="grid-2">
              <div className="form-group">
                <label htmlFor="title" className="form-label">
                  Job Title *
                </label>
                <input
                  id="title"
                  name="title"
                  type="text"
                  className="form-control"
                  placeholder="e.g. Junior MERN Stack Developer"
                  value={formData.title}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="company" className="form-label">
                  Company Name *
                </label>
                <input
                  id="company"
                  name="company"
                  type="text"
                  className="form-control"
                  placeholder="e.g. TechSpark Solutions"
                  value={formData.company}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label htmlFor="location" className="form-label">
                  Location *
                </label>
                <input
                  id="location"
                  name="location"
                  type="text"
                  className="form-control"
                  placeholder="e.g. Bengaluru, India or Remote"
                  value={formData.location}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="salary" className="form-label">
                  Salary Range
                </label>
                <input
                  id="salary"
                  name="salary"
                  type="text"
                  className="form-control"
                  placeholder="e.g. ₹6,00,000 - ₹8,00,000 / year"
                  value={formData.salary}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label htmlFor="category" className="form-label">
                  Category *
                </label>
                <select
                  id="category"
                  name="category"
                  className="form-control"
                  value={formData.category}
                  onChange={handleChange}
                >
                  {JOB_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="jobType" className="form-label">
                  Job Type *
                </label>
                <select
                  id="jobType"
                  name="jobType"
                  className="form-control"
                  value={formData.jobType}
                  onChange={handleChange}
                >
                  {JOB_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="description" className="form-label">
                Job Description *
              </label>
              <textarea
                id="description"
                name="description"
                className="form-control"
                style={{ minHeight: '140px' }}
                placeholder="Describe responsibilities, tech stack, and team culture (min 20 characters)..."
                value={formData.description}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="requirements" className="form-label">
                Requirements *
              </label>
              <textarea
                id="requirements"
                name="requirements"
                className="form-control"
                style={{ minHeight: '120px' }}
                placeholder="List required skills, qualifications, and experience..."
                value={formData.requirements}
                onChange={handleChange}
                required
              />
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
              <Link to="/employer/dashboard" className="btn btn-secondary">
                Cancel
              </Link>
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting
                  ? isEditing
                    ? 'Saving Changes...'
                    : 'Publishing Job...'
                  : isEditing
                  ? 'Save Changes'
                  : 'Publish Job'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
