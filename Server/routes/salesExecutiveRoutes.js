// routes/salesExecutiveRoutes.js
const express = require('express');
const router = express.Router();
const {
  addSalesExecutive,
  loginSalesExecutive,
  getSalesExecutives,
  blockExecutive,
  activateExecutive,
  getSalesExecutiveStats
} = require('../controllers/salesExecutiveController');

router.post('/', addSalesExecutive);
router.post('/login', loginSalesExecutive);
router.get('/', getSalesExecutives);
router.get('/:id/stats', getSalesExecutiveStats);
router.put('/:id/block', blockExecutive);
router.put('/:id/activate', activateExecutive);

module.exports = router;