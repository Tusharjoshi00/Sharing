const express = require('express');
const router = express.Router();
const smsController = require('../controllers/smsController');

/**
 * @route   POST /api/sms/send
 * @desc    Send SMS to recipients (Individual, Class, or Group)
 */
router.post('/send', smsController.sendSms);

/**
 * @route   GET /api/sms/history/:schoolId
 * @desc    Get SMS history for a school
 */
router.get('/history/:schoolId', smsController.getSmsHistory);

/**
 * @route   GET /api/sms/ledger/:schoolId
 * @desc    Get SMS ledger and current balance
 */
router.get('/ledger/:schoolId', smsController.getSmsLedger);

/**
 * @route   POST /api/sms/credits/add
 * @desc    Add SMS credits to a school (Admin restricted ideally)
 */
router.post('/credits/add', smsController.addSmsCredits);

/**
 * @route   GET /api/sms/search
 * @desc    Search recipients across Staff and Students
 */
router.get('/search', smsController.searchRecipients);

/**
 * @route   GET /api/sms/counts/:schoolId
 * @desc    Get live counts for broadcast groups
 */
router.get('/counts/:schoolId', smsController.getBroadcastCounts);

/**
 * @route   GET /api/sms/lookup
 * @desc    Find recipient info by mobile number
 */
router.get('/lookup', smsController.findByMobile);
router.get('/students', smsController.getStudentsForSms);

module.exports = router;
