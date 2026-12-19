import mongoose from 'mongoose';

const employeeSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      required: [true, 'First name is required.'],
      trim: true,
      minlength: [2, 'First name must contain at least 2 characters.'],
      maxlength: [50, 'First name cannot exceed 50 characters.'],
    },
    lastName: {
      type: String,
      required: [true, 'Last name is required.'],
      trim: true,
      minlength: [2, 'Last name must contain at least 2 characters.'],
      maxlength: [50, 'Last name cannot exceed 50 characters.'],
    },
    email: {
      type: String,
      required: [true, 'Email address is required.'],
      unique: true,
      trim: true,
      lowercase: true,
      maxlength: [254, 'Email address is too long.'],
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        'Please provide a valid email address.',
      ],
    },
    phone: {
      type: String,
      trim: true,
      default: '',
      maxlength: [25, 'Phone number cannot exceed 25 characters.'],
    },
    address: {
      type: String,
      trim: true,
      default: '',
      maxlength: [250, 'Address cannot exceed 250 characters.'],
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Employee category is required.'],
    },
    position: {
      type: String,
      required: [true, 'Employee position is required.'],
      trim: true,
      minlength: [2, 'Position must contain at least 2 characters.'],
      maxlength: [100, 'Position cannot exceed 100 characters.'],
    },
    salary: {
      type: Number,
      required: [true, 'Employee salary is required.'],
      min: [0, 'Salary cannot be negative.'],
    },
    status: {
      type: String,
      enum: {
        values: ['active', 'inactive'],
        message: 'Status must be active or inactive.',
      },
      default: 'active',
    },
  },
  {
    timestamps: true,
  }
);

employeeSchema.index({ firstName: 1, lastName: 1 });
employeeSchema.index({ category: 1 });
employeeSchema.index({ status: 1 });

const Employee = mongoose.model('Employee', employeeSchema);

export default Employee;
