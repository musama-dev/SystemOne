import { Router } from 'express';
import { Attendance } from '../models/Attendance.js';
import { Leave } from '../models/Leave.js';
import { Department } from '../models/Department.js';
import { Employee } from '../models/Employee.js';
import { requireAuth, allowRoles } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth, allowRoles('Admin', 'HRManager'));

const LEAVE_TYPES = ['Casual', 'Sick', 'Annual', 'Unpaid'];

router.get('/summary', async (req, res, next) => {
  try {
    const { from = '', to = '' } = req.query;

    const attFilter = {};
    if (from || to) {
      attFilter.workDate = {};
      if (from) attFilter.workDate.$gte = from;
      if (to) attFilter.workDate.$lte = to;
    }

    const leaveFilter = {};
    if (from) leaveFilter.endDate = { $gte: from };
    if (to) leaveFilter.startDate = { $lte: to };

    const [attendances, leaves, departments, employees] = await Promise.all([
      Attendance.find(attFilter).lean(),
      Leave.find(leaveFilter).lean(),
      Department.find().sort({ name: 1 }).lean(),
      Employee.find().select('_id departmentId').lean(),
    ]);

    const present = attendances.filter((a) => a.status === 'Present').length;
    const late = attendances.filter((a) => a.status === 'Late').length;
    const totalAttendance = attendances.length;
    const onTimeRate = totalAttendance > 0 ? Math.round((present / totalAttendance) * 100) : 0;

    const deptBreakdown = departments.map((dept) => {
      const empIds = new Set(
        employees
          .filter((e) => e.departmentId?.toString() === dept._id.toString())
          .map((e) => e._id.toString())
      );
      const recs = attendances.filter((a) => empIds.has(a.employeeId.toString()));
      const p = recs.filter((r) => r.status === 'Present').length;
      const l = recs.filter((r) => r.status === 'Late').length;
      return {
        _id: dept._id,
        name: dept.name,
        total: recs.length,
        present: p,
        late: l,
        rate: recs.length > 0 ? Math.round((p / recs.length) * 100) : 0,
      };
    });

    const leaveBreakdown = LEAVE_TYPES.map((type) => {
      const list = leaves.filter((lv) => lv.leaveType === type);
      return {
        type,
        total: list.length,
        pending: list.filter((lv) => lv.status === 'Pending').length,
        approved: list.filter((lv) => lv.status === 'Approved').length,
        rejected: list.filter((lv) => lv.status === 'Rejected').length,
      };
    });

    res.status(200).json({
      success: true,
      message: 'Reports loaded',
      data: {
        attendance: { total: totalAttendance, present, late, onTimeRate },
        leaves: {
          total: leaves.length,
          pending: leaves.filter((l) => l.status === 'Pending').length,
          approved: leaves.filter((l) => l.status === 'Approved').length,
          rejected: leaves.filter((l) => l.status === 'Rejected').length,
        },
        deptBreakdown,
        leaveBreakdown,
      },
    });
  } catch (err) {
    next(err);
  }
});

export default router;
