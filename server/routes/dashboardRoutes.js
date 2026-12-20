import { Router } from 'express';
import { Employee } from '../models/Employee.js';
import { Department } from '../models/Department.js';
import { Attendance } from '../models/Attendance.js';
import { Leave } from '../models/Leave.js';
import { requireAuth, allowRoles } from '../middleware/auth.js';
import { getTodayWorkDate } from '../utils/timezone.js';

const router = Router();
router.use(requireAuth);

router.get('/admin', allowRoles('Admin', 'HRManager'), async (_req, res, next) => {
  try {
    const today = getTodayWorkDate();

    const [
      activeEmployees,
      activeDepartments,
      todayAttendance,
      pendingLeaves,
      recentLeaves,
    ] = await Promise.all([
      Employee.countDocuments({ employmentStatus: 'Active' }),
      Department.countDocuments({ isActive: true }),
      Attendance.find({ workDate: today })
        .populate({
          path: 'employeeId',
          select: 'employeeCode firstName lastName departmentId',
          populate: { path: 'departmentId', select: 'name' },
        })
        .sort({ createdAt: -1 })
        .lean(),
      Leave.countDocuments({ status: 'Pending' }),
      Leave.find()
        .populate({
          path: 'employeeId',
          select: 'employeeCode firstName lastName departmentId',
          populate: { path: 'departmentId', select: 'name' },
        })
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
    ]);

    res.status(200).json({
      success: true,
      message: 'Admin dashboard loaded',
      data: {
        today,
        stats: {
          activeEmployees,
          departments: activeDepartments,
          presentToday: todayAttendance.length,
          pendingLeaves,
        },
        todayAttendance,
        recentLeaves,
      },
    });
  } catch (err) {
    next(err);
  }
});

router.get('/employee', allowRoles('Employee'), async (req, res, next) => {
  try {
    const today = getTodayWorkDate();
    if (!req.user.employeeId) {
      return res.status(200).json({
        success: true,
        message: 'Employee dashboard loaded',
        data: { today, todayRecord: null, stats: {}, recentAttendance: [], myLeaves: [] },
      });
    }

    const [myAttendance, myLeaves] = await Promise.all([
      Attendance.find({ employeeId: req.user.employeeId }).sort({ workDate: -1 }).lean(),
      Leave.find({ employeeId: req.user.employeeId }).sort({ createdAt: -1 }).lean(),
    ]);

    const todayRecord = myAttendance.find((a) => a.workDate === today) || null;

    res.status(200).json({
      success: true,
      message: 'Employee dashboard loaded',
      data: {
        today,
        todayRecord,
        stats: {
          presentDays: myAttendance.filter((a) => a.status === 'Present').length,
          lateDays: myAttendance.filter((a) => a.status === 'Late').length,
          pendingLeaves: myLeaves.filter((l) => l.status === 'Pending').length,
          approvedLeaves: myLeaves.filter((l) => l.status === 'Approved').length,
        },
        recentAttendance: myAttendance.slice(0, 5),
        myLeaves: myLeaves.slice(0, 5),
      },
    });
  } catch (err) {
    next(err);
  }
});

export default router;
