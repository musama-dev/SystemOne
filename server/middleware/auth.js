import { User } from '../models/User.js';
import { Employee } from '../models/Employee.js';

export async function requireAuth(req, res, next) {
  try {
    const userId = req.session?.userId;
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }

    const user = await User.findById(userId).lean();
    if (!user || !user.isActive) {
      req.session.destroy(() => {});
      return res.status(401).json({ success: false, message: 'Session is invalid or account is inactive' });
    }

    const employee = await Employee.findOne({ userId: user._id })
      .populate('departmentId', 'name')
      .lean();

    req.user = {
      _id: user._id.toString(),
      fullName: user.fullName,
      email: user.email,
      role: user.role,
      isActive: user.isActive,
      employeeId: employee ? employee._id.toString() : null,
      employeeCode: employee?.employeeCode || null,
      designation: employee?.designation || null,
      department: employee?.departmentId?.name || null,
    };

    next();
  } catch (err) {
    next(err);
  }
}

export function allowRoles(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'You do not have permission to perform this action',
      });
    }
    next();
  };
}
