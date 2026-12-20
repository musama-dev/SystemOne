import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../api/client';
import { useAuth } from './AuthContext';

const ORG_TIMEZONE = 'Asia/Karachi';

export function getTodayWorkDate() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: ORG_TIMEZONE }).format(new Date());
}

export function formatTimeDisplay(isoOrTime) {
  if (!isoOrTime) return '—';
  if (/^\d{2}:\d{2}\s?(AM|PM)$/i.test(isoOrTime)) return isoOrTime;
  return new Date(isoOrTime).toLocaleTimeString('en-US', {
    timeZone: ORG_TIMEZONE,
    hour: '2-digit',
    minute: '2-digit',
  });
}

function getApiError(err, fallback = 'Request failed') {
  return new Error(err.response?.data?.message || fallback);
}

// Normalize populated Mongoose documents to clean, consistent shapes for pages
function normalizeEmployee(emp) {
  const deptObj = emp.departmentId && typeof emp.departmentId === 'object' ? emp.departmentId : null;
  return {
    ...emp,
    departmentId: deptObj ? deptObj._id : emp.departmentId,
    departmentName: deptObj ? deptObj.name : undefined,
  };
}

function normalizeAttendance(att) {
  const empObj = att.employeeId && typeof att.employeeId === 'object' ? att.employeeId : null;
  return {
    ...att,
    employeeId: empObj ? empObj._id : att.employeeId,
  };
}

function normalizeLeave(lv) {
  const empObj = lv.employeeId && typeof lv.employeeId === 'object' ? lv.employeeId : null;
  const reviewerObj = lv.reviewedBy && typeof lv.reviewedBy === 'object' ? lv.reviewedBy : null;
  return {
    ...lv,
    employeeId: empObj ? empObj._id : lv.employeeId,
    reviewedBy: reviewerObj ? reviewerObj.fullName : lv.reviewedBy,
    reviewedAt: lv.reviewedAt ? String(lv.reviewedAt).slice(0, 10) : null,
  };
}

const HRDataContext = createContext(null);

