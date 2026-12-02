const express = require('express');
const router = express.Router();
const authRoutes = require('./authRoutes');
const charityRoutes = require('./charityRoutes');
const donationRoutes = require('./donationRoutes');

router.use('/auth', authRoutes);
router.use('/charities', charityRoutes);
router.use('/donations', donationRoutes);

module.exports = router;