const mongoose = require('mongoose');

const JOB_TYPES = ['Full-Time', 'Part-Time', 'Internship', 'Contract', 'Remote'];
const JOB_CATEGORIES = [
  'Software Development',
  'Data & AI',
  'Design & Creative',
  'Marketing & Sales',
  'Finance & Accounting',
  'Human Resources',
  'Operations & Management',
  'Customer Support',
  'Other',
];

const jobSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Job title is required'],
      trim: true,
      maxlength: [120, 'Job title cannot exceed 120 characters'],
    },
    company: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
      maxlength: [120, 'Company name cannot exceed 120 characters'],
    },
    description: {
      type: String,
      required: [true, 'Job description is required'],
      trim: true,
      minlength: [20, 'Job description must be at least 20 characters'],
    },
    requirements: {
      type: String,
      required: [true, 'Job requirements are required'],
      trim: true,
    },
    location: {
      type: String,
      required: [true, 'Job location is required'],
      trim: true,
    },
    salary: {
      type: String,
      trim: true,
      default: 'Competitive',
    },
    jobType: {
      type: String,
      enum: {
        values: JOB_TYPES,
        message: 'Invalid job type',
      },
      required: [true, 'Job type is required'],
    },
    category: {
      type: String,
      enum: {
        values: JOB_CATEGORIES,
        message: 'Invalid job category',
      },
      required: [true, 'Job category is required'],
    },
    employer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Employer reference is required'],
    },
  },
  {
    timestamps: { createdAt: 'createdAt', updatedAt: 'updatedAt' },
  }
);

jobSchema.index({ title: 'text', company: 'text', location: 'text' });

module.exports = mongoose.model('Job', jobSchema);
module.exports.JOB_TYPES = JOB_TYPES;
module.exports.JOB_CATEGORIES = JOB_CATEGORIES;
