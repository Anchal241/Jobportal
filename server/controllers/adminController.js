const User = require('../models/User');
const Job = require('../models/Job');
const Application = require('../models/Application');

const PAGE_SIZE = 10;
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const getDashboard = async (req, res, next) => {
  try {
    const userSearch = String(req.query.userSearch || '').trim();
    const userRole = ['jobseeker', 'employer'].includes(req.query.userRole)
      ? req.query.userRole
      : '';
    const jobSearch = String(req.query.jobSearch || '').trim();
    const userPage = Math.max(1, parseInt(req.query.userPage, 10) || 1);
    const jobPage = Math.max(1, parseInt(req.query.jobPage, 10) || 1);

    const userFilter = { role: userRole || { $ne: 'admin' } };
    if (userSearch) {
      const searchRegex = new RegExp(escapeRegex(userSearch), 'i');
      userFilter.$or = [{ name: searchRegex }, { email: searchRegex }];
    }

    const jobFilter = {};
    if (jobSearch) {
      const searchRegex = new RegExp(escapeRegex(jobSearch), 'i');
      const matchingEmployers = await User.find({
        role: 'employer',
        $or: [{ name: searchRegex }, { email: searchRegex }],
      }).distinct('_id');
      jobFilter.$or = [
        { title: searchRegex },
        { company: searchRegex },
        { location: searchRegex },
        { employer: { $in: matchingEmployers } },
      ];
    }

    const [totalUsers, jobSeekers, employers, totalJobs, totalApplications, matchedUsers, matchedJobs, users, jobs] =
      await Promise.all([
        User.countDocuments({ role: { $ne: 'admin' } }),
        User.countDocuments({ role: 'jobseeker' }),
        User.countDocuments({ role: 'employer' }),
        Job.countDocuments(),
        Application.countDocuments(),
        User.countDocuments(userFilter),
        Job.countDocuments(jobFilter),
        User.find(userFilter)
          .select('name email role createdAt')
          .sort({ createdAt: -1 })
          .skip((userPage - 1) * PAGE_SIZE)
          .limit(PAGE_SIZE)
          .lean(),
        Job.find(jobFilter)
          .populate('employer', 'name email')
          .sort({ createdAt: -1 })
          .skip((jobPage - 1) * PAGE_SIZE)
          .limit(PAGE_SIZE)
          .lean(),
      ]);

    res.status(200).json({
      stats: { totalUsers, jobSeekers, employers, totalJobs, totalApplications },
      users: {
        items: users,
        total: matchedUsers,
        page: userPage,
        totalPages: Math.max(1, Math.ceil(matchedUsers / PAGE_SIZE)),
      },
      jobs: {
        items: jobs,
        total: matchedJobs,
        page: jobPage,
        totalPages: Math.max(1, Math.ceil(matchedJobs / PAGE_SIZE)),
      },
    });
  } catch (error) {
    next(error);
  }
};

const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found.' });
    if (user.role === 'admin') {
      return res.status(403).json({ message: 'Admin accounts cannot be deleted here.' });
    }

    if (user.role === 'employer') {
      const jobs = await Job.find({ employer: user._id }).select('_id');
      const jobIds = jobs.map((job) => job._id);
      await Application.deleteMany({ job: { $in: jobIds } });
      await Job.deleteMany({ employer: user._id });
    }
    await Application.deleteMany({ applicant: user._id });
    await user.deleteOne();

    res.status(200).json({ message: 'User and related records deleted successfully.' });
  } catch (error) {
    next(error);
  }
};

const deleteJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found.' });

    await Application.deleteMany({ job: job._id });
    await job.deleteOne();
    res.status(200).json({ message: 'Job and its applications deleted successfully.' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getDashboard, deleteUser, deleteJob };
