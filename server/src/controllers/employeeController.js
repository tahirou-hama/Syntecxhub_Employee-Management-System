import mongoose from 'mongoose';
import Employee from '../models/Employee.js';
import Category from '../models/Category.js';

// Handle common employee database errors.
const handleEmployeeError = (error, next, res) => {
  if (error.code === 11000) {
    return res.status(409).json({
      success: false,
      message: 'An employee with this email address already exists.',
    });
  }

  if (
    error.name === 'ValidationError' ||
    error.name === 'CastError'
  ) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }

  return next(error);
};

// Check whether an employee category exists.
const validateCategory = async (categoryId) => {
  if (!mongoose.isValidObjectId(categoryId)) {
    return false;
  }

  return Boolean(await Category.exists({ _id: categoryId }));
};

// GET /api/employees
export const getEmployees = async (req, res, next) => {
  try {
    const {
      search = '',
      category,
      status,
      page = '1',
      limit = '10',
    } = req.query;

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
        message: 'Page must be positive and limit must be between 1 and 100.',
      });
    }

    if (category && !mongoose.isValidObjectId(category)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid category ID.',
      });
    }

    if (status && !['active', 'inactive'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Status must be active or inactive.',
      });
    }

    const filter = {};

    if (search.trim()) {
      const escapedSearch = search.trim().replace(
        /[.*+?^${}()|[\]\\]/g,
        '\\$&'
      );

      const searchRegex = new RegExp(escapedSearch, 'i');

      filter.$or = [
        { firstName: searchRegex },
        { lastName: searchRegex },
        { email: searchRegex },
        { position: searchRegex },
      ];
    }

    if (category) filter.category = category;
    if (status) filter.status = status;

    const skip = (pageNumber - 1) * limitNumber;

    const [employees, totalEmployees] = await Promise.all([
      Employee.find(filter)
        .populate('category', 'name description')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNumber),
      Employee.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      count: employees.length,
      totalEmployees,
      totalPages: Math.ceil(totalEmployees / limitNumber),
      currentPage: pageNumber,
      data: employees,
    });
  } catch (error) {
    next(error);
  }
};


// GET /api/employees/:id
export const getEmployeeById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid employee ID.',
      });
    }

    const employee = await Employee.findById(id).populate(
      'category',
      'name description'
    );

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: 'Employee not found.',
      });
    }

    res.status(200).json({
      success: true,
      data: employee,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/employees
export const createEmployee = async (req, res, next) => {
  try {
    const {
      firstName,
      lastName,
      email,
      phone,
      address,
      category,
      position,
      salary,
      status,
    } = req.body;

    if (
      typeof firstName !== 'string' ||
      typeof lastName !== 'string' ||
      typeof email !== 'string' ||
      typeof position !== 'string'
    ) {
      return res.status(400).json({
        success: false,
        message: 'First name, last name, email and position are required.',
      });
    }

    if (
      typeof salary !== 'number' ||
      !Number.isFinite(salary) ||
      salary < 0
    ) {
      return res.status(400).json({
        success: false,
        message: 'Salary must be a valid non-negative number.',
      });
    }

    if (!category || !(await validateCategory(category))) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid employee category.',
      });
    }

    const employee = await Employee.create({
      firstName,
      lastName,
      email,
      phone,
      address,
      category,
      position,
      salary,
      status,
    });

    await employee.populate('category', 'name description');

    res.status(201).json({
      success: true,
      message: 'Employee created successfully.',
      data: employee,
    });
  } catch (error) {
    handleEmployeeError(error, next, res);
  }
};


// PUT /api/employees/:id
export const updateEmployee = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid employee ID.',
      });
    }

    const allowedFields = [
      'firstName',
      'lastName',
      'email',
      'phone',
      'address',
      'category',
      'position',
      'salary',
      'status',
    ];

    const updates = Object.fromEntries(
      Object.entries(req.body).filter(([key]) =>
        allowedFields.includes(key)
      )
    );

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Provide at least one valid field to update.',
      });
    }

    if (
      updates.category !== undefined &&
      !(await validateCategory(updates.category))
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid employee category.',
      });
    }

    if (
      updates.salary !== undefined &&
      (typeof updates.salary !== 'number' ||
        !Number.isFinite(updates.salary) ||
        updates.salary < 0)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Salary must be a valid non-negative number.',
      });
    }

    if (
      updates.status !== undefined &&
      !['active', 'inactive'].includes(updates.status)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Status must be active or inactive.',
      });
    }

    const employee = await Employee.findById(id);

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: 'Employee not found.',
      });
    }

    Object.assign(employee, updates);

    await employee.save();
    await employee.populate('category', 'name description');

    res.status(200).json({
      success: true,
      message: 'Employee updated successfully.',
      data: employee,
    });
  } catch (error) {
    handleEmployeeError(error, next, res);
  }
};

// DELETE /api/employees/:id
export const deleteEmployee = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid employee ID.',
      });
    }

    const employee = await Employee.findById(id);

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: 'Employee not found.',
      });
    }

    await employee.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Employee deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

