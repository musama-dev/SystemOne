import mongoose from 'mongoose';

export function getOrgTimezone(overrideTz) {
  return overrideTz || process.env.ORG_TIMEZONE || 'Asia/Karachi';
}

export function getTodayWorkDate(date = new Date(), overrideTz) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: getOrgTimezone(overrideTz) }).format(date);
}

export function isLateCheckIn(date = new Date(), cutoffTime = '09:15', overrideTz) {
  const [cutoffHour, cutoffMinute] = cutoffTime.split(':').map(Number);
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: getOrgTimezone(overrideTz),
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(date);

  const hour = Number(parts.find((p) => p.type === 'hour')?.value || 0);
  const minute = Number(parts.find((p) => p.type === 'minute')?.value || 0);
  return hour > cutoffHour || (hour === cutoffHour && minute > cutoffMinute);
}

export function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}
