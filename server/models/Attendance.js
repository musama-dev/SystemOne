import mongoose from 'mongoose';

const attendanceSchema = new mongoose.Schema(
  {
    employeeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee',
      required: true,
    },
    workDate: { type: String, required: true, index: true }, // YYYY-MM-DD in ORG_TIMEZONE
    checkIn: { type: Date, required: true },
    checkOut: { type: Date, default: null },
    status: {
      type: String,
      enum: ['Present', 'Late'],
      required: true,
      index: true,
    },
  },
  { timestamps: true }
);

attendanceSchema.index({ employeeId: 1, workDate: 1 }, { unique: true });

export const Attendance = mongoose.model('Attendance', attendanceSchema);
