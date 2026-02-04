const express = require("express");
const router = express.Router();
const dashboardController = require("../controllers/dashboardController");
const auth = require("../middleware/auth");
const { verifySchoolAdmin } = require("../middleware/rbac");

// Route to get dashboard stats
// Protected to ensure only school admins or authorized users can view
router.get("/stats", auth, verifySchoolAdmin, dashboardController.getSchoolStats);

module.exports = router;
