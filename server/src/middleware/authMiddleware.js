
import jwt from 'jsonwebtoken';

import Admin from '../models/Admin.js';
import { env } from '../config/env.js';

const authenticateAdmin = async (req, res, next) => {
  const token = req.cookies?.token;

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required. Please log in.',
    });
  }

  let decoded;

  try {
    decoded = jwt.verify(token, env.jwtSecret);
  } catch {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired authentication session.',
    });
  }

  if (!decoded.sub) {
    return res.status(401).json({
      success: false,
      message: 'Invalid authentication token.',
    });
  }

  try {
    const admin = await Admin.findById(decoded.sub);

    if (!admin || !admin.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Account is unavailable. Please log in again.',
      });
    }

    // The database is the source of truth for the user's current role.
    req.admin = admin;

    next();
  } catch (error) {
    next(error);
  }
};

export default authenticateAdmin;
