import { Router } from 'express';
import { z } from 'zod';
import { Department } from '../models/Department.js';
import { Employee } from '../models/Employee.js';
import { requireAuth, allowRoles } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { isValidObjectId } from '../utils/timezone.js';

const router = Router();
router.use(requireAuth, allowRoles('Admin', 'HRManager'));

const departmentSchema = z.object({
  name: z.string().trim().min(2, 'Department name is required').max(80),
  description: z.string().trim().max(200).optional().default(''),
});

router.get('/', async (_req, res, next) => {
  try {
    const [departments, counts] = await Promise.all([
      Department.find().sort({ createdAt: -1 }).lean(),
      Employee.aggregate([
        { $match: { employmentStatus: 'Active' } },
        { $group: { _id: '$departmentId', activeCount: { $sum: 1 } } },
      ]),
    ]);

    const countMap = new Map(counts.map((c) => [c._id.toString(), c.activeCount]));
    const data = departments.map((d) => ({
      ...d,
      activeEmployeeCount: countMap.get(d._id.toString()) || 0,
    }));

    res.status(200).json({ success: true, message: 'Departments loaded', data });
  } catch (err) {
    next(err);
  }
});

router.post('/', validateBody(departmentSchema), async (req, res, next) => {
  try {
    const duplicate = await Department.findOne({
      name: { $regex: `^${req.body.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, $options: 'i' },
    });
    if (duplicate) {
      return res.status(409).json({
        success: false,
        message: 'A department with this name already exists',
      });
    }

    const dept = await Department.create({
      name: req.body.name,
      description: req.body.description,
      createdBy: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: 'Department created successfully',
      data: { ...dept.toObject(), activeEmployeeCount: 0 },
    });
  } catch (err) {
    next(err);
  }
});

router.patch('/:id', validateBody(departmentSchema), async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid department ID' });
    }

    const duplicate = await Department.findOne({
      _id: { $ne: id },
      name: { $regex: `^${req.body.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, $options: 'i' },
    });
    if (duplicate) {
      return res.status(409).json({
        success: false,
        message: 'Another department already uses this name',
      });
    }

    const updated = await Department.findByIdAndUpdate(
      id,
      { name: req.body.name, description: req.body.description },
      { new: true }
    ).lean();
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Department not found' });
    }

    res.status(200).json({ success: true, message: 'Department updated', data: updated });
  } catch (err) {
    next(err);
  }
});

router.patch('/:id/status', allowRoles('Admin'), async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid department ID' });
    }

    const dept = await Department.findById(id);
    if (!dept) {
      return res.status(404).json({ success: false, message: 'Department not found' });
    }

    if (dept.isActive) {
      const activeCount = await Employee.countDocuments({
        departmentId: dept._id,
        employmentStatus: 'Active',
      });
      if (activeCount > 0) {
        return res.status(409).json({
          success: false,
          message: `Cannot deactivate "${dept.name}" while ${activeCount} active employee(s) are assigned to it. Reassign them first.`,
        });
      }
    }

    dept.isActive = !dept.isActive;
    await dept.save();

    res.status(200).json({
      success: true,
      message: `Department ${dept.isActive ? 'activated' : 'deactivated'} successfully`,
      data: dept,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
