const Job = require('../models/Job');
const Application = require('../models/Application');

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * GET /api/jobs
 * Public listing with search (title, company, location) and filters (category, jobType, location)
 */
const getJobs = async (req, res, next) => {
  try {
    const {
      search = '',
      category = '',
      jobType = '',
      location = '',
      page = 1,
      limit = 12,
    } = req.query;

    const query = {};

    if (search && search.trim()) {
      const safeSearch = escapeRegex(search.trim());
      const searchRegex = new RegExp(safeSearch, 'i');
      query.$or = [
        { title: searchRegex },
        { company: searchRegex },
        { location: searchRegex },
      ];
    }

    if (category && category.trim() && category !== 'All') {
      query.category = category.trim();
    }

    if (jobType && jobType.trim() && jobType !== 'All') {
      query.jobType = jobType.trim();
    }

    if (location && location.trim()) {
      query.location = new RegExp(escapeRegex(location.trim()), 'i');
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 12));
    const skip = (pageNum - 1) * limitNum;

    const [jobs, total] = await Promise.all([
      Job.find(query)
        .populate('employer', 'name profile.companyName profile.companyLocation')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum),
      Job.countDocuments(query),
    ]);

    res.status(200).json({
      jobs,
      total,
      page: pageNum,
      totalPages: Math.max(1, Math.ceil(total / limitNum)),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/jobs/my-jobs
 * Employer: list all jobs created by the logged-in employer with applicant counts
 */
const getMyJobs = async (req, res, next) => {
  try {
    const jobs = await Job.find({ employer: req.user._id }).sort({ createdAt: -1 }).lean();

    const jobIds = jobs.map((j) => j._id);
    const counts = await Application.aggregate([
      { $match: { job: { $in: jobIds } } },
      { $group: { _id: '$job', count: { $sum: 1 } } },
    ]);

    const countMap = new Map(counts.map((item) => [String(item._id), item.count]));
    const jobsWithCounts = jobs.map((job) => ({
      ...job,
      applicationCount: countMap.get(String(job._id)) || 0,
    }));

    res.status(200).json({ jobs: jobsWithCounts });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/jobs/:id
 */
const getJobById = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id).populate(
      'employer',
      'name email phone profile.companyName profile.companyDescription profile.companyWebsite profile.companyLocation profile.industry profile.companySize'
    );

    if (!job) {
      return res.status(404).json({ message: 'Job not found.' });
    }

    res.status(200).json({ job });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/jobs
 * Employer only
 */
const createJob = async (req, res, next) => {
  try {
    const {
      title,
      company,
      description,
      requirements,
      location,
      salary,
      jobType,
      category,
    } = req.body;

    const resolvedCompany =
      (company && company.trim()) || req.user.profile?.companyName || '';

    if (!resolvedCompany) {
      return res.status(400).json({ message: 'Company name is required.' });
    }

    const job = await Job.create({
      title: title.trim(),
      company: resolvedCompany,
      description: description.trim(),
      requirements: requirements.trim(),
      location: location.trim(),
      salary: salary && salary.trim() ? salary.trim() : 'Competitive',
      jobType,
      category,
      employer: req.user._id,
    });

    res.status(201).json({
      message: 'Job posted successfully.',
      job,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/jobs/:id
 * Employer only (owner check enforced)
 */
const updateJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ message: 'Job not found.' });
    }

    if (job.employer.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: 'Access denied. You can only edit your own job postings.',
      });
    }

    const allowedFields = [
      'title',
      'company',
      'description',
      'requirements',
      'location',
      'salary',
      'jobType',
      'category',
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        job[field] =
          typeof req.body[field] === 'string' ? req.body[field].trim() : req.body[field];
      }
    });

    await job.save();

    res.status(200).json({
      message: 'Job updated successfully.',
      job,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/jobs/:id
 * Employer only (owner check enforced)
 */
const deleteJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ message: 'Job not found.' });
    }

    if (job.employer.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: 'Access denied. You can only delete your own job postings.',
      });
    }

    await Application.deleteMany({ job: job._id });
    await job.deleteOne();

    res.status(200).json({ message: 'Job posting deleted successfully.' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getJobs,
  getMyJobs,
  getJobById,
  createJob,
  updateJob,
  deleteJob,
};
