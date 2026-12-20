import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { User } from '../models/User.js';
import { Employee } from '../models/Employee.js';
import { requireAuth, allowRoles } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { isValidObjectId } from '../utils/timezone.js';

const router = Router();
router.use(requireAuth);

const createUserSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required').max(100),
  email: z.string().trim().email('Valid email is required'),
  password: z.string().min(8, 'Temporary password must be at least 8 characters'),
  role: z.enum(['Admin', 'HRManager', 'Employee']),
  employeeId: z.string().optional().nullable(),
});

const roleSchema = z.object({
  role: z.enum(['Admin', 'HRManager', 'Employee']),
});

const resetPasswordSchema = z.object({
  password: z.string().min(8, 'Temporary password must be at least 8 characters'),
});

router.get('/', allowRoles('Admin'), async (_req, res, next) => {
  try {
    const [users, linkedEmployees] = await Promise.all([
      User.find().sort({ createdAt: -1 }).lean(),
      Employee.find({ userId: { $ne: null } })
        .select('_id userId employeeCode firstName lastName')
        .lean(),
    ]);

    const empByUserId = new Map(linkedEmployees.map((e) => [e.userId.toString(), e]));
    const data = users.map((u) => {
      const emp = empByUserId.get(u._id.toString()) || null;
      return {
        _id: u._id,
        fullName: u.fullName,
        email: u.email,
        role: u.role,
        isActive: u.isActive,
        lastLoginAt: u.lastLoginAt,
        linkedEmployee: emp
          ? {
              _id: emp._id,
              employeeCode: emp.employeeCode,
              fullName: `${emp.firstName} ${emp.lastName}`,
            }
          : null,
      };
    });

    res.status(200).json({ success: true, message: 'Users loaded', data });
  } catch (err) {
    next(err);
  }
});

router.post(
  '/',
  allowRoles('Admin', 'HRManager'),
  validateBody(createUserSchema),
  async (req, res, next) => {
    try {
      const { fullName, email, password, role, employeeId } = req.body;

      if (req.user.role === 'HRManager' && role === 'Admin') {
        return res.status(403).json({
          success: false,
          message: 'HR Managers cannot create Admin accounts',
        });
      }

      const normalizedEmail = email.toLowerCase();
      const existing = await User.findOne({ email: normalizedEmail });
      if (existing) {
        return res.status(409).json({
          success: false,
          message: 'An account with this email already exists',
        });
      }

      let targetEmployee = null;
      if (employeeId) {
        if (!isValidObjectId(employeeId)) {
          return res.status(400).json({ success: false, message: 'Invalid employee ID' });
        }
        targetEmployee = await Employee.findById(employeeId);
        if (!targetEmployee) {
          return res.status(404).json({ success: false, message: 'Employee not found' });
        }
        if (targetEmployee.userId) {
          return res.status(409).json({
            success: false,
            message: 'This employee is already linked to a user account',
          });
        }
      }

      const passwordHash = await bcrypt.hash(password, 10);
      const user = await User.create({
        fullName,
        email: normalizedEmail,
        passwordHash,
        role,
      });

      if (targetEmployee) {
        targetEmployee.userId = user._id;
        await targetEmployee.save();
      }

      res.status(201).json({
        success: true,
        message: 'User account created successfully',
        data: {
          _id: user._id,
          fullName: user.fullName,
          email: user.email,
          role: user.role,
          isActive: user.isActive,
        },
      });
    } catch (err) {
      next(err);
    }
  }
);

router.patch('/:id/role', allowRoles('Admin'), validateBody(roleSchema), async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid user ID' });
    }
    if (id === req.user._id && req.body.role !== 'Admin') {
      return res.status(400).json({
        success: false,
        message: 'You cannot remove your own Admin role',
      });
    }

    const updated = await User.findByIdAndUpdate(
      id,
      { role: req.body.role },
      { new: true }
    ).lean();
    if (!updated) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    res.status(200).json({
      success: true,
      message: 'User role updated',
      data: { _id: updated._id, role: updated.role },
    });
  } catch (err) {
    next(err);
  }
});

router.patch(
  '/:id/reset-password',
  allowRoles('Admin'),
  validateBody(resetPasswordSchema),
  async (req, res, next) => {
    try {
      const { id } = req.params;
      if (!isValidObjectId(id)) {
        return res.status(400).json({ success: false, message: 'Invalid user ID' });
      }

      const passwordHash = await bcrypt.hash(req.body.password, 10);
      const updated = await User.findByIdAndUpdate(id, { passwordHash });
      if (!updated) {
        return res.status(404).json({ success: false, message: 'User not found' });
      }

      res.status(200).json({
        success: true,
        message: 'Temporary password updated successfully',
      });
    } catch (err) {
      next(err);
    }
  }
);

router.patch('/:id/status', allowRoles('Admin'), async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid user ID' });
    }
    if (id === req.user._id) {
      return res.status(400).json({
        success: false,
        message: 'You cannot deactivate your own Admin account',
      });
    }

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    user.isActive = !user.isActive;
    await user.save();

    res.status(200).json({
      success: true,
      message: `User ${user.isActive ? 'activated' : 'deactivated'} successfully`,
      data: { _id: user._id, isActive: user.isActive },
    });
  } catch (err) {
    next(err);
  }
});

export default router;
