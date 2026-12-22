const User = require('../models/User');

const parseSkills = (rawSkills) => {
  if (!rawSkills) return [];
  if (Array.isArray(rawSkills)) {
    return rawSkills.map((s) => String(s).trim()).filter(Boolean);
  }
  if (typeof rawSkills === 'string') {
    const trimmed = rawSkills.trim();
    if (!trimmed) return [];
    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) {
          return parsed.map((s) => String(s).trim()).filter(Boolean);
        }
      } catch (_e) {
        // Fallback to comma-separated parsing
      }
    }
    return trimmed
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return [];
};

/**
 * GET /api/users/profile
 */
const getProfile = async (req, res) => {
  res.status(200).json({ user: req.user });
};

/**
 * PUT /api/users/profile
 */
const updateProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    const { name, phone } = req.body;
    if (name !== undefined && name.trim()) {
      user.name = name.trim();
    }
    if (phone !== undefined) {
      user.phone = String(phone).trim();
    }

    // Accept profile fields either nested under req.body.profile or flat in req.body
    let incomingProfile = req.body.profile || req.body;
    if (typeof incomingProfile === 'string') {
      try {
        incomingProfile = JSON.parse(incomingProfile);
      } catch (_e) {
        incomingProfile = req.body;
      }
    }

    if (!user.profile) {
      user.profile = {};
    }

    if (user.role === 'jobseeker') {
      const seekerFields = ['headline', 'bio', 'experience', 'education', 'location'];
      seekerFields.forEach((field) => {
        if (incomingProfile[field] !== undefined) {
          user.profile[field] = String(incomingProfile[field]).trim();
        }
      });

      if (incomingProfile.skills !== undefined) {
        user.profile.skills = parseSkills(incomingProfile.skills);
      }

      if (req.file) {
        user.profile.resumeUrl = `/uploads/resumes/${req.file.filename}`;
        user.profile.resumeName = req.file.originalname;
      }
    } else if (user.role === 'employer') {
      const employerFields = [
        'companyName',
        'companyDescription',
        'companyWebsite',
        'companyLocation',
        'industry',
        'companySize',
      ];
      employerFields.forEach((field) => {
        if (incomingProfile[field] !== undefined) {
          user.profile[field] = String(incomingProfile[field]).trim();
        }
      });
    }

    user.markModified('profile');
    await user.save();

    res.status(200).json({
      message: 'Profile updated successfully.',
      user: user.toJSON(),
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProfile,
  updateProfile,
};
