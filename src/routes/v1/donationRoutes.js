const express = require('express');
const router = express.Router();
const donationController = require('../../controller/donationController');
const { authenticate, authorize } = require('../../middleware');

router.post('/initiate', authenticate, donationController.initiateDonation);
router.post('/verify', authenticate, donationController.verifyDonation);
router.get('/my-donations', authenticate, donationController.getMyDonations);
router.get('/charity', authenticate, authorize('charity'), donationController.getCharityDonations);
router.get('/:id/receipt', authenticate, donationController.downloadReceipt);

module.exports = router;