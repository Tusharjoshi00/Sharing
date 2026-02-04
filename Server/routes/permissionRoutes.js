const express = require('express');
const router = express.Router();
const permissionController = require('../controllers/permissionController');

// GET permissions for a specific role in a school
router.get('/:schoolId/:role', permissionController.getRolePermissions);

// POST/UPDATE permissions
router.post('/update', permissionController.updateRolePermissions);

module.exports = router;
