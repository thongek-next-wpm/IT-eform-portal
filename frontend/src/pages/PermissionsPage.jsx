import React, { useState, useEffect, useMemo } from 'react';
import {
  Users,
  UserPlus,
  ShieldCheck,
  Search,
  Filter,
  KeyRound,
  UserCheck,
  UserX,
  Edit3,
  CheckCircle2,
  AlertTriangle,
  Building2,
  Mail,
  Phone,
  Briefcase,
  Lock,
  RefreshCw,
  X,
  ChevronDown,
  Info,
} from 'lucide-react';
import { DEPARTMENTS, USER_ROLES, HOSPITAL_INFO } from '../data/masterData';
import ConfirmDialog from '../components/common/ConfirmDialog';
import { useLanguage } from '../i18n/LanguageContext';
import {
  fetchEmployeesApi,
  createEmployeeApi,
  updateEmployeeApi,
  resetEmployeePasswordApi,
} from '../utils/api';

function formatAutoUsername(firstNameEn = '', lastNameEn = '') {
  const fn = String(firstNameEn || '').trim().replace(/[^A-Za-z0-9]/g, '');
  const ln = String(lastNameEn || '').trim().replace(/[^A-Za-z0-9]/g, '');
  if (!fn) return '';
  const formattedFn = fn.charAt(0).toUpperCase() + fn.slice(1).toLowerCase();
  const lastInitial = ln ? ln.charAt(0).toUpperCase() : '';
  return lastInitial ? `${formattedFn}.${lastInitial}` : formattedFn;
}

const ROLE_DETAILS = {
  REQUESTER: {
    label: 'พนักงานทั่วไป',
    shortLabel: 'พนักงานทั่วไป',
    badgeColor: 'bg-blue-50 text-blue-700 border-blue-200',
    description: 'ยื่นแบบฟอร์มคำขอไอที 8 ฉบับ, ตรวจสอบสถานะคำขอตนเอง, เซ็นรับมอบงานและทรัพย์สิน',
  },
  DEPT_HEAD: {
    label: 'หัวหน้าแผนก',
    shortLabel: 'หัวหน้าแผนก',
    badgeColor: 'bg-amber-50 text-amber-700 border-amber-200',
    description: 'อนุมัติขั้นต้นระดับแผนก, รับรองการขอ User / Password / สิทธิ์เข้าถึงข้อมูล, ลงนามดิจิทัล',
  },
  HR: {
    label: 'ฝ่ายทรัพยากรบุคคล (HR)',
    shortLabel: 'ฝ่ายบุคคล (HR)',
    badgeColor: 'bg-pink-50 text-pink-700 border-pink-200',
    description: 'จัดการข้อมูลพนักงาน แผนก ระงับ/เปิดบัญชี รีเซ็ตรหัสผ่านชั่วคราว และนำเข้ารายชื่อบุคลากร',
  },
  AUDIT: {
    label: 'ผู้ตรวจสอบ (Audit)',
    shortLabel: 'ผู้ตรวจสอบ (Audit)',
    badgeColor: 'bg-teal-50 text-teal-700 border-teal-200',
    description: 'ผู้ตรวจสอบภายใน ตรวจสอบคำขอ ประวัติการใช้งาน และรายงานสรุป (ดูข้อมูลอย่างเดียว)',
  },
  IT_OFFICER: {
    label: 'เจ้าหน้าที่ไอที',
    shortLabel: 'เจ้าหน้าที่ไอที',
    badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    description: 'ตรวจสอบทางเทคนิค, กำหนดสิทธิ์, ซ่อมบำรุง, ตรวจ PM, ทำลายสื่อ, ปิดงาน Helpdesk',
  },
  IT_HEAD: {
    label: 'หัวหน้าฝ่ายไอที',
    shortLabel: 'หัวหน้าฝ่ายไอที',
    badgeColor: 'bg-cyan-50 text-cyan-700 border-cyan-200',
    description: 'กำกับดูแลทีมไอที อนุมัติคำขอด้านสารสนเทศ และตรวจสอบรายงาน',
  },
  IT_MANAGER: {
    label: 'ผู้จัดการฝ่ายไอที',
    shortLabel: 'ผู้จัดการฝ่ายไอที',
    badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    description: 'ผู้จัดการฝ่ายไอที กำกับดูแลและอนุมัติงานสารสนเทศ',
  },
  EXECUTIVE: {
    label: 'ผู้บริหาร',
    shortLabel: 'ผู้บริหาร',
    badgeColor: 'bg-purple-50 text-purple-700 border-purple-200',
    description: 'อนุมัติงบจัดซื้อ, อนุมัติทำลายสื่อ, เข้าถึงรายงาน Audit Tracker, จัดการสิทธิ์ระบบ',
  },
  ADMIN: {
    label: 'ผู้ดูแลระบบ',
    shortLabel: 'ผู้ดูแลระบบ',
    badgeColor: 'bg-rose-50 text-rose-700 border-rose-200',
    description: 'สิทธิ์สูงสุดระดับผู้ดูแลระบบ: สิทธิ์ครอบคลุมเทียบเท่า IT_Manager และควบคุมจัดการระบบทั้งหมด',
  },
};