export function HRDataProvider({ children }) {
  const { user } = useAuth();

  const [departments, setDepartments] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [attendances, setAttendances] = useState([]);
  const [leaves, setLeaves] = useState([]);
  const [users, setUsers] = useState([]);
  const [settings, setSettings] = useState({
    organizationName: 'System One',
    lateCutoffTime: '09:15',
    timezone: 'Asia/Karachi',
  });
  const [dataLoading, setDataLoading] = useState(false);

  const loadData = useCallback(async () => {
    if (!user) {
      setDepartments([]);
      setEmployees([]);
      setAttendances([]);
      setLeaves([]);
      setUsers([]);
      return;
    }

    setDataLoading(true);
    try {
      if (user.role === 'Employee') {
        const requests = [
          api.get('/attendance/me'),
          api.get('/leaves/me'),
          api.get('/settings'),
        ];
        if (user.employeeId) {
          requests.push(api.get(`/employees/${user.employeeId}`));
        }
        const [attRes, leaveRes, settingsRes, empRes] = await Promise.all(requests);
        setAttendances(attRes.data.data.map(normalizeAttendance));
        setLeaves(leaveRes.data.data.map(normalizeLeave));
        setSettings(settingsRes.data.data);
        if (empRes) {
          const emp = normalizeEmployee(empRes.data.data);
          setEmployees([emp]);
          if (emp.departmentId && emp.departmentName) {
            setDepartments([{ _id: emp.departmentId, name: emp.departmentName, isActive: true }]);
          }
        }
      } else {
        const requests = [
          api.get('/departments'),
          api.get('/employees'),
          api.get('/attendance'),
          api.get('/leaves'),
          api.get('/settings'),
        ];
        if (user.role === 'Admin') {
          requests.push(api.get('/users'));
        }
        const [deptRes, empRes, attRes, leaveRes, settingsRes, userRes] =
          await Promise.all(requests);
        setDepartments(deptRes.data.data);
        setEmployees(empRes.data.data.map(normalizeEmployee));
        setAttendances(attRes.data.data.map(normalizeAttendance));
        setLeaves(leaveRes.data.data.map(normalizeLeave));
        setSettings(settingsRes.data.data);
        setUsers(userRes ? userRes.data.data : []);
      }
    } catch (err) {
      console.error('[HRData] Failed to load data:', err.response?.data?.message || err.message);
    } finally {
      setDataLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // --- Departments ---
  async function addDepartment({ name, description }) {
    try {
      const res = await api.post('/departments', { name, description });
      setDepartments((prev) => [res.data.data, ...prev]);
      return res.data.data;
    } catch (err) {
      throw getApiError(err, 'Failed to create department');
    }
  }

  async function updateDepartment(id, { name, description }) {
    try {
      const res = await api.patch(`/departments/${id}`, { name, description });
      setDepartments((prev) => prev.map((d) => (d._id === id ? { ...d, ...res.data.data } : d)));
    } catch (err) {
      throw getApiError(err, 'Failed to update department');
    }
  }

  async function toggleDepartmentStatus(id) {
    try {
      const res = await api.patch(`/departments/${id}/status`);
      setDepartments((prev) => prev.map((d) => (d._id === id ? { ...d, ...res.data.data } : d)));
    } catch (err) {
      throw getApiError(err, 'Failed to update department status');
    }
  }

  // --- Employees ---
  async function addEmployee(payload) {
    try {
      const res = await api.post('/employees', payload);
      const created = normalizeEmployee(res.data.data);
      setEmployees((prev) => [created, ...prev]);
      return created;
    } catch (err) {
      throw getApiError(err, 'Failed to create employee');
    }
  }

  async function updateEmployee(id, payload) {
    try {
      const res = await api.patch(`/employees/${id}`, payload);
      const updated = normalizeEmployee(res.data.data);
      setEmployees((prev) => prev.map((e) => (e._id === id ? updated : e)));
    } catch (err) {
      throw getApiError(err, 'Failed to update employee');
    }
  }

  async function toggleEmployeeStatus(id) {
    try {
      const res = await api.patch(`/employees/${id}/status`);
      setEmployees((prev) =>
        prev.map((e) =>
          e._id === id ? { ...e, employmentStatus: res.data.data.employmentStatus } : e
        )
      );
      if (user?.role === 'Admin') {
        const userRes = await api.get('/users');
        setUsers(userRes.data.data);
      }
    } catch (err) {
      throw getApiError(err, 'Failed to update employee status');
    }
  }

  // --- Attendance ---
  async function checkIn() {
    try {
      const res = await api.post('/attendance/check-in');
      const created = normalizeAttendance(res.data.data);
      setAttendances((prev) => [created, ...prev]);
      return created;
    } catch (err) {
      throw getApiError(err, 'Failed to check in');
    }
  }

  async function checkOut() {
    try {
      const res = await api.post('/attendance/check-out');
      const updated = normalizeAttendance(res.data.data);
      setAttendances((prev) => prev.map((a) => (a._id === updated._id ? updated : a)));
      return updated;
    } catch (err) {
      throw getApiError(err, 'Failed to check out');
    }
  }

  // --- Leaves ---
  async function submitLeave({ leaveType, startDate, endDate, reason }) {
    try {
      const res = await api.post('/leaves', { leaveType, startDate, endDate, reason });
      const created = normalizeLeave(res.data.data);
      setLeaves((prev) => [created, ...prev]);
      return created;
    } catch (err) {
      throw getApiError(err, 'Failed to submit leave request');
    }
  }

  async function reviewLeave({ leaveId, decision, reviewerComment }) {
    try {
      const res = await api.patch(`/leaves/${leaveId}/review`, { decision, reviewerComment });
      const updated = normalizeLeave(res.data.data);
      setLeaves((prev) => prev.map((lv) => (lv._id === leaveId ? updated : lv)));
    } catch (err) {
      throw getApiError(err, 'Failed to review leave request');
    }
  }

  // --- Users (Admin) ---
  async function addUser({ fullName, email, password, role, employeeId }) {
    try {
      await api.post('/users', {
        fullName,
        email,
        password,
        role,
        employeeId: employeeId || null,
      });
      await loadData();
    } catch (err) {
      throw getApiError(err, 'Failed to create user account');
    }
  }

  async function updateUserRole(userId, newRole) {
    try {
      const res = await api.patch(`/users/${userId}/role`, { role: newRole });
      setUsers((prev) => prev.map((u) => (u._id === userId ? { ...u, role: res.data.data.role } : u)));
    } catch (err) {
      throw getApiError(err, 'Failed to update role');
    }
  }

  async function toggleUserStatus(userId) {
    try {
      const res = await api.patch(`/users/${userId}/status`);
      setUsers((prev) =>
        prev.map((u) => (u._id === userId ? { ...u, isActive: res.data.data.isActive } : u))
      );
    } catch (err) {
      throw getApiError(err, 'Failed to update user status');
    }
  }

  async function resetUserPassword(userId, password) {
    try {
      await api.patch(`/users/${userId}/reset-password`, { password });
    } catch (err) {
      throw getApiError(err, 'Failed to reset password');
    }
  }

  async function updateSettings(payload) {
    try {
      const res = await api.patch('/settings', payload);
      setSettings(res.data.data);
      return res.data.data;
    } catch (err) {
      throw getApiError(err, 'Failed to update system settings');
    }
  }

  return (
    <HRDataContext.Provider
      value={{
        departments,
        employees,
        attendances,
        leaves,
        users,
        settings,
        dataLoading,
        refreshData: loadData,
        addDepartment,
        updateDepartment,
        toggleDepartmentStatus,
        addEmployee,
        updateEmployee,
        toggleEmployeeStatus,
        checkIn,
        checkOut,
        submitLeave,
        reviewLeave,
        addUser,
        updateUserRole,
        toggleUserStatus,
        resetUserPassword,
        updateSettings,
      }}
    >
      {children}
    </HRDataContext.Provider>
  );
}

export function useHRData() {
  const ctx = useContext(HRDataContext);
  if (!ctx) throw new Error('useHRData must be used inside HRDataProvider');
  return ctx;
}
