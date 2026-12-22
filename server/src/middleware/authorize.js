
import { hasPermission } from '../constants/roles.js';

const authorize = (...requiredPermissions) => {
  return (req, res, next) => {
    if (!req.admin) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required.',
      });
    }

    const allowed = requiredPermissions.every((permission) =>
      hasPermission(req.admin.role, permission)
    );

    if (!allowed) {
      return res.status(403).json({
        success: false,
        message: 'You do not have permission to perform this action.',
      });
    }

    next();
  };
};

export default authorize;
