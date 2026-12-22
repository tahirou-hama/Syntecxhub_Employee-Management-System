import mongoose from "mongoose";

import Admin from "../models/Admin.js";
import { ROLES } from "../constants/roles.js";

const VALID_ROLES = Object.values(ROLES);

const handleUserError = (error, next, res) => {
  if (error.code === 11000) {
    return res.status(409).json({
      success: false,
      message: "A user with this email address already exists.",
    });
  }

  if (error.name === "ValidationError" || error.name === "CastError") {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }

  return next(error);
};

// Never expose password hashes in API responses.
const toSafeUser = (user) => {
  const safeUser = user.toObject();
  delete safeUser.password;
  return safeUser;
};

const isValidEmail = (email) => {
  return (
    typeof email === "string" &&
    email.length <= 254 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  );
};

const isValidPassword = (password) => {
  return (
    typeof password === "string" &&
    password.length >= 8 &&
    password.length <= 72 &&
    Buffer.byteLength(password, "utf8") <= 72
  );
};

const isValidName = (name) => {
  return (
    typeof name === "string" &&
    name.trim().length >= 2 &&
    name.trim().length <= 80
  );
};

const isValidRole = (role) => VALID_ROLES.includes(role);

const isValidRequestBody = (body) => {
  return body !== null && typeof body === "object" && !Array.isArray(body);
};

// GET /api/users
export const getUsers = async (req, res, next) => {
  try {
    const { search = "", role, isActive, page = "1", limit = "10" } = req.query;

    const pageNumber = Number(page);
    const limitNumber = Number(limit);

    if (
      !Number.isInteger(pageNumber) ||
      pageNumber < 1 ||
      !Number.isInteger(limitNumber) ||
      limitNumber < 1 ||
      limitNumber > 100
    ) {
      return res.status(400).json({
        success: false,
        message: "Page must be positive and limit must be between 1 and 100.",
      });
    }

    if (typeof search !== "string") {
      return res.status(400).json({
        success: false,
        message: "Search must be a string.",
      });
    }

    if (role && !isValidRole(role)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user role.",
      });
    }

    if (isActive !== undefined && !["true", "false"].includes(isActive)) {
      return res.status(400).json({
        success: false,
        message: "isActive must be true or false.",
      });
    }

    const filter = {};

    if (search.trim()) {
      const escapedSearch = search
        .trim()
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      const searchRegex = new RegExp(escapedSearch, "i");

      filter.$or = [{ name: searchRegex }, { email: searchRegex }];
    }

    if (role) filter.role = role;

    if (isActive !== undefined) {
      filter.isActive = isActive === "true";
    }

    const skip = (pageNumber - 1) * limitNumber;

    const [users, totalUsers] = await Promise.all([
      Admin.find(filter)
        .select("-password")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNumber),
      Admin.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      count: users.length,
      totalUsers,
      totalPages: Math.ceil(totalUsers / limitNumber),
      currentPage: pageNumber,
      data: users.map(toSafeUser),
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/users/:id
export const getUserById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID.",
      });
    }

    const user = await Admin.findById(id).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    res.status(200).json({
      success: true,
      data: toSafeUser(user),
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/users
export const createUser = async (req, res, next) => {
  try {
    if (!isValidRequestBody(req.body)) {
      return res.status(400).json({
        success: false,
        message: "A valid request body is required.",
      });
    }

    const allowedFields = ["name", "email", "password", "role"];
    const unknownFields = Object.keys(req.body).filter(
      (field) => !allowedFields.includes(field),
    );

    if (unknownFields.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Unsupported fields: ${unknownFields.join(", ")}.`,
      });
    }

    const { name, email, password, role } = req.body;

    if (!isValidName(name)) {
      return res.status(400).json({
        success: false,
        message: "Name must contain between 2 and 80 characters.",
      });
    }

    if (!isValidEmail(email)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email address.",
      });
    }

    if (!isValidPassword(password)) {
      return res.status(400).json({
        success: false,
        message:
          "Password must contain at least 8 characters and cannot exceed 72 UTF-8 bytes.",
      });
    }

    if (role !== undefined && !isValidRole(role)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user role.",
      });
    }

    const user = new Admin({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password,
      ...(role !== undefined && { role }),
    });

    await user.save();

    res.status(201).json({
      success: true,
      message: "User account created successfully.",
      data: toSafeUser(user),
    });
  } catch (error) {
    handleUserError(error, next, res);
  }
};

// PUT /api/users/:id
export const updateUser = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID.",
      });
    }

    if (!isValidRequestBody(req.body)) {
      return res.status(400).json({
        success: false,
        message: "A valid request body is required.",
      });
    }

    const allowedFields = ["name", "email", "password", "role"];
    const fields = Object.keys(req.body);

    const unknownFields = fields.filter(
      (field) => !allowedFields.includes(field),
    );

    if (unknownFields.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Unsupported fields: ${unknownFields.join(", ")}.`,
      });
    }

    if (fields.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Provide at least one field to update.",
      });
    }

    const user = await Admin.findById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    const isSelf = user._id.toString() === req.admin._id.toString();

    if (req.body.name !== undefined) {
      if (!isValidName(req.body.name)) {
        return res.status(400).json({
          success: false,
          message: "Name must contain between 2 and 80 characters.",
        });
      }

      user.name = req.body.name.trim();
    }

    if (req.body.email !== undefined) {
      if (!isValidEmail(req.body.email)) {
        return res.status(400).json({
          success: false,
          message: "Please provide a valid email address.",
        });
      }

      user.email = req.body.email.trim().toLowerCase();
    }

    if (req.body.password !== undefined) {
      if (!isValidPassword(req.body.password)) {
        return res.status(400).json({
          success: false,
          message:
            "Password must contain at least 8 characters and cannot exceed 72 UTF-8 bytes.",
        });
      }

      user.password = req.body.password;
    }

    if (req.body.role !== undefined) {
      const newRole = req.body.role;

      if (!isValidRole(newRole)) {
        return res.status(400).json({
          success: false,
          message: "Invalid user role.",
        });
      }

      if (isSelf && newRole !== user.role) {
        return res.status(403).json({
          success: false,
          message: "You cannot change your own role.",
        });
      }

      if (
        user.isActive &&
        user.role === ROLES.SUPER_ADMIN &&
        newRole !== ROLES.SUPER_ADMIN
      ) {
        const activeSuperAdmins = await Admin.countDocuments({
          role: ROLES.SUPER_ADMIN,
          isActive: true,
        });

        if (activeSuperAdmins <= 1) {
          return res.status(409).json({
            success: false,
            message: "The last active Super Admin cannot be demoted.",
          });
        }
      }

      user.role = newRole;
    }

    await user.save();

    res.status(200).json({
      success: true,
      message: "User account updated successfully.",
      data: toSafeUser(user),
    });
  } catch (error) {
    handleUserError(error, next, res);
  }
};

