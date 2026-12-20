import { Router } from 'express';
import { z } from 'zod';
import { Leave } from '../models/Leave.js';
import { requireAuth, allowRoles } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { isValidObjectId } from '../utils/timezone.js';

const router = Router();
router.use(requireAuth);

const createLeaveSchema = z.object({
  leaveType: z.enum(['Casual', 'Sick', 'Annual', 'Unpaid']),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Start date must be YYYY-MM-DD'),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'End date must be YYYY-MM-DD'),
  reason: z.string().trim().min(3, 'Reason is required').max(300),
});

const reviewLeaveSchema = z.object({
  decision: z.enum(['Approved', 'Rejected']),
  reviewerComment: z.string().trim().max(250).optional().default(''),
});

router.post('/', allowRoles('Employee'), validateBody(createLeaveSchema), async (req, res, next) => {
  try {
    if (!req.user.employeeId) {
      return res.status(400).json({
        success: false,
        message: 'No employee profile linked to your account',
      });
    }

    const { leaveType, startDate, endDate, reason } = req.body;
    if (endDate < startDate) {
      return res.status(400).json({
        success: false,
        message: 'End date cannot be earlier than start date',
      });
    }

    // Prevent overlapping Pending or Approved leave requests
    const overlapping = await Leave.findOne({
      employeeId: req.user.employeeId,
      status: { $in: ['Pending', 'Approved'] },
      startDate: { $lte: endDate },
      endDate: { $gte: startDate },
    });

    if (overlapping) {
      return res.status(409).json({
        success: false,
        message: 'You already have a pending or approved leave overlapping these dates',
      });
    }

    const leave = await Leave.create({
      employeeId: req.user.employeeId,
      leaveType,
      startDate,
      endDate,
      reason,
    });

    res.status(201).json({
      success: true,
      message: 'Leave request submitted successfully',
      data: leave,
    });
  } catch (err) {
    next(err);
  }
});

router.get('/me', allowRoles('Employee'), async (req, res, next) => {
  try {
    if (!req.user.employeeId) {
      return res.status(200).json({ success: true, message: 'No leave requests', data: [] });
    }

    const leaves = await Leave.find({ employeeId: req.user.employeeId })
      .populate('reviewedBy', 'fullName')
      .sort({ createdAt: -1 })
      .lean();

    res.status(200).json({ success: true, message: 'Leave requests loaded', data: leaves });
  } catch (err) {
    next(err);
  }
});

router.get('/', allowRoles('Admin', 'HRManager'), async (req, res, next) => {
  try {
    const { status = '' } = req.query;
    const filter = {};
    if (['Pending', 'Approved', 'Rejected'].includes(status)) {
      filter.status = status;
    }

    const leaves = await Leave.find(filter)
      .populate({
        path: 'employeeId',
        select: 'employeeCode firstName lastName departmentId',
        populate: { path: 'departmentId', select: 'name' },
      })
      .populate('reviewedBy', 'fullName')
      .sort({ createdAt: -1 })
      .lean();

    res.status(200).json({ success: true, message: 'Leave requests loaded', data: leaves });
  } catch (err) {
    next(err);
  }
});

router.patch(
  '/:id/review',
  allowRoles('Admin', 'HRManager'),
  validateBody(reviewLeaveSchema),
  async (req, res, next) => {
    try {
      const { id } = req.params;
      if (!isValidObjectId(id)) {
        return res.status(400).json({ success: false, message: 'Invalid leave ID' });
      }

      const leave = await Leave.findById(id);
      if (!leave) {
        return res.status(404).json({ success: false, message: 'Leave request not found' });
      }
      if (leave.status !== 'Pending') {
        return res.status(409).json({
          success: false,
          message: 'Only pending leave requests can be reviewed',
        });
      }
      if (req.user.employeeId && leave.employeeId.toString() === req.user.employeeId) {
        return res.status(403).json({
          success: false,
          message: 'You cannot review your own leave request',
        });
      }

      leave.status = req.body.decision;
      leave.reviewedBy = req.user._id;
      leave.reviewedAt = new Date();
      leave.reviewerComment = req.body.reviewerComment;
      await leave.save();

      const populated = await Leave.findById(leave._id)
        .populate({
          path: 'employeeId',
          select: 'employeeCode firstName lastName departmentId',
          populate: { path: 'departmentId', select: 'name' },
        })
        .populate('reviewedBy', 'fullName')
        .lean();

      res.status(200).json({
        success: true,
        message: `Leave request ${leave.status.toLowerCase()}`,
        data: populated,
      });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
