// routes/superAdminRoutes.js
const express = require('express');
const router = express.Router();
const {
    getGlobalStats,
    getMasterUsers,
    createMasterUser,
    toggleUserBlock
} = require('../controllers/superAdminController');

router.get('/stats', getGlobalStats);
router.get('/master-users', getMasterUsers);
router.post('/master-users', createMasterUser);
router.patch('/master-users/:id/toggle-block', toggleUserBlock);

module.exports = router;
