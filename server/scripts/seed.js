import 'dotenv/config';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { User } from '../models/User.js';
import { Department } from '../models/Department.js';
import { Employee } from '../models/Employee.js';
import { Attendance } from '../models/Attendance.js';
import { Leave } from '../models/Leave.js';
import { getTodayWorkDate } from '../utils/timezone.js';

async function seed() {
  await connectDB(process.env.MONGO_URI);
  console.log('[Seed] Connected to MongoDB');

  const existingAdmin = await User.findOne({ email: 'admin@peoplecore.com' });
  if (existingAdmin) {
    console.log('[Seed] Database already seeded. Skipping duplicate seed.');
    await mongoose.disconnect();
    return;
  }

  // 1. Seed Users
  const [adminHash, hrHash, empHash] = await Promise.all([
    bcrypt.hash('Admin@1234', 10),
    bcrypt.hash('HrPass@1234', 10),
    bcrypt.hash('EmpPass@1234', 10),
  ]);

  const adminUser = await User.create({
    fullName: 'Muhammad Usama',
    email: 'admin@peoplecore.com',
    passwordHash: adminHash,
    role: 'Admin',
  });

  const hrUser = await User.create({
    fullName: 'Ayesha Khan',
    email: 'hr@peoplecore.com',
    passwordHash: hrHash,
    role: 'HRManager',
  });

  const empUser = await User.create({
    fullName: 'Ali Raza',
    email: 'ali@peoplecore.com',
    passwordHash: empHash,
    role: 'Employee',
  });

  const bilalUser = await User.create({
    fullName: 'Bilal Ahmed',
    email: 'bilal@peoplecore.com',
    passwordHash: empHash,
    role: 'Employee',
  });

  const sanaUser = await User.create({
    fullName: 'Sana Malik',
    email: 'sana@peoplecore.com',
    passwordHash: empHash,
    role: 'Employee',
  });

  const hamzaUser = await User.create({
    fullName: 'Hamza Siddiqui',
    email: 'hamza@peoplecore.com',
    passwordHash: empHash,
    role: 'Employee',
  });

  // 2. Seed Departments
  const depts = await Department.insertMany([
    { name: 'Engineering', description: 'Software and web product development', createdBy: adminUser._id },
    { name: 'Human Resources', description: 'People operations and employee support', createdBy: adminUser._id },
    { name: 'Finance', description: 'Accounting, budgets and vendor billing', createdBy: adminUser._id },
    { name: 'Operations', description: 'Daily business operations and logistics', createdBy: adminUser._id },
    { name: 'Design', description: 'Product UI/UX and brand design', createdBy: adminUser._id },
  ]);

  const [eng, hr, fin, ops, des] = depts;

  // 3. Seed Employees
  const emps = await Employee.insertMany([
    {
      userId: hrUser._id,
      employeeCode: 'PC-001',
      firstName: 'Ayesha',
      lastName: 'Khan',
      workEmail: 'ayesha@peoplecore.com',
      phone: '0300-1112233',
      designation: 'HR Manager',
      departmentId: hr._id,
      joiningDate: '2024-03-15',
      createdBy: adminUser._id,
    },
    {
      userId: bilalUser._id,
      employeeCode: 'PC-002',
      firstName: 'Bilal',
      lastName: 'Ahmed',
      workEmail: 'bilal@peoplecore.com',
      phone: '0321-4455667',
      designation: 'Senior Developer',
      departmentId: eng._id,
      joiningDate: '2024-06-01',
      createdBy: adminUser._id,
    },
    {
      userId: sanaUser._id,
      employeeCode: 'PC-003',
      firstName: 'Sana',
      lastName: 'Malik',
      workEmail: 'sana@peoplecore.com',
      phone: '0333-7788990',
      designation: 'Finance Officer',
      departmentId: fin._id,
      joiningDate: '2024-09-10',
      createdBy: adminUser._id,
    },
    {
      userId: empUser._id,
      employeeCode: 'PC-004',
      firstName: 'Ali',
      lastName: 'Raza',
      workEmail: 'ali@peoplecore.com',
      phone: '0312-9988776',
      designation: 'Software Engineer',
      departmentId: eng._id,
      joiningDate: '2025-01-20',
      createdBy: adminUser._id,
    },
    {
      userId: hamzaUser._id,
      employeeCode: 'PC-005',
      firstName: 'Hamza',
      lastName: 'Siddiqui',
      workEmail: 'hamza@peoplecore.com',
      phone: '0345-2233445',
      designation: 'Operations Coordinator',
      departmentId: ops._id,
      joiningDate: '2025-04-05',
      createdBy: adminUser._id,
    },
    {
      employeeCode: 'PC-006',
      firstName: 'Zainab',
      lastName: 'Noor',
      workEmail: 'zainab@peoplecore.com',
      phone: '0301-6677889',
      designation: 'Product Designer',
      departmentId: des._id,
      joiningDate: '2025-07-12',
      employmentStatus: 'Inactive',
      createdBy: adminUser._id,
    },
  ]);

  const [ayesha, bilal, sana, ali, hamza] = emps;
  const today = getTodayWorkDate();

  // 4. Seed Attendance
  await Attendance.insertMany([
    { employeeId: ayesha._id, workDate: today, checkIn: new Date(`${today}T04:05:00.000Z`), status: 'Present' },
    { employeeId: bilal._id, workDate: today, checkIn: new Date(`${today}T03:55:00.000Z`), status: 'Present' },
    { employeeId: sana._id, workDate: today, checkIn: new Date(`${today}T04:28:00.000Z`), status: 'Late' },
    { employeeId: hamza._id, workDate: today, checkIn: new Date(`${today}T04:12:00.000Z`), status: 'Present' },
    {
      employeeId: ali._id,
      workDate: '2026-12-18',
      checkIn: new Date('2026-12-18T04:02:00.000Z'),
      checkOut: new Date('2026-12-18T12:35:00.000Z'),
      status: 'Present',
    },
    {
      employeeId: ali._id,
      workDate: '2026-12-17',
      checkIn: new Date('2026-12-17T04:24:00.000Z'),
      checkOut: new Date('2026-12-17T12:40:00.000Z'),
      status: 'Late',
    },
  ]);

  // 5. Seed Leaves
  await Leave.insertMany([
    {
      employeeId: ali._id,
      leaveType: 'Casual',
      startDate: '2026-12-22',
      endDate: '2026-12-23',
      reason: 'Family commitment out of city',
      status: 'Pending',
    },
    {
      employeeId: sana._id,
      leaveType: 'Sick',
      startDate: '2026-12-21',
      endDate: '2026-12-21',
      reason: 'Dental appointment and recovery',
      status: 'Pending',
    },
    {
      employeeId: hamza._id,
      leaveType: 'Annual',
      startDate: '2026-12-28',
      endDate: '2026-12-31',
      reason: 'Planned year-end family travel',
      status: 'Approved',
      reviewedBy: hrUser._id,
      reviewedAt: new Date('2026-12-15T08:00:00.000Z'),
      reviewerComment: 'Approved, handover noted.',
    },
    {
      employeeId: ali._id,
      leaveType: 'Sick',
      startDate: '2026-11-12',
      endDate: '2026-11-12',
      reason: 'Fever and rest',
      status: 'Approved',
      reviewedBy: hrUser._id,
      reviewedAt: new Date('2026-11-12T06:00:00.000Z'),
      reviewerComment: 'Get well soon.',
    },
    {
      employeeId: bilal._id,
      leaveType: 'Casual',
      startDate: '2026-12-10',
      endDate: '2026-12-11',
      reason: 'Personal work',
      status: 'Rejected',
      reviewedBy: adminUser._id,
      reviewedAt: new Date('2026-12-09T09:00:00.000Z'),
      reviewerComment: 'Release deadline overlaps these dates.',
    },
  ]);

  console.log('[Seed] Seeded Admin (Muhammad Usama), HR Manager, Employee, 5 Departments, 6 Employees, Attendance & Leaves.');
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('[Seed Failed]', err);
  process.exit(1);
});
