export const getHealth = (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Employee Management System API is running.',
    timestamp: new Date().toISOString(),
  });
};
