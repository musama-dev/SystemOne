import { Router } from 'express';
import { Attendance } from '../models/Attendance.js';
import { getOrgSettings } from '../models/Setting.js';
import { requireAuth, allowRoles } from '../middleware/auth.js';
import { getTodayWorkDate, isLateCheckIn, isValidObjectId } from '../utils/timezone.js';

const router = Router();
router.use(requireAuth);

router.post('/check-in', allowRoles('Employee'), async (req, res, next) => {
  try {
    if (!req.user.employeeId) {
      return res.status(400).json({
        success: false,
        message: 'No employee profile linked to your account',
      });
    }

    const now = new Date();
    const settings = await getOrgSettings();
    const workDate = getTodayWorkDate(now, settings.timezone);

    const existing = await Attendance.findOne({
      employeeId: req.user.employeeId,
      workDate,
    });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'You have already checked in for today',
      });
    }

    const record = await Attendance.create({
      employeeId: req.user.employeeId,
      workDate,
      checkIn: now,
      status: isLateCheckIn(now, settings.lateCutoffTime, settings.timezone) ? 'Late' : 'Present',
    });

    res.status(201).json({
      success: true,
      message: `Checked in (${record.status})`,
      data: record,
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'You have already checked in for today',
      });
    }
    next(err);
  }
});

router.post('/check-out', allowRoles('Employee'), async (req, res, next) => {
  try {
    if (!req.user.employeeId) {
      return res.status(400).json({
        success: false,
        message: 'No employee profile linked to your account',
      });
    }

    const settings = await getOrgSettings();
    const workDate = getTodayWorkDate(new Date(), settings.timezone);
    const record = await Attendance.findOne({
      employeeId: req.user.employeeId,
      workDate,
    });

    if (!record) {
      return res.status(400).json({
        success: false,
        message: 'You must check in before checking out',
      });
    }
    if (record.checkOut) {
      return res.status(409).json({
        success: false,
        message: 'You have already checked out for today',
      });
    }

    record.checkOut = new Date();
    await record.save();

    res.status(200).json({
      success: true,
      message: 'Checked out successfully',
      data: record,
    });
  } catch (err) {
    next(err);
  }
});

router.get('/me', allowRoles('Employee'), async (req, res, next) => {
  try {
    if (!req.user.employeeId) {
      return res.status(200).json({ success: true, message: 'No records', data: [] });
    }

    const records = await Attendance.find({ employeeId: req.user.employeeId })
      .sort({ workDate: -1 })
      .lean();

    res.status(200).json({ success: true, message: 'Attendance history loaded', data: records });
  } catch (err) {
    next(err);
  }
});

router.get('/', allowRoles('Admin', 'HRManager'), async (req, res, next) => {
  try {
    const { employeeId = '', status = '', from = '', to = '' } = req.query;
    const filter = {};

    if (employeeId && isValidObjectId(employeeId)) {
      filter.employeeId = employeeId;
    }
    if (status === 'Present' || status === 'Late') {
      filter.status = status;
    }
    if (from || to) {
      filter.workDate = {};
      if (from) filter.workDate.$gte = from;
      if (to) filter.workDate.$lte = to;
    }

    const records = await Attendance.find(filter)
      .populate({
        path: 'employeeId',
        select: 'employeeCode firstName lastName departmentId',
        populate: { path: 'departmentId', select: 'name' },
      })
      .sort({ workDate: -1, createdAt: -1 })
      .lean();

    res.status(200).json({ success: true, message: 'Attendance records loaded', data: records });
  } catch (err) {
    next(err);
  }
});

export default router;
