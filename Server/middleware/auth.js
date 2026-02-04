const jwt = require('jsonwebtoken');

module.exports = (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');

    if (!token) {
      return res.status(401).json({ message: 'No token, authorization denied' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret_key_change_me');
    req.user = decoded;

    // Set req.schoolId based on user role
    if (req.user.role === 'MASTER') {
      const schoolIdHeader = req.header('x-school-id');
      if (schoolIdHeader) {
        req.schoolId = schoolIdHeader;
        req.user.schoolId = schoolIdHeader; // Also set on user for consistency
      } else {
        return res.status(400).json({ message: 'School ID required for MASTER user' });
      }
    } else if (req.user.role === 'SCHOOL') {
      // For SCHOOL role, the user ID is the school ID
      req.schoolId = req.user.id;
    } else {
      // For other roles, schoolId should be in user object
      req.schoolId = req.user.schoolId;
    }

    next();
  } catch (err) {
    res.status(401).json({ message: 'Token is not valid' });
  }
};
