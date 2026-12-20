import { Router } from 'express';
import { z } from 'zod';
import { Employee } from '../models/Employee.js';
import { Department } from '../models/Department.js';
import { User } from '../models/User.js';
import { requireAuth, allowRoles } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { isValidObjectId } from '../utils/timezone.js';

const router = Router();
router.use(requireAuth);

const employeeSchema = z.object({
  employeeCode: z.string().trim().min(2, 'Employee code is required').max(30),
  firstName: z.string().trim().min(1, 'First name is required').max(60),
  lastName: z.string().trim().min(1, 'Last name is required').max(60),
  workEmail: z.string().trim().email('Valid work email is required'),
  phone: z.string().trim().max(30).optional().default(''),
  designation: z.string().trim().min(2, 'Designation is required').max(80),
  departmentId: z.string().min(1, 'Department is required'),
  joiningDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Joining date must be YYYY-MM-DD'),
});

router.get('/', allowRoles('Admin', 'HRManager'), async (req, res, next) => {
  try {
    const { search = '', departmentId = '', employmentStatus = '' } = req.query;
    const filter = {};

    if (departmentId && isValidObjectId(departmentId)) {
      filter.departmentId = departmentId;
    }
    if (employmentStatus === 'Active' || employmentStatus === 'Inactive') {
      filter.employmentStatus = employmentStatus;
    }
    if (search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [
        { firstName: regex },
        { lastName: regex },
        { employeeCode: regex },
        { workEmail: regex },
      ];
    }

    const employees = await Employee.find(filter)
      .populate('departmentId', 'name isActive')
      .sort({ createdAt: -1 })
      .lean();

    res.status(200).json({ success: true, message: 'Employees loaded', data: employees });
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid employee ID' });
    }

    const isAdminOrHR = req.user.role === 'Admin' || req.user.role === 'HRManager';
    if (!isAdminOrHR && req.user.employeeId !== id) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    const employee = await Employee.findById(id).populate('departmentId', 'name').lean();
    if (!employee) {
      return res.status(404).json({ success: false, message: 'Employee not found' });
    }

    res.status(200).json({ success: true, message: 'Employee loaded', data: employee });
  } catch (err) {
    next(err);
  }
});

router.post(
  '/',
  allowRoles('Admin', 'HRManager'),
  validateBody(employeeSchema),
  async (req, res, next) => {
    try {
      const code = req.body.employeeCode.toUpperCase();
      const email = req.body.workEmail.toLowerCase();

      if (!isValidObjectId(req.body.departmentId)) {
        return res.status(400).json({ success: false, message: 'Invalid department ID' });
      }
      const dept = await Department.findById(req.body.departmentId);
      if (!dept || !dept.isActive) {
        return res.status(400).json({ success: false, message: 'Selected department is not active' });
      }

      const duplicate = await Employee.findOne({
        $or: [{ employeeCode: code }, { workEmail: email }],
      });
      if (duplicate) {
        const field = duplicate.employeeCode === code ? 'Employee code' : 'Work email';
        return res.status(409).json({ success: false, message: `${field} is already in use` });
      }

      const employee = await Employee.create({
        ...req.body,
        employeeCode: code,
        workEmail: email,
        createdBy: req.user._id,
      });

      const populated = await Employee.findById(employee._id)
        .populate('departmentId', 'name isActive')
        .lean();

      res.status(201).json({
        success: true,
        message: 'Employee created successfully',
        data: populated,
      });
    } catch (err) {
      next(err);
    }
  }
);

router.patch(
  '/:id',
  allowRoles('Admin', 'HRManager'),
  validateBody(employeeSchema),
  async (req, res, next) => {
    try {
      const { id } = req.params;
      if (!isValidObjectId(id) || !isValidObjectId(req.body.departmentId)) {
        return res.status(400).json({ success: false, message: 'Invalid ID' });
      }

      const code = req.body.employeeCode.toUpperCase();
      const email = req.body.workEmail.toLowerCase();

      const duplicate = await Employee.findOne({
        _id: { $ne: id },
        $or: [{ employeeCode: code }, { workEmail: email }],
      });
      if (duplicate) {
        const field = duplicate.employeeCode === code ? 'Employee code' : 'Work email';
        return res.status(409).json({ success: false, message: `${field} is already in use` });
      }

      const updated = await Employee.findByIdAndUpdate(
        id,
        { ...req.body, employeeCode: code, workEmail: email },
        { new: true }
      )
        .populate('departmentId', 'name isActive')
        .lean();

      if (!updated) {
        return res.status(404).json({ success: false, message: 'Employee not found' });
      }

      res.status(200).json({ success: true, message: 'Employee updated', data: updated });
    } catch (err) {
      next(err);
    }
  }
);

router.patch('/:id/status', allowRoles('Admin'), async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid employee ID' });
    }

    const employee = await Employee.findById(id);
    if (!employee) {
      return res.status(404).json({ success: false, message: 'Employee not found' });
    }

    employee.employmentStatus = employee.employmentStatus === 'Active' ? 'Inactive' : 'Active';
    await employee.save();

    // Also disable linked user login when employee is deactivated
    if (employee.employmentStatus === 'Inactive' && employee.userId) {
      await User.findByIdAndUpdate(employee.userId, { isActive: false });
    }

    res.status(200).json({
      success: true,
      message: `Employee marked ${employee.employmentStatus}`,
      data: employee,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
