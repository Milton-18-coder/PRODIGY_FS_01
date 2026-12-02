import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

/**
 * GET /api/admin/dashboard
 * Returns system user statistics and user directory (admin only).
 */
export const getAdminDashboard = asyncHandler(async (_req, res) => {
  const [users, totalUsers, adminCount, standardUserCount] = await Promise.all([
    User.find().sort({ createdAt: -1 }),
    User.countDocuments(),
    User.countDocuments({ role: 'admin' }),
    User.countDocuments({ role: 'user' }),
  ]);

  res.status(200).json({
    success: true,
    stats: {
      totalUsers,
      adminCount,
      standardUserCount,
    },
    users: users.map((u) => u.toJSON()),
  });
});

/**
 * PATCH /api/admin/users/:id/role
 * Allows an administrator to update another user's role.
 */
export const updateUserRole = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { role } = req.body;

  if (req.user._id.toString() === id) {
    throw new AppError('Administrators cannot modify their own role.', 400);
  }

  const targetUser = await User.findById(id);
  if (!targetUser) {
    throw new AppError('User not found.', 404);
  }

  targetUser.role = role;
  await targetUser.save();

  res.status(200).json({
    success: true,
    message: `User role updated to ${role}.`,
    user: targetUser.toJSON(),
  });
});

/**
 * DELETE /api/admin/users/:id
 * Allows an administrator to remove another user account.
 */
export const deleteUser = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (req.user._id.toString() === id) {
    throw new AppError('Administrators cannot delete their own account.', 400);
  }

  const deleted = await User.findByIdAndDelete(id);
  if (!deleted) {
    throw new AppError('User not found.', 404);
  }

  res.status(200).json({
    success: true,
    message: 'User account deleted successfully.',
  });
});
