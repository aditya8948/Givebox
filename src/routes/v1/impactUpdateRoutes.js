const express = require('express');
const router = express.Router();
const impactUpdateController = require('../../controller/impactUpdateController');
const { authenticate, authorize } = require('../../middleware');

// Public route: Anyone can read impact updates for a charity
router.get('/charity/:charityId', impactUpdateController.getUpdatesByCharity);

// Charity-only routes
router.post('/', authenticate, authorize('charity'), impactUpdateController.createUpdate);
router.delete('/:id', authenticate, authorize('charity'), impactUpdateController.deleteUpdate);

module.exports = router;