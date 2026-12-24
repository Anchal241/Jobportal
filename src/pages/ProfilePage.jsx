import { useEffect, useState } from 'react';
import Alert from '../components/Alert';
import Loader from '../components/Loader';
import { useAuth } from '../context/AuthContext';
import api, { getErrorMessage, resolveAssetUrl } from '../services/api';

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [resumeFile, setResumeFile] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    // Job Seeker fields
    headline: '',
    bio: '',
    skills: '',
    experience: '',
    education: '',
    location: '',
    // Employer fields
    companyName: '',
    companyDescription: '',
    companyWebsite: '',
    companyLocation: '',
    industry: '',
    companySize: '',
  });

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await api.get('/users/profile');
        const u = res.data.user;
        updateUser(u);
        setFormData({
          name: u.name || '',
          phone: u.phone || '',
          headline: u.profile?.headline || '',
          bio: u.profile?.bio || '',
          skills: Array.isArray(u.profile?.skills) ? u.profile.skills.join(', ') : '',
          experience: u.profile?.experience || '',
          education: u.profile?.education || '',
          location: u.profile?.location || '',
          companyName: u.profile?.companyName || '',
          companyDescription: u.profile?.companyDescription || '',
          companyWebsite: u.profile?.companyWebsite || '',
          companyLocation: u.profile?.companyLocation || '',
          industry: u.profile?.industry || '',
          companySize: u.profile?.companySize || '',
        });
      } catch (err) {
        setError(getErrorMessage(err, 'Failed to load profile.'));
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (formData.name.trim().length < 2) {
      setError('Name must be at least 2 characters.');
      return;
    }

    setSaving(true);
    try {
      let res;
      if (user?.role === 'jobseeker') {
        const payload = new FormData();
        payload.append('name', formData.name.trim());
        payload.append('phone', formData.phone.trim());
        payload.append('headline', formData.headline.trim());
        payload.append('bio', formData.bio.trim());
        payload.append('skills', formData.skills);
        payload.append('experience', formData.experience.trim());
        payload.append('education', formData.education.trim());
        payload.append('location', formData.location.trim());
        if (resumeFile) {
          payload.append('resume', resumeFile);
        }
        res = await api.put('/users/profile', payload, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      } else {
        res = await api.put('/users/profile', {
          name: formData.name.trim(),
          phone: formData.phone.trim(),
          companyName: formData.companyName.trim(),
          companyDescription: formData.companyDescription.trim(),
          companyWebsite: formData.companyWebsite.trim(),
          companyLocation: formData.companyLocation.trim(),
          industry: formData.industry.trim(),
          companySize: formData.companySize.trim(),
        });
      }

      updateUser(res.data.user);
      setResumeFile(null);
      setSuccess('Profile updated successfully!');
    } catch (err) {
      setError(getErrorMessage(err, 'Could not update profile.'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loader text="Loading profile..." />;

  return (
    <section className="page-section">
      <div className="container" style={{ maxWidth: '820px' }}>
        <div className="section-header">
          <div>
            <h1>{user?.role === 'employer' ? 'Company & Account Profile' : 'My Profile'}</h1>
            <p className="section-subtitle">
              Signed in as <strong>{user?.email}</strong> (
              {user?.role === 'employer' ? 'Employer' : 'Job Seeker'})
            </p>
          </div>
        </div>

        <div className="form-card">
          <Alert type="success" message={success} onClose={() => setSuccess('')} />
          <Alert type="error" message={error} onClose={() => setError('')} />

          <form onSubmit={handleSubmit} noValidate>
            <div className="grid-2">
              <div className="form-group">
                <label htmlFor="profile-name" className="form-label">
                  Full Name *
                </label>
                <input
                  id="profile-name"
                  name="name"
                  type="text"
                  className="form-control"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="profile-phone" className="form-label">
                  Phone Number
                </label>
                <input
                  id="profile-phone"
                  name="phone"
                  type="tel"
                  className="form-control"
                  value={formData.phone}
                  onChange={handleChange}
                />
              </div>
            </div>

            {user?.role === 'jobseeker' ? (
              <>
                <div className="grid-2">
                  <div className="form-group">
                    <label htmlFor="headline" className="form-label">
                      Professional Headline
                    </label>
                    <input
                      id="headline"
                      name="headline"
                      type="text"
                      className="form-control"
                      placeholder="e.g. MERN Stack Developer | B.Tech CS"
                      value={formData.headline}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="location" className="form-label">
                      Location
                    </label>
                    <input
                      id="location"
                      name="location"
                      type="text"
                      className="form-control"
                      placeholder="e.g. Pune, India"
                      value={formData.location}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="skills" className="form-label">
                    Skills (comma-separated)
                  </label>
                  <input
                    id="skills"
                    name="skills"
                    type="text"
                    className="form-control"
                    placeholder="e.g. React.js, Node.js, Express.js, MongoDB, CSS"
                    value={formData.skills}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="bio" className="form-label">
                    About / Summary
                  </label>
                  <textarea
                    id="bio"
                    name="bio"
                    className="form-control"
                    placeholder="Write a short bio highlighting your strengths and career goals..."
                    value={formData.bio}
                    onChange={handleChange}
                  />
                </div>

                <div className="grid-2">
                  <div className="form-group">
                    <label htmlFor="experience" className="form-label">
                      Experience
                    </label>
                    <textarea
                      id="experience"
                      name="experience"
                      className="form-control"
                      placeholder="Internships, projects, or work experience..."
                      value={formData.experience}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="education" className="form-label">
                      Education
                    </label>
                    <textarea
                      id="education"
                      name="education"
                      className="form-control"
                      placeholder="Degree, college name, graduation year..."
                      value={formData.education}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="profile-resume" className="form-label">
                    Default Resume (PDF, DOC, DOCX - max 5MB)
                  </label>
                  <input
                    id="profile-resume"
                    type="file"
                    accept=".pdf,.doc,.docx"
                    className="form-control"
                    onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
                  />
                  {user?.profile?.resumeUrl && (
                    <p className="form-hint">
                      Current saved resume:{' '}
                      <a
                        href={resolveAssetUrl(user.profile.resumeUrl)}
                        target="_blank"
                        rel="noreferrer"
                        style={{ color: 'var(--primary)', fontWeight: 600 }}
                      >
                        {user.profile.resumeName || 'View Resume'}
                      </a>
                    </p>
                  )}
                </div>
              </>
            ) : (
              <>
                <div className="grid-2">
                  <div className="form-group">
                    <label htmlFor="companyName" className="form-label">
                      Company Name
                    </label>
                    <input
                      id="companyName"
                      name="companyName"
                      type="text"
                      className="form-control"
                      value={formData.companyName}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="companyLocation" className="form-label">
                      Company Location
                    </label>
                    <input
                      id="companyLocation"
                      name="companyLocation"
                      type="text"
                      className="form-control"
                      placeholder="e.g. Bengaluru, India"
                      value={formData.companyLocation}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <div className="grid-2">
                  <div className="form-group">
                    <label htmlFor="industry" className="form-label">
                      Industry
                    </label>
                    <input
                      id="industry"
                      name="industry"
                      type="text"
                      className="form-control"
                      placeholder="e.g. Software & IT Services"
                      value={formData.industry}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="companySize" className="form-label">
                      Company Size
                    </label>
                    <input
                      id="companySize"
                      name="companySize"
                      type="text"
                      className="form-control"
                      placeholder="e.g. 50-200 employees"
                      value={formData.companySize}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="companyWebsite" className="form-label">
                    Company Website
                  </label>
                  <input
                    id="companyWebsite"
                    name="companyWebsite"
                    type="url"
                    className="form-control"
                    placeholder="https://yourcompany.com"
                    value={formData.companyWebsite}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="companyDescription" className="form-label">
                    Company Description
                  </label>
                  <textarea
                    id="companyDescription"
                    name="companyDescription"
                    className="form-control"
                    placeholder="Tell candidates about your company, mission, and work culture..."
                    value={formData.companyDescription}
                    onChange={handleChange}
                  />
                </div>
              </>
            )}

            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving Profile...' : 'Save Profile'}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