export default function PermissionsPage({ currentUser, onShowToast }) {
  const { t, isEn } = useLanguage();
  const isHrUser = String(currentUser?.role || currentUser?.roleCode || '').toUpperCase() === 'HR';
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDept, setSelectedDept] = useState('ALL');
  const [selectedRole, setSelectedRole] = useState('ALL');
  const [selectedStatus, setSelectedStatus] = useState('ALL');

  // Modals state
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [resetTempPassword, setResetTempPassword] = useState('Imh@2569');
  const [statusConfirmTarget, setStatusConfirmTarget] = useState(null);

  // Form states for Edit Modal
  const [editForm, setEditForm] = useState({
    roleCode: 'REQUESTER',
    department: '',
    position: '',
    isActive: true,
  });

  // Form states for Add Modal
  const [addForm, setAddForm] = useState({
    empCode: '',
    username: '',
    title: 'นาย',
    firstNameTh: '',
    lastNameTh: '',
    nickname: '',
    firstNameEn: '',
    lastNameEn: '',
    position: '',
    department: 'แผนกสิ่งแวดล้อม',
    phone: '',
    email: '',
    roleCode: 'REQUESTER',
    password: '',
  });

  const loadEmployees = async () => {
    setLoading(true);
    try {
      const data = await fetchEmployeesApi();
      setEmployees(data || []);
    } catch (err) {
      console.error('Failed to load employees:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEmployees();
  }, []);

  // Filtered employees list
  const filteredEmployees = useMemo(() => {
    return employees.filter((emp) => {
      // Search text
      if (searchTerm.trim()) {
        const q = searchTerm.toLowerCase();
        const matchCode = emp.empId?.toLowerCase().includes(q) || emp.empCode?.toLowerCase().includes(q);
        const matchName =
          emp.firstNameTh?.toLowerCase().includes(q) ||
          emp.lastNameTh?.toLowerCase().includes(q) ||
          emp.fullNameTh?.toLowerCase().includes(q) ||
          emp.nickname?.toLowerCase().includes(q);
        const matchEmail = emp.email?.toLowerCase().includes(q);
        const matchPos = emp.position?.toLowerCase().includes(q);
        if (!matchCode && !matchName && !matchEmail && !matchPos) return false;
      }

      // Department filter
      if (selectedDept !== 'ALL') {
        if (emp.department !== selectedDept) return false;
      }

      // Role filter
      if (selectedRole !== 'ALL') {
        const empRole = emp.role || emp.roleCode;
        if (empRole !== selectedRole) return false;
      }

      // Status filter
      if (selectedStatus !== 'ALL') {
        const activeBool = selectedStatus === 'ACTIVE';
        if (Boolean(emp.isActive) !== activeBool) return false;
      }

      return true;
    });
  }, [employees, searchTerm, selectedDept, selectedRole, selectedStatus]);

  // Statistics
  const stats = useMemo(() => {
    const total = employees.length;
    const requesters = employees.filter((e) => (e.role || e.roleCode) === 'REQUESTER').length;
    const deptHeads = employees.filter((e) => (e.role || e.roleCode) === 'DEPT_HEAD').length;
    const itStaff = employees.filter((e) => (e.role || e.roleCode) === 'IT_OFFICER').length;
    const itManagers = employees.filter((e) => (e.role || e.roleCode) === 'IT_MANAGER').length;
    const activeCount = employees.filter((e) => e.isActive !== false).length;
    return { total, requesters, deptHeads, itStaff, itManagers, activeCount };
  }, [employees]);

  // Open Edit Modal
  const handleOpenEdit = (emp) => {
    setSelectedEmployee(emp);
    setEditForm({
      roleCode: emp.role || emp.roleCode || 'REQUESTER',
      department: emp.department || DEPARTMENTS[0],
      position: emp.position || '',
      isActive: emp.isActive !== false,
    });
    setIsEditModalOpen(true);
  };

  // Submit Edit
  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!selectedEmployee) return;

    setSubmitting(true);
    try {
      const res = await updateEmployeeApi(selectedEmployee.id || selectedEmployee.empId, {
        roleCode: editForm.roleCode,
        department: editForm.department,
        position: editForm.position,
        isActive: editForm.isActive,
      });

      if (res) {
        if (onShowToast) onShowToast(`อัปเดตสิทธิ์ของ ${selectedEmployee.firstNameTh} สำเร็จ`);
        setIsEditModalOpen(false);
        loadEmployees();
      } else {
        if (onShowToast) onShowToast(res?.error || 'เกิดข้อผิดพลาดในการบันทึกข้อมูล', 'error');
      }
    } catch (err) {
      if (onShowToast) onShowToast(`บันทึกไม่สำเร็จ: ${err.message}`, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  // Toggle Active / Inactive
  const handleToggleStatus = (emp) => {
    setStatusConfirmTarget(emp);
  };

  const handleExecuteToggleStatus = async () => {
    if (!statusConfirmTarget) return;
    const emp = statusConfirmTarget;
    const nextStatus = !emp.isActive;
    const nextAccountStatus = nextStatus ? 'ACTIVE' : (isHrUser ? 'RESIGNED' : 'SUSPENDED');
    const actionText = isHrUser
      ? (nextStatus ? 'ตั้งสถานะทำงานอยู่ให้' : 'ตั้งสถานะลาออกแล้วให้')
      : (nextStatus ? 'เปิดใช้งาน' : 'ระงับการใช้งาน');

    try {
      const res = await updateEmployeeApi(emp.id || emp.empId, {
        isActive: nextStatus,
        accountStatus: nextAccountStatus,
      });
      if (res) {
        if (onShowToast) onShowToast(`${actionText}บัญชี ${emp.empId} เรียบร้อยแล้ว`);
        loadEmployees();
      } else {
        if (onShowToast) onShowToast(res?.error || 'เกิดข้อผิดพลาดในการเปลี่ยนสถานะ', 'error');
      }
    } catch (err) {
      if (onShowToast) onShowToast(`เปลี่ยนสถานะไม่สำเร็จ: ${err.message}`, 'error');
    } finally {
      setStatusConfirmTarget(null);
    }
  };

  // Open Reset Password Modal
  const handleOpenResetPassword = (emp) => {
    setSelectedEmployee(emp);
    setResetTempPassword('Imh@2569');
    setIsResetModalOpen(true);
  };

  // Confirm Reset Password
  const handleConfirmResetPassword = async () => {
    if (!selectedEmployee) return;
    const tempPw = resetTempPassword.trim();
    if (tempPw.length < 6) {
      if (onShowToast) onShowToast('รหัสผ่านชั่วคราวต้องมีอย่างน้อย 6 ตัวอักษร', 'error');
      return;
    }
    setSubmitting(true);
    try {
      const res = await resetEmployeePasswordApi(selectedEmployee.id || selectedEmployee.empId, tempPw);
      if (res) {
        if (onShowToast) {
          onShowToast(
            `รีเซ็ตรหัสผ่านของ ${selectedEmployee.empId} เป็น "${tempPw}" แล้ว (ผู้ใช้ต้องตั้งรหัสใหม่เมื่อเข้าสู่ระบบ)`
          );
        }
        setIsResetModalOpen(false);
        loadEmployees();
      } else {
        if (onShowToast) onShowToast(res?.error || 'รีเซ็ตรหัสผ่านไม่สำเร็จ', 'error');
      }
    } catch (err) {
      if (onShowToast) onShowToast(`เกิดข้อผิดพลาด: ${err.message}`, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  // Submit Add Employee
  const handleSaveAdd = async (e) => {
    e.preventDefault();
    if (!addForm.empCode.trim() || !addForm.firstNameTh.trim() || !addForm.lastNameTh.trim()) {
      if (onShowToast) onShowToast('กรุณากรอกรหัสพนักงาน ชื่อ และนามสกุลภาษาไทยให้ครบถ้วน', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const res = await createEmployeeApi({
        empCode: addForm.empCode.trim().toUpperCase(),
        username: addForm.username.trim() || undefined,
        title: addForm.title,
        firstNameTh: addForm.firstNameTh.trim(),
        lastNameTh: addForm.lastNameTh.trim(),
        nickname: addForm.nickname.trim(),
        firstNameEn: addForm.firstNameEn.trim(),
        lastNameEn: addForm.lastNameEn.trim(),
        position: addForm.position.trim(),
        department: addForm.department,
        email: addForm.email.trim(),
        phone: addForm.phone.trim(),
        roleCode: addForm.roleCode,
        password: addForm.password.trim() || 'Imh@2569',
        isActive: true,
      });

      if (res) {
        if (onShowToast) {
          onShowToast(
            `เพิ่มพนักงาน ${addForm.empCode} สำเร็จ (ผู้ใช้ต้องตั้งรหัสผ่านใหม่เมื่อเข้าสู่ระบบครั้งแรก)`
          );
        }
        setIsAddModalOpen(false);
        setAddForm({
          empCode: '',
          username: '',
          title: 'นาย',
          firstNameTh: '',
          lastNameTh: '',
          nickname: '',
          firstNameEn: '',
          lastNameEn: '',
          position: '',
          department: 'แผนกสิ่งแวดล้อม',
          phone: '',
          email: '',
          roleCode: 'REQUESTER',
          password: '',
        });
        loadEmployees();
      } else {
        if (onShowToast) onShowToast(res?.error || 'บันทึกพนักงานใหม่ไม่สำเร็จ', 'error');
      }
    } catch (err) {
      if (onShowToast) onShowToast(`เกิดข้อผิดพลาด: ${err.message}`, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="font-mono text-xs font-bold text-purple-800 bg-purple-100 px-2.5 py-0.5 rounded-full border border-purple-200 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-purple-700" />
              <span>ITGC-01 Security & SoD</span>
            </span>
            <span className="text-xs text-slate-500 font-medium">{t('common.itDept')}</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Users className="w-6 h-6 text-purple-700" />
            <span>
              {isHrUser
                ? t('permissions.titleHr')
                : t('permissions.title')}
            </span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            {isEn
              ? isHrUser
                ? 'Add new employees and manage employment status (Active / Resigned).'
                : 'Manage system access, Segregation of Duties (SoD) roles, and employee account status.'
              : isHrUser
              ? 'เพิ่มรายชื่อพนักงานใหม่ และตั้งค่าสถานะการทำงาน (ทำงานอยู่ / ลาออกแล้ว)'
              : 'ควบคุมการเข้าถึงระบบ การจัดบทบาทหน้าที่ (Segregation of Duties) และการระงับสิทธิ์บัญชีพนักงาน'}
          </p>
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          <button
            onClick={loadEmployees}
            title={t('common.refresh')}
            className="p-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 transition-colors shrink-0"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-purple-700 text-white hover:bg-purple-800 shadow-xs transition-colors"
          >
            <UserPlus className="w-4 h-4" />
            <span>{t('permissions.addUser')}</span>
          </button>
        </div>
      </div>

      {/* 2. KPI Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-medium">{isEn ? 'Total Users' : 'ผู้ใช้งานทั้งหมด'}</span>
            <Users className="w-4 h-4 text-slate-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900">{stats.total}</span>
            <span className="text-[11px] text-emerald-600 font-medium">
              {isEn ? `Active ${stats.activeCount}` : `เปิดใช้งาน ${stats.activeCount}`}
            </span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-medium">{t('roles.REQUESTER')}</span>
            <span className="w-2.5 h-2.5 rounded-full bg-blue-500"></span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-blue-700">{stats.requesters}</span>
            <span className="text-[11px] text-slate-400">{isEn ? 'Submit requests' : 'ยื่นคำขอรับบริการ'}</span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-medium">{t('roles.DEPT_HEAD')}</span>
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-amber-700">{stats.deptHeads}</span>
            <span className="text-[11px] text-slate-400">{isEn ? 'Dept approvals' : 'อนุมัติระดับแผนก'}</span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-medium">{isEn ? 'IT & Executives' : 'ฝ่ายไอที & ผู้บริหาร (IT/Exec)'}</span>
            <span className="w-2.5 h-2.5 rounded-full bg-purple-500"></span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-purple-700">{stats.itStaff + stats.itManagers}</span>
            <span className="text-[11px] text-slate-400">{isEn ? 'Operations & Exec' : 'ปฏิบัติการ & บริหาร'}</span>
          </div>
        </div>
      </div>

      {/* 3. Search and Filters Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
          {/* Search Box */}
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="ค้นหารหัสพนักงาน, ชื่อ, อีเมล..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
            />
          </div>

          {/* Department Filter */}
          <div>
            <select
              value={selectedDept}
              onChange={(e) => setSelectedDept(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 bg-white"
            >
              <option value="ALL">แผนกทั้งหมด (11 แผนก)</option>
              {DEPARTMENTS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          {/* Role Filter */}
          <div>
            <select
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 bg-white"
            >
              <option value="ALL">ทุกบทบาท (6 บทบาท)</option>
              {USER_ROLES.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 bg-white"
            >
              <option value="ALL">สถานะทั้งหมด</option>
              <option value="ACTIVE">ใช้งานอยู่ (Active)</option>
              <option value="INACTIVE">ระงับสิทธิ์ (Inactive)</option>
            </select>
          </div>
        </div>

        {(searchTerm || selectedDept !== 'ALL' || selectedRole !== 'ALL' || selectedStatus !== 'ALL') && (
          <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100">
            <span>
              พบผลลัพธ์ <strong>{filteredEmployees.length}</strong> จากทั้งหมด {employees.length} รายการ
            </span>
            <button
              onClick={() => {
                setSearchTerm('');
                setSelectedDept('ALL');
                setSelectedRole('ALL');
                setSelectedStatus('ALL');
              }}
              className="text-purple-700 hover:underline font-semibold"
            >
              ล้างตัวกรองทั้งหมด
            </button>
          </div>
        )}
      </div>

      {/* 4. User Directory Table & Mobile Card View */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        {/* Mobile Card View (md:hidden) */}
        <div className="md:hidden divide-y divide-slate-100">
          {loading ? (
            <div className="py-12 text-center text-slate-400 text-xs">
              <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-purple-600" />
              <span>กำลังโหลดรายชื่อพนักงาน...</span>
            </div>
          ) : filteredEmployees.length === 0 ? (
            <div className="py-12 text-center text-slate-400 text-xs">
              <Users className="w-8 h-8 mx-auto mb-2 text-slate-300" />
              <span>ไม่พบข้อมูลพนักงานที่ตรงกับเงื่อนไขการค้นหา</span>
            </div>
          ) : (
            filteredEmployees.map((emp) => {
              const roleCode = emp.role || emp.roleCode || 'REQUESTER';
              const roleMeta = ROLE_DETAILS[roleCode] || ROLE_DETAILS.REQUESTER;
              const isActive = emp.isActive !== false;

              return (
                <div key={emp.empId || emp.id} className="p-4 space-y-3 hover:bg-slate-50/70 transition-colors">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <div className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs shrink-0 ${
                        roleCode === 'IT_MANAGER'
                          ? 'bg-purple-100 text-purple-800 border border-purple-200'
                          : roleCode === 'IT_OFFICER'
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                          : roleCode === 'DEPT_HEAD'
                          ? 'bg-amber-100 text-amber-800 border border-amber-200'
                          : 'bg-blue-100 text-blue-800 border border-blue-200'
                      }`}>
                        {emp.firstNameTh ? emp.firstNameTh[0] : 'U'}
                      </div>
                      <div>
                        <div className="font-bold text-slate-900 text-xs flex items-center gap-1.5 flex-wrap">
                          <span>{emp.title || ''}{emp.firstNameTh} {emp.lastNameTh}</span>
                          {emp.nickname && (
                            <span className="text-[11px] text-slate-400 font-normal">({emp.nickname})</span>
                          )}
                        </div>
                        <span className="font-mono text-[11px] text-slate-500 font-semibold">{emp.empId || emp.empCode}</span>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-1 shrink-0">
                      {emp.mustChangePassword && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                          <KeyRound className="w-3 h-3" />
                          <span>รอตั้งรหัสใหม่</span>
                        </span>
                      )}
                      {isActive ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-600"></span>
                          <span>เปิดใช้งาน</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                          <span className="w-1.5 h-1.5 rounded-full bg-rose-600"></span>
                          <span>ระงับสิทธิ์</span>
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs pt-1">
                    <div className="space-y-0.5">
                      <span className="text-[10px] text-slate-400 block">ตำแหน่ง & แผนก</span>
                      <div className="font-medium text-slate-800 text-[11px] truncate">{emp.position || '-'}</div>
                      <div className="text-[10px] text-slate-500 flex items-center gap-1 truncate">
                        <Building2 className="w-3 h-3 text-slate-400 shrink-0" />
                        <span>{emp.department || '-'}</span>
                      </div>
                    </div>
                    <div className="space-y-0.5">
                      <span className="text-[10px] text-slate-400 block">บทบาทสิทธิ์ (Role)</span>
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold border ${roleMeta.badgeColor}`}>
                        <ShieldCheck className="w-3 h-3" />
                        <span className="truncate">{roleMeta.label}</span>
                      </span>
                    </div>
                  </div>

                  {(emp.email || emp.phone) && (
                    <div className="text-[11px] text-slate-500 flex flex-wrap gap-x-3 gap-y-1 pt-1 border-t border-slate-100">
                      {emp.email && (
                        <div className="flex items-center gap-1">
                          <Mail className="w-3 h-3 text-slate-400 shrink-0" />
                          <span className="font-mono text-[10px]">{emp.email}</span>
                        </div>
                      )}
                      {emp.phone && (
                        <div className="flex items-center gap-1">
                          <Phone className="w-3 h-3 text-slate-400 shrink-0" />
                          <span className="text-[10px]">{emp.phone}</span>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-end gap-2">
                    <button
                      onClick={() => handleOpenEdit(emp)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-purple-50 text-purple-700 hover:bg-purple-100 transition-colors"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>ปรับสิทธิ์</span>
                    </button>

                    <button
                      onClick={() => handleToggleStatus(emp)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${
                        isActive
                          ? 'border-rose-200 text-rose-700 hover:bg-rose-50'
                          : 'border-emerald-200 text-emerald-700 hover:bg-emerald-50'
                      }`}
                    >
                      {isActive ? <UserX className="w-3.5 h-3.5" /> : <UserCheck className="w-3.5 h-3.5" />}
                      <span>{isActive ? 'ระงับสิทธิ์' : 'เปิดสิทธิ์'}</span>
                    </button>

                    <button
                      onClick={() => handleOpenResetPassword(emp)}
                      className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 transition-colors"
                      title="รีเซ็ตรหัสผ่านชั่วคราว (ผู้ใช้ต้องตั้งใหม่เมื่อเข้าระบบ)"
                    >
                      <KeyRound className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Desktop Table View (hidden md:block) */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">พนักงาน</th>
                <th className="py-3 px-4">ตำแหน่ง & แผนก</th>
                <th className="py-3 px-4">บทบาท (Role)</th>
                <th className="py-3 px-4">ข้อมูลติดต่อ</th>
                <th className="py-3 px-4 text-center">สถานะ</th>
                <th className="py-3 px-4 text-right">{isHrUser ? 'จัดการสถานะ' : 'จัดการสิทธิ์'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-purple-600" />
                    <span>กำลังโหลดรายชื่อพนักงาน...</span>
                  </td>
                </tr>
              ) : filteredEmployees.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    <Users className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                    <span>ไม่พบข้อมูลพนักงานที่ตรงกับเงื่อนไขการค้นหา</span>
                  </td>
                </tr>
              ) : (
                filteredEmployees.map((emp) => {
                  const roleCode = emp.role || emp.roleCode || 'REQUESTER';
                  const roleMeta = ROLE_DETAILS[roleCode] || ROLE_DETAILS.REQUESTER;
                  const isActive = emp.isActive !== false;

                  return (
                    <tr key={emp.empId || emp.id} className="hover:bg-slate-50/70 transition-colors">
                      {/* Name & Avatar */}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs shrink-0 ${
                            roleCode === 'IT_MANAGER'
                              ? 'bg-purple-100 text-purple-800 border border-purple-200'
                              : roleCode === 'IT_OFFICER'
                              ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                              : roleCode === 'DEPT_HEAD'
                              ? 'bg-amber-100 text-amber-800 border border-amber-200'
                              : 'bg-blue-100 text-blue-800 border border-blue-200'
                          }`}>
                            {emp.firstNameTh ? emp.firstNameTh[0] : 'U'}
                          </div>
                          <div>
                            <div className="font-bold text-slate-900 flex items-center gap-1.5">
                              <span>{emp.title || ''}{emp.firstNameTh} {emp.lastNameTh}</span>
                              {emp.nickname && (
                                <span className="text-[11px] text-slate-400 font-normal">({emp.nickname})</span>
                              )}
                            </div>
                            <span className="font-mono text-[11px] text-slate-500 font-semibold">{emp.empId || emp.empCode}</span>
                          </div>
                        </div>
                      </td>

                      {/* Position & Department */}
                      <td className="py-3 px-4">
                        <div className="font-medium text-slate-800">{emp.position || '-'}</div>
                        <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                          <Building2 className="w-3 h-3 text-slate-400 shrink-0" />
                          <span>{emp.department || '-'}</span>
                        </div>
                      </td>

                      {/* Role Badge */}
                      <td className="py-3 px-4">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-bold border ${roleMeta.badgeColor}`}>
                          <ShieldCheck className="w-3 h-3" />
                          <span>{roleMeta.label}</span>
                        </span>
                      </td>

                      {/* Contact Info */}
                      <td className="py-3 px-4">
                        {emp.email && (
                          <div className="text-[11px] text-slate-600 flex items-center gap-1">
                            <Mail className="w-3 h-3 text-slate-400 shrink-0" />
                            <span className="font-mono">{emp.email}</span>
                          </div>
                        )}
                        {emp.phone && (
                          <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                            <Phone className="w-3 h-3 text-slate-400 shrink-0" />
                            <span>{emp.phone}</span>
                          </div>
                        )}
                      </td>

                      {/* Status */}
                      <td className="py-3 px-4 text-center">
                        {emp.mustChangePassword && (
                          <div className="mb-1">
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                              <KeyRound className="w-3 h-3" />
                              <span>รอตั้งรหัสใหม่</span>
                            </span>
                          </div>
                        )}
                        {isActive ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-600"></span>
                            <span>{isHrUser ? 'ทำงานอยู่' : 'เปิดใช้งาน'}</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                            <span className="w-1.5 h-1.5 rounded-full bg-rose-600"></span>
                            <span>{emp.accountStatus === 'RESIGNED' || isHrUser ? 'ลาออกแล้ว' : 'ระงับสิทธิ์'}</span>
                          </span>
                        )}
                      </td>

                      {/* Action Buttons */}
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          {!isHrUser && (
                            <button
                              onClick={() => handleOpenEdit(emp)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-purple-50 text-purple-700 hover:bg-purple-100 transition-colors"
                              title="แก้ไขบทบาทและแผนก"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                              <span>ปรับสิทธิ์</span>
                            </button>
                          )}

                          {isHrUser ? (
                            <select
                              aria-label={`จัดการสถานะ ${emp.empId}`}
                              value={isActive ? 'ACTIVE' : 'RESIGNED'}
                              onChange={(e) => {
                                const nextActive = e.target.value === 'ACTIVE';
                                if (nextActive !== isActive) {
                                  handleToggleStatus(emp);
                                }
                              }}
                              className={`px-2.5 py-1 rounded-lg text-xs font-semibold border cursor-pointer focus:outline-none focus:ring-2 transition-colors ${
                                isActive
                                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 focus:ring-emerald-400'
                                  : 'border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 focus:ring-rose-400'
                              }`}
                            >
                              <option value="ACTIVE">ทำงานอยู่</option>
                              <option value="RESIGNED">ลาออกแล้ว</option>
                            </select>
                          ) : (
                            <button
                              onClick={() => handleToggleStatus(emp)}
                              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors ${
                                isActive
                                  ? 'border-rose-200 text-rose-700 hover:bg-rose-50'
                                  : 'border-emerald-200 text-emerald-700 hover:bg-emerald-50'
                              }`}
                              title={isActive ? 'ระงับการใช้งานบัญชี' : 'เปิดใช้งานบัญชี'}
                            >
                              {isActive ? <UserX className="w-3.5 h-3.5" /> : <UserCheck className="w-3.5 h-3.5" />}
                            </button>
                          )}

                          {!isHrUser && (
                            <button
                              onClick={() => handleOpenResetPassword(emp)}
                              className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 transition-colors"
                              title="รีเซ็ตรหัสผ่านชั่วคราว (ผู้ใช้ต้องตั้งใหม่เมื่อเข้าระบบ)"
                            >
                              <KeyRound className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 5. ITGC SoD Architecture Guide Card */}
      {!isHrUser && (
      <>
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs text-slate-600 space-y-2">
        <div className="flex items-center gap-2 font-bold text-slate-800">
          <Info className="w-4 h-4 text-emerald-700" />
          <span>มาตรฐานการควบคุมสิทธิ์ผู้ใช้งาน (ITGC-01 Hospital Standard 2569)</span>
        </div>
        <p className="leading-relaxed">
          ระบบโรงพยาบาลใช้นโยบาย <strong>Least Privilege</strong> และ <strong>Segregation of Duties (SoD)</strong>:
          ผู้ยื่นคำขอ (Requester) จะไม่สามารถอนุมัติคำขอของตนเองได้, หัวหน้าแผนก (Dept Head) อนุมัติได้เฉพาะสังกัดของตน,
          เจ้าหน้าที่ไอที (IT Staff) เป็นผู้ปฏิบัติการเชิงเทคนิค, และผู้มีอำนาจอนุมัติงบประมาณ (Executive) จะลงนามขั้นสุดท้ายสำหรับรายการที่มีงบประมาณหรือการทำลายข้อมูล
        </p>
      </div>

      {/* 6. ตารางเมทริกซ์สิทธิ์การใช้งาน (Role & Permission Matrix) */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-700" />
            <h3 className="font-bold text-slate-800 text-xs sm:text-sm">
              ตารางเมทริกซ์สิทธิ์การใช้งาน (Role & Permission Matrix - ITGC-01)
            </h3>
          </div>
          <span className="text-[11px] text-slate-400 font-mono">7 บทบาทมาตรฐาน</span>
        </div>

        <div className="overflow-x-auto border border-slate-200 rounded-lg">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-3">หน้าจอ / ฟังก์ชันการทำงาน</th>
                <th className="py-2.5 px-2.5 text-center whitespace-nowrap text-blue-700">พนักงานทั่วไป</th>
                <th className="py-2.5 px-2.5 text-center whitespace-nowrap text-amber-700">หัวหน้าแผนก</th>
                <th className="py-2.5 px-2.5 text-center whitespace-nowrap text-pink-700">ฝ่ายบุคคล (HR)</th>
                <th className="py-2.5 px-2.5 text-center whitespace-nowrap text-teal-700">ผู้ตรวจสอบ (Audit)</th>
                <th className="py-2.5 px-2.5 text-center whitespace-nowrap text-emerald-700">เจ้าหน้าที่ไอที</th>
                <th className="py-2.5 px-2.5 text-center whitespace-nowrap text-purple-700">ผู้บริหาร</th>
                <th className="py-2.5 px-2.5 text-center whitespace-nowrap text-rose-700 bg-rose-50/50">ผู้ดูแลระบบ (Admin)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {[
                { name: 'ยื่นคำขอใหม่ (Forms 001 - 008)', req: true, dept: true, hr: true, audit: true, it: true, exec: true, admin: true },
                { name: 'ดูประวัติคำขอของตนเอง', req: true, dept: true, hr: true, audit: true, it: true, exec: true, admin: true },
                { name: 'ดูคำขอทั้งหมดในแผนกตนเอง', req: false, dept: true, hr: true, audit: true, it: true, exec: true, admin: true },
                { name: 'ดูคำขอทุกแผนกทั่วทั้งโรงพยาบาล', req: false, dept: false, hr: false, audit: true, it: true, exec: true, admin: true },
                { name: 'อนุมัติระดับหัวหน้าแผนก (Dept Head Sign)', req: false, dept: true, hr: false, audit: false, it: false, exec: true, admin: true },
                { name: 'บันทึกผลทางเทคนิคของ IT (IT Action & Config)', req: false, dept: false, hr: false, audit: false, it: true, exec: true, admin: true },
                { name: 'อนุมัติระดับผู้บริหาร (Executive Sign-off)', req: false, dept: false, hr: false, audit: false, it: false, exec: true, admin: true },
                { name: 'ตอบกลับ & ปิดงานข้อความ Helpdesk Inbox', req: false, dept: false, hr: false, audit: false, it: true, exec: true, admin: true },
                { name: 'พิมพ์เอกสาร A4 พร้อมลายเซ็นดิจิทัล', req: true, dept: true, hr: true, audit: true, it: true, exec: true, admin: true },
                { name: 'บันทึกงานประจำวันไอที (F-COM-001 ถึง 008)', req: false, dept: false, hr: false, audit: false, it: true, exec: true, admin: true },
                { name: 'เข้าถึงหน้ารายงาน Audit Tracker (ITGC-REP-01)', req: false, dept: false, hr: false, audit: true, it: true, exec: true, admin: true },
                { name: 'ตรวจสอบ Audit Trails (Log กิจกรรมระบบ)', req: false, dept: false, hr: false, audit: true, it: true, exec: true, admin: true },
                { name: 'เข้าถึงหน้าจัดสิทธิ์ (User & Role Management)', req: false, dept: false, hr: true, audit: false, it: false, exec: true, admin: true },
                { name: 'เปิดดูและจัดการฐานข้อมูล (Database Viewer: /db)', req: false, dept: false, hr: true, audit: true, it: false, exec: true, admin: true },
              ].map((row, idx) => (
                <tr key={idx} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-2 px-3 font-medium text-slate-800 whitespace-nowrap">{row.name}</td>
                  <td className="py-2 px-2.5 text-center">{row.req ? '✅' : '❌'}</td>
                  <td className="py-2 px-2.5 text-center">{row.dept ? '✅' : '❌'}</td>
                  <td className="py-2 px-2.5 text-center">{row.hr ? '✅' : '❌'}</td>
                  <td className="py-2 px-2.5 text-center">{row.audit ? '✅' : '❌'}</td>
                  <td className="py-2 px-2.5 text-center">{row.it ? '✅' : '❌'}</td>
                  <td className="py-2 px-2.5 text-center font-bold">{row.exec ? '✅' : '❌'}</td>
                  <td className="py-2 px-2.5 text-center font-bold bg-rose-50/30">{row.admin ? '✅' : '❌'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-[11px] text-slate-500 italic">
          * บทบาท <strong>ผู้ดูแลระบบ (Admin)</strong> มีสิทธิ์ระดับสูงสุดรูปแบบเดียวกับ <strong>ผู้บริหาร (IT Manager)</strong> ครอบคลุมการอนุมัติงบ การตรวจประเมิน และการบริหารจัดการระบบฐานข้อมูล
        </p>
      </div>
      </>
      )}

      {/* =====================================================================
          MODAL 1: แก้ไขสิทธิ์ผู้ใช้งาน (Edit Role & Department Modal)
          ===================================================================== */}
      {isEditModalOpen && selectedEmployee && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 max-w-lg w-full my-8 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/50">
              <div className="flex items-center gap-2">
                <Edit3 className="w-5 h-5 text-purple-700" />
                <h3 className="font-bold text-slate-900 text-base">ปรับแต่งสิทธิ์และสังกัดผู้ใช้งาน</h3>
              </div>
              <button
                onClick={() => setIsEditModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleSaveEdit} className="p-6 space-y-4">
              {/* Employee Summary Card */}
              <div className="bg-purple-50/50 border border-purple-100 rounded-xl p-3 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-purple-200 text-purple-800 font-bold flex items-center justify-center text-sm">
                  {selectedEmployee.firstNameTh ? selectedEmployee.firstNameTh[0] : 'U'}
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">
                    {selectedEmployee.title || ''}{selectedEmployee.firstNameTh} {selectedEmployee.lastNameTh}
                  </h4>
                  <p className="text-xs text-slate-500 font-mono">
                    รหัส: {selectedEmployee.empId || selectedEmployee.empCode} | อีเมล: {selectedEmployee.email || '-'}
                  </p>
                </div>
              </div>

              {/* Role Selection */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  บทบาทในระบบ (User Role) <span className="text-rose-500">*</span>
                </label>
                <div className="space-y-2">
                  {Object.entries(ROLE_DETAILS).map(([roleKey, roleMeta]) => {
                    const isSelected = editForm.roleCode === roleKey;
                    return (
                      <label
                        key={roleKey}
                        onClick={() => setEditForm((prev) => ({ ...prev, roleCode: roleKey }))}
                        className={`flex items-start gap-3 p-3 rounded-xl border text-xs cursor-pointer transition-all ${
                          isSelected
                            ? 'border-purple-600 bg-purple-50/60 ring-2 ring-purple-600/20'
                            : 'border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <input
                          type="radio"
                          name="roleChoice"
                          checked={isSelected}
                          onChange={() => setEditForm((prev) => ({ ...prev, roleCode: roleKey }))}
                          className="mt-0.5 text-purple-600 focus:ring-purple-500"
                        />
                        <div className="flex-1">
                          <div className="font-bold text-slate-900 flex items-center gap-2">
                            <span>{roleMeta.label}</span>
                          </div>
                          <p className="text-[11px] text-slate-500 mt-0.5">{roleMeta.description}</p>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Department & Position */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">สังกัดแผนก</label>
                  <select
                    value={editForm.department}
                    onChange={(e) => setEditForm((prev) => ({ ...prev, department: e.target.value }))}
                    className="w-full border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-purple-500 focus:outline-none"
                  >
                    {DEPARTMENTS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">ตำแหน่งงาน</label>
                  <input
                    type="text"
                    value={editForm.position}
                    onChange={(e) => setEditForm((prev) => ({ ...prev, position: e.target.value }))}
                    className="w-full border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-purple-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Status Switch */}
              <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-slate-800 block">สถานะการใช้งานบัญชี</span>
                  <span className="text-[11px] text-slate-500">
                    {editForm.isActive ? 'พนักงานสามารถเข้าสู่ระบบและทำรายการได้' : 'ระงับสิทธิ์ชั่วคราว ไม่สามารถเข้าสู่ระบบได้'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setEditForm((prev) => ({ ...prev, isActive: !prev.isActive }))}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${
                    editForm.isActive ? 'bg-purple-600' : 'bg-slate-300'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      editForm.isActive ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              {/* Modal Footer Actions */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  disabled={submitting}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-purple-700 text-white hover:bg-purple-800 shadow-xs transition-colors disabled:opacity-50"
                >
                  {submitting ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>กำลังบันทึก...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>บันทึกการปรับสิทธิ์</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODAL 2: เพิ่มพนักงานใหม่ (Add New Employee Modal)
          ===================================================================== */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 max-w-xl w-full my-8 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/50">
              <div className="flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-purple-700" />
                <h3 className="font-bold text-slate-900 text-base">ลงทะเบียนพนักงานใหม่ (Add Employee)</h3>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body */}
            <form onSubmit={handleSaveAdd} className="p-6 space-y-4 text-xs">
              {/* Row 1: Emp Code & Title */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    รหัสพนักงาน <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="เช่น IMH-5045"
                    value={addForm.empCode}
                    onChange={(e) => setAddForm((prev) => ({ ...prev, empCode: e.target.value }))}
                    className="w-full border border-slate-300 rounded-lg p-2 font-mono uppercase focus:ring-2 focus:ring-purple-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">คำนำหน้า</label>
                  <select
                    value={addForm.title}
                    onChange={(e) => setAddForm((prev) => ({ ...prev, title: e.target.value }))}
                    className="w-full border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-purple-500 focus:outline-none"
                  >
                    <option value="นาย">นาย</option>
                    <option value="นาง">นาง</option>
                    <option value="นางสาว">นางสาว</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">ชื่อเล่น</label>
                  <input
                    type="text"
                    placeholder="เช่น นก, แอน"
                    value={addForm.nickname}
                    onChange={(e) => setAddForm((prev) => ({ ...prev, nickname: e.target.value }))}
                    className="w-full border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-purple-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Row 2: Name Thai */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    ชื่อจริง (ภาษาไทย) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="เช่น กิตติพงษ์"
                    value={addForm.firstNameTh}
                    onChange={(e) => setAddForm((prev) => ({ ...prev, firstNameTh: e.target.value }))}
                    className="w-full border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-purple-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    นามสกุล (ภาษาไทย) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="เช่น สิทธิผล"
                    value={addForm.lastNameTh}
                    onChange={(e) => setAddForm((prev) => ({ ...prev, lastNameTh: e.target.value }))}
                    className="w-full border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-purple-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Row 3: Name English */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">First Name (English)</label>
                  <input
                    type="text"
                    placeholder="e.g. Kittipong"
                    value={addForm.firstNameEn}
                    onChange={(e) => {
                      const nextFn = e.target.value;
                      setAddForm((prev) => {
                        const prevAuto = formatAutoUsername(prev.firstNameEn, prev.lastNameEn);
                        const shouldAuto = !prev.username || prev.username === prevAuto;
                        return {
                          ...prev,
                          firstNameEn: nextFn,
                          username: shouldAuto ? formatAutoUsername(nextFn, prev.lastNameEn) : prev.username,
                        };
                      });
                    }}
                    className="w-full border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-purple-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Last Name (English)</label>
                  <input
                    type="text"
                    placeholder="e.g. Wongpomon"
                    value={addForm.lastNameEn}
                    onChange={(e) => {
                      const nextLn = e.target.value;
                      setAddForm((prev) => {
                        const prevAuto = formatAutoUsername(prev.firstNameEn, prev.lastNameEn);
                        const shouldAuto = !prev.username || prev.username === prevAuto;
                        return {
                          ...prev,
                          lastNameEn: nextLn,
                          username: shouldAuto ? formatAutoUsername(prev.firstNameEn, nextLn) : prev.username,
                        };
                      });
                    }}
                    className="w-full border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-purple-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Row 4: Department & Position */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    สังกัดแผนก <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={addForm.department}
                    onChange={(e) => setAddForm((prev) => ({ ...prev, department: e.target.value }))}
                    className="w-full border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-purple-500 focus:outline-none"
                  >
                    {DEPARTMENTS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    ตำแหน่งงาน <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="เช่น เจ้าหน้าที่การเงิน, พยาบาลวิชาชีพ"
                    value={addForm.position}
                    onChange={(e) => setAddForm((prev) => ({ ...prev, position: e.target.value }))}
                    className="w-full border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-purple-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Row 5: Email & Phone */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">อีเมลโรงพยาบาล</label>
                  <input
                    type="email"
                    placeholder="name.s@intermed.co.th"
                    value={addForm.email}
                    onChange={(e) => setAddForm((prev) => ({ ...prev, email: e.target.value }))}
                    className="w-full border border-slate-300 rounded-lg p-2 font-mono focus:ring-2 focus:ring-purple-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">เบอร์โทรศัพท์ติดต่อ</label>
                  <input
                    type="tel"
                    placeholder="08X-XXX-XXXX"
                    value={addForm.phone}
                    onChange={(e) => setAddForm((prev) => ({ ...prev, phone: e.target.value }))}
                    className="w-full border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-purple-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Row 6: Initial Role (fixed to REQUESTER for HR) */}
              {!isHrUser ? (
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    บทบาทเริ่มต้น (Initial Role) <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={addForm.roleCode}
                    onChange={(e) => setAddForm((prev) => ({ ...prev, roleCode: e.target.value }))}
                    className="w-full border border-slate-300 rounded-lg p-2 font-semibold text-slate-800 focus:ring-2 focus:ring-purple-500 focus:outline-none"
                  >
                    {USER_ROLES.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.label}
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div>
                  <label className="block font-bold text-slate-700 mb-1">สิทธิ์ผู้ใช้งานเริ่มต้น</label>
                  <div className="w-full border border-slate-200 bg-slate-50 rounded-lg px-3 py-2 text-xs font-semibold text-slate-700">
                    พนักงานทั่วไป (Requester) — สิทธิ์กรอกข้อมูลและยื่นแบบฟอร์มคำขอ
                  </div>
                </div>
              )}

              {/* Username & Temporary Password */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">ชื่อผู้ใช้ (Username)</label>
                  <input
                    type="text"
                    placeholder="เช่น Thongek.W (สร้างอัตโนมัติจากชื่ออังกฤษ)"
                    value={addForm.username}
                    onChange={(e) => setAddForm((prev) => ({ ...prev, username: e.target.value }))}
                    className="w-full border border-slate-300 rounded-lg p-2 font-mono focus:ring-2 focus:ring-purple-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">รหัสผ่านชั่วคราว (ถ้าไม่ระบุ ใช้ Imh@2569)</label>
                  <input
                    type="text"
                    placeholder="อย่างน้อย 6 ตัวอักษร"
                    value={addForm.password}
                    onChange={(e) => setAddForm((prev) => ({ ...prev, password: e.target.value }))}
                    className="w-full border border-slate-300 rounded-lg p-2 font-mono focus:ring-2 focus:ring-purple-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Default Password Notice */}
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 flex items-start gap-2.5">
                <KeyRound className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <div className="text-[11px] text-amber-800 leading-relaxed">
                  <strong>รหัสผ่านชั่วคราว:</strong> ระบบจะกำหนดรหัสผ่านเริ่มต้นเป็น <strong>`Imh@2569`</strong> เมื่อเว้นว่าง
                  — <strong>พนักงานจะถูกบังคับให้ตั้งรหัสผ่านใหม่ของตนเองเมื่อเข้าสู่ระบบครั้งแรก</strong>
                </div>
              </div>

              {/* Modal Footer Actions */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  disabled={submitting}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-purple-700 text-white hover:bg-purple-800 shadow-xs transition-colors disabled:opacity-50"
                >
                  {submitting ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>กำลังบันทึก...</span>
                    </>
                  ) : (
                    <>
                      <UserPlus className="w-3.5 h-3.5" />
                      <span>ลงทะเบียนพนักงาน</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODAL 3: ยืนยันการรีเซ็ตรหัสผ่าน (Reset Password Confirmation)
          ===================================================================== */}
      {isResetModalOpen && selectedEmployee && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 max-w-md w-full p-6 text-center animate-in fade-in zoom-in-95 duration-150">
            <div className="w-12 h-12 rounded-full bg-amber-100 text-amber-700 mx-auto flex items-center justify-center mb-3">
              <KeyRound className="w-6 h-6" />
            </div>

            <h3 className="font-bold text-slate-900 text-base mb-1">
              ยืนยันการรีเซ็ตรหัสผ่าน
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              คุณต้องการรีเซ็ตรหัสผ่านของพนักงาน <strong>"{selectedEmployee.title || ''}{selectedEmployee.firstNameTh} {selectedEmployee.lastNameTh}"</strong> ({selectedEmployee.empId || selectedEmployee.empCode}) หรือไม่?
            </p>

            <div className="text-left mb-3">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                รหัสผ่านชั่วคราว (แจ้งให้พนักงานใช้ล็อกอินครั้งแรก)
              </label>
              <input
                type="text"
                value={resetTempPassword}
                onChange={(e) => setResetTempPassword(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                placeholder="อย่างน้อย 6 ตัวอักษร"
              />
            </div>

            <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-[11px] text-amber-800 mb-5 text-left leading-relaxed">
              เมื่อพนักงานเข้าสู่ระบบด้วยรหัสผ่านชั่วคราวนี้ ระบบจะ<strong>บังคับให้ตั้งรหัสผ่านใหม่ของตนเอง</strong>ก่อนเข้าใช้งาน
            </div>

            <div className="flex items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => setIsResetModalOpen(false)}
                disabled={submitting}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                onClick={handleConfirmResetPassword}
                disabled={submitting}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-amber-600 text-white hover:bg-amber-700 shadow-xs transition-colors disabled:opacity-50"
              >
                {submitting ? 'กำลังดำเนินการ...' : 'ยืนยันรีเซ็ตรหัสผ่าน'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toggle Status Confirmation Dialog */}
      <ConfirmDialog
        isOpen={Boolean(statusConfirmTarget)}
        title={
          isHrUser
            ? (statusConfirmTarget?.isActive ? 'ยืนยันตั้งสถานะลาออกแล้ว' : 'ยืนยันตั้งสถานะทำงานอยู่')
            : (statusConfirmTarget?.isActive ? 'ระงับการใช้งานบัญชี' : 'เปิดใช้งานบัญชี')
        }
        message={
          isHrUser
            ? `คุณต้องการเปลี่ยนสถานะของ "${statusConfirmTarget?.title || ''}${statusConfirmTarget?.firstNameTh || ''} ${statusConfirmTarget?.lastNameTh || ''}" (${statusConfirmTarget?.empId || ''}) เป็น "${statusConfirmTarget?.isActive ? 'ลาออกแล้ว' : 'ทำงานอยู่'}" หรือไม่?`
            : `คุณต้องการ${statusConfirmTarget?.isActive ? 'ระงับการใช้งาน' : 'เปิดใช้งาน'}บัญชีของ "${statusConfirmTarget?.title || ''}${statusConfirmTarget?.firstNameTh || ''} ${statusConfirmTarget?.lastNameTh || ''}" (${statusConfirmTarget?.empId || ''}) หรือไม่?`
        }
        type={statusConfirmTarget?.isActive ? 'danger' : 'info'}
        confirmText={
          isHrUser
            ? (statusConfirmTarget?.isActive ? 'ยืนยันลาออกแล้ว' : 'ยืนยันทำงานอยู่')
            : (statusConfirmTarget?.isActive ? 'ระงับการใช้งาน' : 'เปิดใช้งาน')
        }
        cancelText="ยกเลิก"
        onConfirm={handleExecuteToggleStatus}
        onCancel={() => setStatusConfirmTarget(null)}
      />
    </div>
  );
}
