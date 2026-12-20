import { Router } from 'express';
import bcrypt from 'bcryptjs';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { User } from '../models/User.js';
import { Employee } from '../models/Employee.js';
import { requireAuth } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';

const router = Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many login attempts. Please try again later.' },
});

const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

router.post('/login', loginLimiter, validateBody(loginSchema), async (req, res, next) => {
  try {
    const email = req.body.email.toLowerCase();
    const user = await User.findOne({ email }).select('+passwordHash');

    if (!user || !user.isActive) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const valid = await bcrypt.compare(req.body.password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    user.lastLoginAt = new Date();
    await user.save();

    const employee = await Employee.findOne({ userId: user._id })
      .populate('departmentId', 'name')
      .lean();

    req.session.regenerate((err) => {
      if (err) return next(err);
      req.session.userId = user._id.toString();
      req.session.role = user.role;

      req.session.save((saveErr) => {
        if (saveErr) return next(saveErr);
        res.status(200).json({
          success: true,
          message: 'Signed in successfully',
          data: {
            _id: user._id.toString(),
            fullName: user.fullName,
            email: user.email,
            role: user.role,
            employeeId: employee ? employee._id.toString() : null,
            employeeCode: employee?.employeeCode || null,
            designation: employee?.designation || null,
            department: employee?.departmentId?.name || null,
          },
        });
      });
    });
  } catch (err) {
    next(err);
  }
});

router.post('/logout', requireAuth, (req, res, next) => {
  const isProd = process.env.NODE_ENV === 'production';
  const cookieSameSite = isProd ? process.env.COOKIE_SAMESITE || 'none' : 'lax';
  req.session.destroy((err) => {
    if (err) return next(err);
    res.clearCookie('peoplecore.sid', {
      httpOnly: true,
      secure: isProd,
      sameSite: cookieSameSite,
      path: '/',
    });
    res.status(200).json({ success: true, message: 'Signed out successfully' });
  });
});

router.get('/me', requireAuth, (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Authenticated user loaded',
    data: req.user,
  });
});

export default router;
