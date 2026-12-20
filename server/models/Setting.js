import mongoose from 'mongoose';

const settingSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, default: 'org' },
    organizationName: { type: String, required: true, trim: true, maxlength: 80, default: 'System One' },
    lateCutoffTime: { type: String, required: true, default: '09:15' }, // HH:mm (24h)
    timezone: { type: String, required: true, default: 'Asia/Karachi' },
  },
  { timestamps: true }
);

export const Setting = mongoose.model('Setting', settingSchema);

export async function getOrgSettings() {
  let doc = await Setting.findOne({ key: 'org' }).lean();
  if (!doc) {
    const created = await Setting.create({
      key: 'org',
      organizationName: 'System One',
      lateCutoffTime: '09:15',
      timezone: process.env.ORG_TIMEZONE || 'Asia/Karachi',
    });
    doc = created.toObject();
  }
  return doc;
}
