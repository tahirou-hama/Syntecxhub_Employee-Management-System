import Employee from '../models/Employee.js';
import Category from '../models/Category.js';

export const getDashboardOverview = async (req, res, next) => {
  try {
    const now = new Date();

    // Include the current month and the previous 11 months.
    const startDate = new Date(
      now.getFullYear(),
      now.getMonth() - 11,
      1
    );

    const [
      totalEmployees,
      activeEmployees,
      inactiveEmployees,
      totalCategories,
      categoryDistribution,
      monthlyHiring,
      recentEmployees,
    ] = await Promise.all([
      Employee.countDocuments(),

      Employee.countDocuments({ status: 'active' }),

      Employee.countDocuments({ status: 'inactive' }),

      Category.countDocuments(),

      Employee.aggregate([
        {
          $group: {
            _id: '$category',
            employeeCount: { $sum: 1 },
          },
        },
        {
          $lookup: {
            from: Category.collection.name,
            localField: '_id',
            foreignField: '_id',
            as: 'category',
          },
        },
        {
          $unwind: {
            path: '$category',
            preserveNullAndEmptyArrays: true,
          },
        },
        {
          $project: {
            _id: 0,
            categoryId: '$_id',
            categoryName: {
              $ifNull: ['$category.name', 'Unassigned'],
            },
            employeeCount: 1,
          },
        },
        {
          $sort: {
            employeeCount: -1,
            categoryName: 1,
          },
        },
      ]),

      Employee.aggregate([
        {
          $match: {
            createdAt: { $gte: startDate, $lte: now },
          },
        },
        {
          $group: {
            _id: {
              year: { $year: '$createdAt' },
              month: { $month: '$createdAt' },
            },
            employeeCount: { $sum: 1 },
          },
        },
        {
          $sort: {
            '_id.year': 1,
            '_id.month': 1,
          },
        },
        {
          $project: {
            _id: 0,
            year: '$_id.year',
            month: '$_id.month',
            employeeCount: 1,
          },
        },
      ]),

      Employee.find()
        .select('firstName lastName email position status category createdAt')
        .populate('category', 'name')
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
    ]);

    res.status(200).json({
      success: true,
      data: {
        totalEmployees,
        activeEmployees,
        inactiveEmployees,
        totalCategories,
        categoryDistribution,
        monthlyHiring,
        recentEmployees,
      },
    });
  } catch (error) {
    next(error);
  }
};
