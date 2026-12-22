const path = require('path');
const dotenv = require('dotenv');
const mongoose = require('mongoose');

dotenv.config({ path: path.join(__dirname, '.env') });

const connectDB = require('./config/db');
const User = require('./models/User');
const Job = require('./models/Job');

const seedData = async () => {
  try {
    await connectDB();

    const adminEmail = (process.env.ADMIN_EMAIL || 'admin@careerbridge.local').trim().toLowerCase();
    const adminPassword = process.env.ADMIN_PASSWORD || 'Admin123!';
    let admin = await User.findOne({ email: adminEmail });
    if (!admin) {
      admin = await User.create({
        name: 'CareerBridge Admin',
        email: adminEmail,
        password: adminPassword,
        role: 'admin',
      });
      console.log(`Admin account created: ${adminEmail}`);
    } else if (admin.role !== 'admin') {
      throw new Error(`ADMIN_EMAIL is already used by a ${admin.role} account.`);
    } else {
      console.log(`Admin account already exists: ${adminEmail}`);
    }

    const existingJobs = await Job.countDocuments();
    if (existingJobs > 0) {
      console.log(`Database already has ${existingJobs} job(s). Skipping seed.`);
      await mongoose.connection.close();
      return;
    }

    let employer = await User.findOne({ email: 'hr@techspark.example.com' });
    if (!employer) {
      employer = await User.create({
        name: 'Aarav Mehta',
        email: 'hr@techspark.example.com',
        password: 'Password123!',
        role: 'employer',
        phone: '+91 9876543210',
        profile: {
          companyName: 'TechSpark Solutions',
          companyDescription:
            'TechSpark Solutions builds modern cloud and web software for growing businesses.',
          companyWebsite: 'https://techspark.example.com',
          companyLocation: 'Bengaluru, India',
          industry: 'Information Technology',
          companySize: '50-200 employees',
        },
      });
    }

    let seeker = await User.findOne({ email: 'priya.sharma@example.com' });
    if (!seeker) {
      seeker = await User.create({
        name: 'Priya Sharma',
        email: 'priya.sharma@example.com',
        password: 'Password123!',
        role: 'jobseeker',
        phone: '+91 9123456780',
        profile: {
          headline: 'Full Stack MERN Developer',
          bio: 'Computer Science graduate passionate about building responsive React and Node.js applications.',
          skills: ['MongoDB', 'Express.js', 'React.js', 'Node.js', 'JavaScript', 'CSS'],
          experience: '1 year internship experience building REST APIs and React dashboards.',
          education: 'B.Tech in Computer Science & Engineering',
          location: 'Pune, India',
        },
      });
    }

    const sampleJobs = [
      {
        title: 'Junior MERN Stack Developer',
        company: 'TechSpark Solutions',
        description:
          'We are looking for a motivated Junior MERN Stack Developer to build scalable web applications, design REST APIs with Express and MongoDB, and craft responsive user interfaces in React.',
        requirements:
          '• Strong understanding of JavaScript (ES6+), React.js, Node.js, and Express.js\n• Familiarity with MongoDB and Mongoose schemas\n• Knowledge of Git, RESTful APIs, and responsive CSS',
        location: 'Bengaluru, India',
        salary: '₹5,00,000 - ₹7,50,000 / year',
        jobType: 'Full-Time',
        category: 'Software Development',
        employer: employer._id,
      },
      {
        title: 'Frontend React Intern',
        company: 'TechSpark Solutions',
        description:
          'Join our product engineering team for a 6-month internship focused on reusable React components, clean CSS architecture, and API integration.',
        requirements:
          '• Pursuing or completed degree in CS/IT\n• Hands-on projects with React.js, HTML5, and CSS3\n• Good problem-solving and communication skills',
        location: 'Remote',
        salary: '₹18,000 - ₹25,000 / month',
        jobType: 'Internship',
        category: 'Software Development',
        employer: employer._id,
      },
      {
        title: 'UI/UX Product Designer',
        company: 'PixelCraft Studio',
        description:
          'Design intuitive user flows, wireframes, and high-craft web interfaces for SaaS products and enterprise dashboards.',
        requirements:
          '• Portfolio showcasing web and mobile UI/UX case studies\n• Proficiency in Figma and design systems\n• Understanding of responsive CSS layout principles',
        location: 'Mumbai, India',
        salary: '₹6,00,000 - ₹9,00,000 / year',
        jobType: 'Full-Time',
        category: 'Design & Creative',
        employer: employer._id,
      },
      {
        title: 'Data Analyst',
        company: 'InsightGrid Analytics',
        description:
          'Analyze business datasets, build interactive reports, and partner with engineering teams to turn raw metrics into actionable insights.',
        requirements:
          '• Proficiency in SQL, Python/Pandas, and Excel\n• Experience building BI dashboards\n• Strong analytical thinking',
        location: 'Hyderabad, India',
        salary: '₹6,50,000 - ₹8,50,000 / year',
        jobType: 'Remote',
        category: 'Data & AI',
        employer: employer._id,
      },
    ];

    await Job.insertMany(sampleJobs);
    console.log('Sample employer, job seeker, and 4 jobs seeded successfully.');
    await mongoose.connection.close();
  } catch (error) {
    console.error('Seed error:', error.message);
    process.exit(1);
  }
};

seedData();
