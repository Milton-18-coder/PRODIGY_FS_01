import { Router } from 'express';
import {
  deleteUser,
  getAdminDashboard,
  updateUserRole,
} from '../controllers/adminController.js';
import { authorizeRoles, protect } from '../middleware/auth.js';
import {
  handleValidationErrors,
  updateRoleValidation,
  userIdParamValidation,
} from '../middleware/validate.js';

const router = Router();

router.use(protect, authorizeRoles('admin'));

router.get('/dashboard', getAdminDashboard);
router.patch('/users/:id/role', updateRoleValidation, handleValidationErrors, updateUserRole);
router.delete('/users/:id', userIdParamValidation, handleValidationErrors, deleteUser);

export default router;
