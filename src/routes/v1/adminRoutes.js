const express = require('express');
const router = express.Router();
const adminController = require('../../controller/adminController');
const charityController = require('../../controller/charitiesController');
const { authenticate, authorize } = require('../../middleware');

// All routes below require an Admin token
router.use(authenticate, authorize('admin'));

router.get('/stats', adminController.getDashboardStats);
router.get('/users', adminController.getAllUsers);
router.delete('/users/:id', adminController.deleteUser);
router.get('/charities', adminController.getAllCharities);
router.patch('/charities/:id/verify', charityController.verifyCharity);

module.exports = router;