// DELETE /api/users/:id
// Soft deletion: preserve the account but deactivate it.
export const deactivateUser = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID.",
      });
    }

    const user = await Admin.findById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    if (user._id.toString() === req.admin._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You cannot deactivate your own account.",
      });
    }

    if (!user.isActive) {
      return res.status(409).json({
        success: false,
        message: "This user account is already inactive.",
      });
    }

    if (user.role === ROLES.SUPER_ADMIN) {
      const activeSuperAdmins = await Admin.countDocuments({
        role: ROLES.SUPER_ADMIN,
        isActive: true,
      });

      if (activeSuperAdmins <= 1) {
        return res.status(409).json({
          success: false,
          message: "The last active Super Admin cannot be deactivated.",
        });
      }
    }

    user.isActive = false;
    await user.save();

    res.status(200).json({
      success: true,
      message: "User account deactivated successfully.",
      data: toSafeUser(user),
    });
  } catch (error) {
    handleUserError(error, next, res);
  }
};

// PATCH /api/users/:id/activate
export const activateUser = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID.",
      });
    }

    const user = await Admin.findById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    if (user.isActive) {
      return res.status(409).json({
        success: false,
        message: "This user account is already active.",
      });
    }

    user.isActive = true;
    await user.save();

    res.status(200).json({
      success: true,
      message: "User account activated successfully.",
      data: toSafeUser(user),
    });
  } catch (error) {
    handleUserError(error, next, res);
  }
};
