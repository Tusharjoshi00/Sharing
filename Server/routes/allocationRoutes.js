// routes/allocationRoutes.js
const express = require('express');
const router = express.Router();
const {
  getAllocations,
  getAllAllocations,
  createAllocations,
  updateAllocation,
  deleteAllocation,
  getTeachersForTimetable
} = require('../controllers/allocationController');

// Existing
router.get('/', getAllocations);
router.post('/', createAllocations);
router.get('/teachers', getTeachersForTimetable);

// NEW
router.get('/all', getAllAllocations);
router.put('/:id', updateAllocation);
router.delete('/:id', deleteAllocation);

module.exports = router;