const express = require('express');
const router = express.Router();
const authRoutes = require('./authRoutes');
const charityRoutes = require('./charityRoutes');
const donationRoutes = require('./donationRoutes');
const projectRoutes = require('./projectRoutes');
const impactUpdateRoutes = require('./impactUpdateRoutes');
const adminRoutes = require('./adminRoutes');

router.use('/admin', adminRoutes);
router.use('/auth', authRoutes);
router.use('/charities', charityRoutes);
router.use('/donations', donationRoutes);
router.use('/projects', projectRoutes);
router.use('/impact-updates', impactUpdateRoutes);

module.exports = router;