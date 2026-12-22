const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [80, 'Name cannot exceed 80 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false,
    },
    role: {
      type: String,
      enum: {
        values: ['jobseeker', 'employer', 'admin'],
        message: 'Role must be jobseeker, employer, or admin',
      },
      required: [true, 'User role is required'],
    },
    phone: {
      type: String,
      trim: true,
      default: '',
    },
    profile: {
      // Job Seeker fields
      headline: { type: String, trim: true, default: '' },
      bio: { type: String, trim: true, default: '' },
      skills: [{ type: String, trim: true }],
      experience: { type: String, trim: true, default: '' },
      education: { type: String, trim: true, default: '' },
      location: { type: String, trim: true, default: '' },
      resumeUrl: { type: String, default: '' },
      resumeName: { type: String, default: '' },

      // Employer fields
      companyName: { type: String, trim: true, default: '' },
      companyDescription: { type: String, trim: true, default: '' },
      companyWebsite: { type: String, trim: true, default: '' },
      companyLocation: { type: String, trim: true, default: '' },
      industry: { type: String, trim: true, default: '' },
      companySize: { type: String, trim: true, default: '' },
    },
  },
  {
    timestamps: { createdAt: 'createdAt', updatedAt: 'updatedAt' },
  }
);

// Hash password before saving when modified
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    return next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare candidate password with stored bcrypt hash
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Strip password when serializing user objects
userSchema.methods.toJSON = function () {
  const userObj = this.toObject();
  delete userObj.password;
  return userObj;
};

module.exports = mongoose.model('User', userSchema);
