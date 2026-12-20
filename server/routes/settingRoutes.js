import { Router } from 'express';
import { z } from 'zod';
import { Setting, getOrgSettings } from '../models/Setting.js';
import { requireAuth, allowRoles } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';

const router = Router();
router.use(requireAuth);

const ALLOWED_TIMEZONES = [
  'Asia/Karachi',
  'UTC',
  'Asia/Dubai',
  'Europe/London',
  'America/New_York',
];

const updateSettingsSchema = z.object({
  organizationName: z.string().trim().min(2, 'Organization name is required').max(80),
  lateCutoffTime: z
    .string()
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Cutoff time must be in 24-hour HH:mm format'),
  timezone: z.enum(ALLOWED_TIMEZONES),
});

router.get('/', async (_req, res, next) => {
  try {
    const settings = await getOrgSettings();
    res.status(200).json({ success: true, message: 'Settings loaded', data: settings });
  } catch (err) {
    next(err);
  }
});

router.patch(
  '/',
  allowRoles('Admin'),
  validateBody(updateSettingsSchema),
  async (req, res, next) => {
    try {
      const updated = await Setting.findOneAndUpdate(
        { key: 'org' },
        {
          organizationName: req.body.organizationName,
          lateCutoffTime: req.body.lateCutoffTime,
          timezone: req.body.timezone,
        },
        { new: true, upsert: true }
      ).lean();

      res.status(200).json({
        success: true,
        message: 'System settings updated',
        data: updated,
      });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
