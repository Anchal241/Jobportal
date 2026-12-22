const Application = require('../models/Application');
const Job = require('../models/Job');

/**
 * POST /api/applications
 * Job Seeker only
 */
const applyToJob = async (req, res, next) => {
  try {
    const { jobId, coverLetter } = req.body;

    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ message: 'Job not found.' });
    }

    const existing = await Application.findOne({
      job: job._id,
      applicant: req.user._id,
    });
    if (existing) {
      return res.status(409).json({ message: 'You have already applied for this job.' });
    }

    let resumeUrl = req.user.profile?.resumeUrl || '';
    let resumeName = req.user.profile?.resumeName || '';

    if (req.file) {
      resumeUrl = `/uploads/resumes/${req.file.filename}`;
      resumeName = req.file.originalname;
    }

    const application = await Application.create({
      job: job._id,
      applicant: req.user._id,
      resumeUrl,
      resumeName,
      coverLetter: coverLetter.trim(),
      status: 'Pending',
    });

    const populated = await Application.findById(application._id).populate(
      'job',
      'title company location salary jobType category'
    );

    res.status(201).json({
      message: 'Application submitted successfully.',
      application: populated,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/applications/my-applications
 * Job Seeker only
 */
const getMyApplications = async (req, res, next) => {
  try {
    const applications = await Application.find({ applicant: req.user._id })
      .populate('job', 'title company location salary jobType category createdAt')
      .sort({ appliedAt: -1 });

    res.status(200).json({ applications });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/applications/job/:jobId
 * Employer only (must own the job)
 */
const getApplicationsForJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.jobId);
    if (!job) {
      return res.status(404).json({ message: 'Job not found.' });
    }

    if (job.employer.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: 'Access denied. You can only view applications for your own job postings.',
      });
    }

    const applications = await Application.find({ job: job._id })
      .populate('applicant', 'name email phone profile')
      .populate('job', 'title company location jobType')
      .sort({ appliedAt: -1 });

    res.status(200).json({ applications, job });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/applications/employer/all
 * Employer only: view applications across all jobs owned by the logged-in employer
 */
const getEmployerApplications = async (req, res, next) => {
  try {
    const { jobId, status } = req.query;

    const employerJobs = await Job.find({ employer: req.user._id }).select('_id title');
    const employerJobIds = employerJobs.map((j) => j._id);

    const filter = { job: { $in: employerJobIds } };

    if (jobId && jobId !== 'All') {
      const ownsJob = employerJobIds.some((id) => id.toString() === jobId);
      if (!ownsJob) {
        return res.status(403).json({
          message: 'Access denied. You do not own this job posting.',
        });
      }
      filter.job = jobId;
    }

    if (status && status !== 'All') {
      filter.status = status;
    }

    const applications = await Application.find(filter)
      .populate('applicant', 'name email phone profile')
      .populate('job', 'title company location jobType category')
      .sort({ appliedAt: -1 });

    res.status(200).json({ applications, jobs: employerJobs });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/applications/:id/status
 * Employer only (must own the related job)
 */
const updateApplicationStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    const application = await Application.findById(req.params.id).populate('job');
    if (!application) {
      return res.status(404).json({ message: 'Application not found.' });
    }

    if (!application.job || application.job.employer.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: 'Access denied. You can only update applications for your own job postings.',
      });
    }

    application.status = status;
    await application.save();

    const updated = await Application.findById(application._id)
      .populate('applicant', 'name email phone profile')
      .populate('job', 'title company location jobType category');

    res.status(200).json({
      message: `Application status updated to ${status}.`,
      application: updated,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  applyToJob,
  getMyApplications,
  getApplicationsForJob,
  getEmployerApplications,
  updateApplicationStatus,
};
