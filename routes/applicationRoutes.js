const express = require('express');
const { body } = require('express-validator');
const {
  applyToJob,
  getMyApplications,
  getApplicationsForJob,
  getEmployerApplications,
  updateApplicationStatus,
} = require('../controllers/applicationController');
const { APPLICATION_STATUSES } = require('../models/Application');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');
const { uploadResume } = require('../middleware/uploadMiddleware');
const { validateRequest } = require('../middleware/validationMiddleware');

const router = express.Router();

router.post(
  '/',
  protect,
  authorizeRoles('jobseeker'),
  uploadResume.single('resume'),
  [
    body('jobId').isMongoId().withMessage('A valid job ID is required.'),
    body('coverLetter')
      .trim()
      .isLength({ min: 10 })
      .withMessage('Cover letter must be at least 10 characters.'),
    validateRequest,
  ],
  applyToJob
);

router.get('/my-applications', protect, authorizeRoles('jobseeker'), getMyApplications);
router.get('/employer/all', protect, authorizeRoles('employer'), getEmployerApplications);
router.get('/job/:jobId', protect, authorizeRoles('employer'), getApplicationsForJob);

router.patch(
  '/:id/status',
  protect,
  authorizeRoles('employer'),
  [
    body('status')
      .isIn(APPLICATION_STATUSES)
      .withMessage(`Status must be one of: ${APPLICATION_STATUSES.join(', ')}`),
    validateRequest,
  ],
  updateApplicationStatus
);

module.exports = router;
