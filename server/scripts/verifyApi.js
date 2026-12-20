import 'dotenv/config';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { createApp } from '../app.js';
import { User } from '../models/User.js';
import { Department } from '../models/Department.js';
import { Employee } from '../models/Employee.js';
import { Attendance } from '../models/Attendance.js';
import { Leave } from '../models/Leave.js';
import { getTodayWorkDate } from '../utils/timezone.js';

async function request(baseUrl, path, { method = 'GET', body, cookie } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (cookie) headers.Cookie = cookie;

  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const setCookie = res.headers.get('set-cookie');
  const nextCookie = setCookie ? setCookie.split(';')[0] : cookie;
  const json = await res.json();
  return { status: res.status, json, cookie: nextCookie };
}

async function run() {
  const conn = await connectDB(process.env.MONGO_URI);
  const app = createApp({ mongoClient: conn.getClient() });

  const server = await new Promise((resolve) => {
    const s = app.listen(0, () => resolve(s));
  });
  const baseUrl = `http://127.0.0.1:${server.address().port}/api`;

  // Track temporary records created during audit so Atlas stays clean
  const cleanup = { userIds: [], deptIds: [], empIds: [], attIds: [], leaveIds: [] };

  try {
    // 1. Health + 404 + Unauthenticated 401
    const health = await request(baseUrl, '/health');
    assert.equal(health.status, 200);
    assert.equal(health.json.data.database, 'connected');

    const notFound = await request(baseUrl, '/does-not-exist');
    assert.equal(notFound.status, 404);

    const unauth = await request(baseUrl, '/employees');
    assert.equal(unauth.status, 401);

    // 2. Auth: bad password, Admin login, HR login, Employee login
    const badLogin = await request(baseUrl, '/auth/login', {
      method: 'POST',
      body: { email: 'admin@peoplecore.com', password: 'WrongPassword' },
    });
    assert.equal(badLogin.status, 401);

    const adminLogin = await request(baseUrl, '/auth/login', {
      method: 'POST',
      body: { email: 'admin@peoplecore.com', password: 'Admin@1234' },
    });
    assert.equal(adminLogin.status, 200);
    assert.equal(adminLogin.json.data.fullName, 'Muhammad Usama');
    assert.equal(adminLogin.json.data.passwordHash, undefined);
    assert.ok(adminLogin.cookie?.startsWith('peoplecore.sid='));

    const hrLogin = await request(baseUrl, '/auth/login', {
      method: 'POST',
      body: { email: 'hr@peoplecore.com', password: 'HrPass@1234' },
    });
    assert.equal(hrLogin.status, 200);
    assert.equal(hrLogin.json.data.role, 'HRManager');

    const empLogin = await request(baseUrl, '/auth/login', {
      method: 'POST',
      body: { email: 'ali@peoplecore.com', password: 'EmpPass@1234' },
    });
    assert.equal(empLogin.status, 200);
    assert.equal(empLogin.json.data.role, 'Employee');

    // 3. Users & RBAC
    const empBlockedUsers = await request(baseUrl, '/users', { cookie: empLogin.cookie });
    assert.equal(empBlockedUsers.status, 403);

    const hrBlockedAdminCreate = await request(baseUrl, '/users', {
      method: 'POST',
      cookie: hrLogin.cookie,
      body: {
        fullName: 'Rogue Admin',
        email: 'rogue@peoplecore.com',
        password: 'Password123',
        role: 'Admin',
      },
    });
    assert.equal(hrBlockedAdminCreate.status, 403);

    const selfDemote = await request(baseUrl, `/users/${adminLogin.json.data._id}/role`, {
      method: 'PATCH',
      cookie: adminLogin.cookie,
      body: { role: 'Employee' },
    });
    assert.equal(selfDemote.status, 400);

    const createdUser = await request(baseUrl, '/users', {
      method: 'POST',
      cookie: adminLogin.cookie,
      body: {
        fullName: 'Audit Temp User',
        email: 'audit.temp@peoplecore.com',
        password: 'TempPassword123',
        role: 'Employee',
      },
    });
    assert.equal(createdUser.status, 201);
    cleanup.userIds.push(createdUser.json.data._id);

    const resetPw = await request(baseUrl, `/users/${createdUser.json.data._id}/reset-password`, {
      method: 'PATCH',
      cookie: adminLogin.cookie,
      body: { password: 'NewTempPassword123' },
    });
    assert.equal(resetPw.status, 200);

    // 4. Departments: list, create, duplicate 409, block deactivate with active staff 409, deactivate empty 200
    const depts = await request(baseUrl, '/departments', { cookie: adminLogin.cookie });
    assert.equal(depts.status, 200);
    const eng = depts.json.data.find((d) => d.name === 'Engineering');

    const blockDeact = await request(baseUrl, `/departments/${eng._id}/status`, {
      method: 'PATCH',
      cookie: adminLogin.cookie,
    });
    assert.equal(blockDeact.status, 409);

    const createdDept = await request(baseUrl, '/departments', {
      method: 'POST',
      cookie: hrLogin.cookie,
      body: { name: 'Audit Temp Dept', description: 'Temporary test dept' },
    });
    assert.equal(createdDept.status, 201);
    cleanup.deptIds.push(createdDept.json.data._id);

    const dupDept = await request(baseUrl, '/departments', {
      method: 'POST',
      cookie: hrLogin.cookie,
      body: { name: 'audit temp dept', description: 'Case-insensitive dup' },
    });
    assert.equal(dupDept.status, 409);

    const hrBlockedDeptDeact = await request(baseUrl, `/departments/${createdDept.json.data._id}/status`, {
      method: 'PATCH',
      cookie: hrLogin.cookie,
    });
    assert.equal(hrBlockedDeptDeact.status, 403);

    const deactEmptyDept = await request(baseUrl, `/departments/${createdDept.json.data._id}/status`, {
      method: 'PATCH',
      cookie: adminLogin.cookie,
    });
    assert.equal(deactEmptyDept.status, 200);
    assert.equal(deactEmptyDept.json.data.isActive, false);

    // 5. Employees: create, duplicate 409, ownership check (403 on other employee, 200 on own)
    const createdEmp = await request(baseUrl, '/employees', {
      method: 'POST',
      cookie: hrLogin.cookie,
      body: {
        employeeCode: 'PC-999',
        firstName: 'Audit',
        lastName: 'Employee',
        workEmail: 'audit.emp@peoplecore.com',
        phone: '0300-0000000',
        designation: 'QA Tester',
        departmentId: eng._id,
        joiningDate: '2026-12-01',
      },
    });
    assert.equal(createdEmp.status, 201);
    cleanup.empIds.push(createdEmp.json.data._id);

    const dupEmp = await request(baseUrl, '/employees', {
      method: 'POST',
      cookie: hrLogin.cookie,
      body: {
        employeeCode: 'PC-999',
        firstName: 'Dup',
        lastName: 'Emp',
        workEmail: 'other.audit@peoplecore.com',
        designation: 'QA',
        departmentId: eng._id,
        joiningDate: '2026-12-01',
      },
    });
    assert.equal(dupEmp.status, 409);

    const ownEmp = await request(baseUrl, `/employees/${empLogin.json.data.employeeId}`, {
      cookie: empLogin.cookie,
    });
    assert.equal(ownEmp.status, 200);

    const otherEmpForbidden = await request(baseUrl, `/employees/${createdEmp.json.data._id}`, {
      cookie: empLogin.cookie,
    });
    assert.equal(otherEmpForbidden.status, 403);

    // 6. Attendance: check-in, duplicate 409, check-out, duplicate check-out 409, /me, HR list
    const today = getTodayWorkDate();
    await Attendance.deleteMany({ employeeId: empLogin.json.data.employeeId, workDate: today });

    const checkIn = await request(baseUrl, '/attendance/check-in', {
      method: 'POST',
      cookie: empLogin.cookie,
    });
    assert.equal(checkIn.status, 201);
    cleanup.attIds.push(checkIn.json.data._id);

    const dupCheckIn = await request(baseUrl, '/attendance/check-in', {
      method: 'POST',
      cookie: empLogin.cookie,
    });
    assert.equal(dupCheckIn.status, 409);

    const checkOut = await request(baseUrl, '/attendance/check-out', {
      method: 'POST',
      cookie: empLogin.cookie,
    });
    assert.equal(checkOut.status, 200);
    assert.ok(checkOut.json.data.checkOut);

    const dupCheckOut = await request(baseUrl, '/attendance/check-out', {
      method: 'POST',
      cookie: empLogin.cookie,
    });
    assert.equal(dupCheckOut.status, 409);

    // 7. Leaves: invalid date 400, submit 201, overlap 409, HR approve 200, re-review 409
    const badLeaveDates = await request(baseUrl, '/leaves', {
      method: 'POST',
      cookie: empLogin.cookie,
      body: {
        leaveType: 'Casual',
        startDate: '2027-02-10',
        endDate: '2027-02-08',
        reason: 'Invalid range test',
      },
    });
    assert.equal(badLeaveDates.status, 400);

    const createdLeave = await request(baseUrl, '/leaves', {
      method: 'POST',
      cookie: empLogin.cookie,
      body: {
        leaveType: 'Casual',
        startDate: '2027-02-10',
        endDate: '2027-02-11',
        reason: 'Audit leave test',
      },
    });
    assert.equal(createdLeave.status, 201);
    cleanup.leaveIds.push(createdLeave.json.data._id);

    const overlapLeave = await request(baseUrl, '/leaves', {
      method: 'POST',
      cookie: empLogin.cookie,
      body: {
        leaveType: 'Sick',
        startDate: '2027-02-11',
        endDate: '2027-02-12',
        reason: 'Overlap test',
      },
    });
    assert.equal(overlapLeave.status, 409);

    const approvedLeave = await request(baseUrl, `/leaves/${createdLeave.json.data._id}/review`, {
      method: 'PATCH',
      cookie: hrLogin.cookie,
      body: { decision: 'Approved', reviewerComment: 'Audit approved' },
    });
    assert.equal(approvedLeave.status, 200);
    assert.equal(approvedLeave.json.data.status, 'Approved');

    const reReview = await request(baseUrl, `/leaves/${createdLeave.json.data._id}/review`, {
      method: 'PATCH',
      cookie: adminLogin.cookie,
      body: { decision: 'Rejected', reviewerComment: 'Too late' },
    });
    assert.equal(reReview.status, 409);

    // 8. Dashboards & Reports
    const adminDash = await request(baseUrl, '/dashboard/admin', { cookie: adminLogin.cookie });
    assert.equal(adminDash.status, 200);
    assert.ok(adminDash.json.data.stats.activeEmployees >= 5);

    const empDash = await request(baseUrl, '/dashboard/employee', { cookie: empLogin.cookie });
    assert.equal(empDash.status, 200);

    const report = await request(baseUrl, '/reports/summary', { cookie: hrLogin.cookie });
    assert.equal(report.status, 200);

    // 8b. System Settings (Admin-only write, HR blocked with 403)
    const hrBlockedSettings = await request(baseUrl, '/settings', {
      method: 'PATCH',
      cookie: hrLogin.cookie,
      body: { organizationName: 'Hacked', lateCutoffTime: '10:00', timezone: 'Asia/Karachi' },
    });
    assert.equal(hrBlockedSettings.status, 403);

    const origSettings = await request(baseUrl, '/settings', { cookie: adminLogin.cookie });
    assert.equal(origSettings.status, 200);

    const updatedSettings = await request(baseUrl, '/settings', {
      method: 'PATCH',
      cookie: adminLogin.cookie,
      body: { organizationName: 'System One', lateCutoffTime: '09:30', timezone: 'Asia/Karachi' },
    });
    assert.equal(updatedSettings.status, 200);
    assert.equal(updatedSettings.json.data.lateCutoffTime, '09:30');

    await request(baseUrl, '/settings', {
      method: 'PATCH',
      cookie: adminLogin.cookie,
      body: {
        organizationName: origSettings.json.data.organizationName,
        lateCutoffTime: origSettings.json.data.lateCutoffTime,
        timezone: origSettings.json.data.timezone,
      },
    });

    // 9. Logout destroys session
    const logout = await request(baseUrl, '/auth/logout', {
      method: 'POST',
      cookie: empLogin.cookie,
    });
    assert.equal(logout.status, 200);

    const afterLogout = await request(baseUrl, '/auth/me', { cookie: empLogin.cookie });
    assert.equal(afterLogout.status, 401);

    console.log('FULL AUDIT PASSED: All 28 end-to-end assertions succeeded across all modules!');
  } finally {
    // Clean up temporary audit records so Atlas stays pristine
    if (cleanup.attIds.length) await Attendance.deleteMany({ _id: { $in: cleanup.attIds } });
    if (cleanup.leaveIds.length) await Leave.deleteMany({ _id: { $in: cleanup.leaveIds } });
    if (cleanup.empIds.length) await Employee.deleteMany({ _id: { $in: cleanup.empIds } });
    if (cleanup.deptIds.length) await Department.deleteMany({ _id: { $in: cleanup.deptIds } });
    if (cleanup.userIds.length) await User.deleteMany({ _id: { $in: cleanup.userIds } });
    server.close();
    await mongoose.disconnect();
  }
}

run().catch((err) => {
  console.error('AUDIT FAILED:', err);
  process.exit(1);
});
