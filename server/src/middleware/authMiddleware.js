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

  // Verify the JWT before accessing the database.
  try {
    decoded = jwt.verify(token, env.jwtSecret);
  } catch {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired authentication session.',
    });
  }

  if (!decoded.sub || decoded.role !== 'admin') {
    return res.status(401).json({
      success: false,
      message: 'Invalid authentication token.',
    });
  }

  try {
    const admin = await Admin.findById(decoded.sub);

    if (!admin || !admin.isActive || admin.role !== 'admin') {
      return res.status(401).json({
        success: false,
        message: 'Admin account is unavailable. Please log in again.',
      });
    }

    // Make the authenticated admin available to protected controllers.
    req.admin = admin;

    next();
  } catch (error) {
    next(error);
  }
};

export default authenticateAdmin;
