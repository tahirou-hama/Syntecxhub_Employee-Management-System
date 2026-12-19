import mongoose from 'mongoose';

const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Category name is required.'],
      trim: true,
      minlength: [2, 'Category name must contain at least 2 characters.'],
      maxlength: [60, 'Category name cannot exceed 60 characters.'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters.'],
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate category names regardless of letter case.
categorySchema.index(
  { name: 1 },
  {
    unique: true,
    collation: { locale: 'en', strength: 2 },
  }
);

const Category = mongoose.model('Category', categorySchema);

export default Category;
