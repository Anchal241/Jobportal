const express = require('express');
const { body } = require('express-validator');
const {
  getJobs,
  getMyJobs,
  getJobById,
  createJob,
  updateJob,
  deleteJob,
} = require('../controllers/jobController');
const { JOB_TYPES, JOB_CATEGORIES } = require('../models/Job');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/validationMiddleware');

const router = express.Router();

const jobValidation = [
  body('title').trim().isLength({ min: 3, max: 120 }).withMessage('Job title must be 3 to 120 characters.'),
  body('company').trim().notEmpty().withMessage('Company name is required.'),
  body('description')
    .trim()
    .isLength({ min: 20 })
    .withMessage('Job description must be at least 20 characters.'),
  body('requirements').trim().notEmpty().withMessage('Job requirements are required.'),
  body('location').trim().notEmpty().withMessage('Job location is required.'),
  body('jobType').isIn(JOB_TYPES).withMessage('Please select a valid job type.'),
  body('category').isIn(JOB_CATEGORIES).withMessage('Please select a valid job category.'),
  validateRequest,
];

router.get('/', getJobs);
router.get('/my-jobs', protect, authorizeRoles('employer'), getMyJobs);
router.get('/:id', getJobById);
router.post('/', protect, authorizeRoles('employer'), jobValidation, createJob);
router.put('/:id', protect, authorizeRoles('employer'), jobValidation, updateJob);
router.delete('/:id', protect, authorizeRoles('employer'), deleteJob);

module.exports = router;
