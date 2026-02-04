// middleware/rbac.js
// Role-Based Access Control Middleware for ERP

/**
 * Middleware to verify user has required role(s)
 * @param {Array|String} allowedRoles - Array of allowed roles or single role string
 */
const verifyRole = (allowedRoles) => {
    return (req, res, next) => {
        try {
            // Check if user object exists (should be set by auth middleware)
            if (!req.user) {
                return res.status(401).json({
                    success: false,
                    message: 'Authentication required'
                });
            }

            // Convert single role to array for consistency
            const roles = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];

            // Check if user's role is in allowed roles
            if (!roles.includes(req.user.role)) {
                return res.status(403).json({
                    success: false,
                    message: `Access denied. Required role: ${roles.join(' or ')}`
                });
            }

            next();
        } catch (error) {
            console.error('RBAC Error:', error);
            res.status(500).json({
                success: false,
                message: 'Authorization error'
            });
        }
    };
};

/**
 * Middleware specifically for School Admin or Master users
 */
const verifySchoolAdmin = (req, res, next) => {
    try {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: 'Authentication required'
            });
        }

        // Allow SCHOOL (school admin) and MASTER users
        if (!['SCHOOL', 'MASTER'].includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: 'Access denied. Only school administrators can perform this action.'
            });
        }

        // For MASTER users, ensure they have selected a school
        if (req.user.role === 'MASTER' && !req.user.schoolId) {
            return res.status(400).json({
                success: false,
                message: 'School ID required for MASTER user. Please select a school.'
            });
        }

        next();
    } catch (error) {
        console.error('School Admin Verification Error:', error);
        res.status(500).json({
            success: false,
            message: 'Authorization error'
        });
    }
};

/**
 * Middleware to ensure schoolId in request matches user's schoolId
 * Prevents data leakage across schools
 */
const verifySchoolAccess = (req, res, next) => {
    try {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: 'Authentication required'
            });
        }

        // Get schoolId from request (body, query, or params)
        const requestSchoolId = req.body.schoolId || req.query.schoolId || req.params.schoolId;

        if (!requestSchoolId) {
            return res.status(400).json({
                success: false,
                message: 'School ID is required'
            });
        }

        // SUPERADMIN and MASTER can access any school
        if (['SUPERADMIN', 'MASTER'].includes(req.user.role)) {
            return next();
        }

        // For SCHOOL, Class Teacher, and Subject Teacher roles, verify they can only access their own school
        if (['SCHOOL', 'Class Teacher', 'Subject Teacher'].includes(req.user.role)) {
            const userSchoolId = req.user.schoolId || req.user.id; // For SCHOOL role, id is schoolId
            if (userSchoolId.toString() !== requestSchoolId.toString()) {
                return res.status(403).json({
                    success: false,
                    message: 'Access denied. You can only access your own school data.'
                });
            }
        }

        next();
    } catch (error) {
        console.error('School Access Verification Error:', error);
        res.status(500).json({
            success: false,
            message: 'Authorization error'
        });
    }
};

module.exports = {
    verifyRole,
    verifySchoolAdmin,
    verifySchoolAccess
};
