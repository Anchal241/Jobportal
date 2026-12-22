const express = require('express');
const { getDashboard, deleteUser, deleteJob } = require('../controllers/adminController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect, authorizeRoles('admin'));
router.get('/dashboard', getDashboard);
router.delete('/users/:id', deleteUser);
router.delete('/jobs/:id', deleteJob);

module.exports = router;
