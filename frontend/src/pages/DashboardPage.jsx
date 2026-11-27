import React, { useState, useMemo } from 'react';
import {
  FORM_CATALOG,
  formatFormCode,
  filterRequestsForUser,
  getPendingApprovalRequests,
  isApproverRole,
  canUserApproveRequest,
} from '../data/masterData';
import StatusBadge from '../components/common/StatusBadge';
import { useLanguage } from '../i18n/LanguageContext';
import {
  FileText,
  Clock,
  RefreshCw,
  CheckCircle2,
  PlusCircle,
  ArrowRight,
  ShieldCheck,
  Search,
  Printer,
  X,
  UserCheck,
  Wrench,
  Laptop,
  KeyRound,
  Trash2,
  ArrowRightLeft,
  CheckSquare,
  Pin,
  Zap,
  ClipboardCheck,
  CheckCircle,
} from 'lucide-react';

const PINNED_STORAGE_KEY = 'imh_pinned_form_codes_v2';
const DEFAULT_PINNED_CODES = ['IMH-IT-001', 'IMH-IT-002', 'IMH-IT-003', 'IMH-IT-005'];

const ICON_MAP = {
  UserCheck,
  Wrench,
  FileText,
  Laptop,
  KeyRound,
  Trash2,
  ArrowRightLeft,
  CheckSquare,
};

const ALL_AVAILABLE_FORMS = FORM_CATALOG.map((f) => ({
  ...f,
  formType: 'request',
  typeLabel: 'แบบฟอร์มคำขอ',
  actionText: 'เปิดยื่นแบบฟอร์ม',
}));

export default function DashboardPage({
  currentUser = null,
  requests = [],
  onSelectForm,
  onViewRequest,
  onApprove,
  onGoToCatalog,
  onGoToApprovals,
}) {
  const { t, isEn } = useLanguage();
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [quickFilterMode, setQuickFilterMode] = useState('PINNED'); // 'PINNED' or 'ALL'
  const [showAllRequests, setShowAllRequests] = useState(false);

  const [pinnedCodes, setPinnedCodes] = useState(() => {
    try {
      const savedV2 = localStorage.getItem(PINNED_STORAGE_KEY);
      if (savedV2) {
        const parsed = JSON.parse(savedV2);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
      const savedV1 = localStorage.getItem('imh_pinned_form_codes_v1');
      if (savedV1) {
        const parsedV1 = JSON.parse(savedV1);
        if (Array.isArray(parsedV1) && parsedV1.length > 0) {
          const merged = Array.from(new Set([...parsedV1, 'F-COM-001', 'F-COM-002']));
          try {
            localStorage.setItem(PINNED_STORAGE_KEY, JSON.stringify(merged));
          } catch (_e) {}
          return merged;
        }
      }
    } catch (_e) {}
    return DEFAULT_PINNED_CODES;
  });

  const togglePinForm = (code, e) => {
    if (e && e.stopPropagation) e.stopPropagation();
    setPinnedCodes((prev) => {
      let next;
      if (prev.includes(code)) {
        next = prev.filter((c) => c !== code);
      } else {
        next = [...prev, code];
      }
      try {
        localStorage.setItem(PINNED_STORAGE_KEY, JSON.stringify(next));
      } catch (_e) {}
      return next;
    });
  };

  const resetPinnedForms = () => {
    setPinnedCodes(DEFAULT_PINNED_CODES);
    try {
      localStorage.setItem(PINNED_STORAGE_KEY, JSON.stringify(DEFAULT_PINNED_CODES));
    } catch (_e) {}
  };

  const handleCardClick = (item) => {
    if (onSelectForm) {
      onSelectForm(item.code);
    }
  };

  const visiblePinnedCount = useMemo(
    () => ALL_AVAILABLE_FORMS.filter((f) => pinnedCodes.includes(f.code)).length,
    [pinnedCodes]
  );

  const displayedQuickForms = useMemo(() => {
    if (quickFilterMode === 'PINNED') {
      return ALL_AVAILABLE_FORMS.filter((f) => pinnedCodes.includes(f.code));
    }
    return ALL_AVAILABLE_FORMS;
  }, [quickFilterMode, pinnedCodes]);

  const roleCode = String(currentUser?.roleCode || currentUser?.role || 'REQUESTER').trim().toUpperCase();
  const isApprover = isApproverRole(roleCode);

  const scopedRequests = useMemo(
    () => (currentUser ? filterRequestsForUser(requests, currentUser) : requests),
    [requests, currentUser]
  );

  const pendingApprovals = useMemo(
    () => (currentUser ? getPendingApprovalRequests(scopedRequests, currentUser) : []),
    [scopedRequests, currentUser]
  );

  const totalCount = scopedRequests.length;
  const draftCount = scopedRequests.filter((r) => r.status === 'DRAFT').length;
  const pendingCount = scopedRequests.filter((r) => r.status === 'PENDING_HEAD' || r.status === 'PENDING_IT').length;
  const inProgressCount = scopedRequests.filter((r) => r.status === 'IN_PROGRESS').length;
  const completedCount = scopedRequests.filter((r) => r.status === 'COMPLETED').length;
  const rejectedCount = scopedRequests.filter((r) => r.status === 'REJECTED').length;

  // Filter requests based on status filter and search query
  const filteredRequests = scopedRequests.filter((r) => {
    let matchesStatus = true;
    if (statusFilter === 'DRAFT') {
      matchesStatus = r.status === 'DRAFT';
    } else if (statusFilter === 'PENDING') {
      matchesStatus = r.status === 'PENDING_HEAD' || r.status === 'PENDING_IT';
    } else if (statusFilter === 'IN_PROGRESS') {
      matchesStatus = r.status === 'IN_PROGRESS';
    } else if (statusFilter === 'COMPLETED') {
      matchesStatus = r.status === 'COMPLETED';
    } else if (statusFilter === 'REJECTED') {
      matchesStatus = r.status === 'REJECTED';
    }

    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      r.id?.toLowerCase().includes(q) ||
      r.formCode?.toLowerCase().includes(q) ||
      r.title?.toLowerCase().includes(q) ||
      r.requesterName?.toLowerCase().includes(q) ||
      r.department?.toLowerCase().includes(q);

    return matchesStatus && matchesSearch;
  });

  const visibleRequests = showAllRequests ? filteredRequests : filteredRequests.slice(0, 10);

  return (
    <div className="space-y-6">
      {/* 1. Compact Modern Header Banner */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-4 sm:p-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
          </div>
          <h1 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900">
            {t('dashboard.title')}
          </h1>
          <p className="text-xs text-slate-600 max-w-2xl leading-relaxed">
            {t('dashboard.subtitle')}
          </p>
        </div>
      </div>

      {/* 2. Interactive KPI Metric Cards (Clickable Filters) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
        {/* All Requests */}
        <button
          type="button"
          onClick={() => setStatusFilter('ALL')}
          className={`p-3 sm:p-3.5 rounded-xl border text-left transition-all flex items-center gap-2.5 sm:gap-3 cursor-pointer ${
            statusFilter === 'ALL'
              ? 'bg-white border-emerald-500 ring-2 ring-emerald-100 shadow-xs'
              : 'bg-white border-slate-200 hover:border-slate-300 shadow-2xs'
          }`}
          title={t('dashboard.allRequests')}
        >
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-700 shrink-0">
            <FileText className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-[10.5px] sm:text-[11px] font-medium text-slate-500 truncate">{t('dashboard.allRequests')}</p>
            <p className="text-lg sm:text-xl font-bold text-slate-900">{totalCount}</p>
          </div>
        </button>

        {/* Pending Approval */}
        <button
          type="button"
          onClick={() => setStatusFilter(statusFilter === 'PENDING' ? 'ALL' : 'PENDING')}
          className={`p-3 sm:p-3.5 rounded-xl border text-left transition-all flex items-center gap-2.5 sm:gap-3 cursor-pointer ${
            statusFilter === 'PENDING'
              ? 'bg-amber-50/50 border-amber-500 ring-2 ring-amber-100 shadow-xs'
              : 'bg-white border-slate-200 hover:border-amber-300 shadow-2xs'
          }`}
          title={t('dashboard.pendingApproval')}
        >
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-amber-50 flex items-center justify-center text-amber-600 shrink-0">
            <Clock className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-[10.5px] sm:text-[11px] font-medium text-amber-700 truncate">{t('dashboard.pendingApproval')}</p>
            <p className="text-lg sm:text-xl font-bold text-amber-900">{pendingCount}</p>
          </div>
        </button>

        {/* In Progress */}
        <button
          type="button"
          onClick={() => setStatusFilter(statusFilter === 'IN_PROGRESS' ? 'ALL' : 'IN_PROGRESS')}
          className={`p-3 sm:p-3.5 rounded-xl border text-left transition-all flex items-center gap-2.5 sm:gap-3 cursor-pointer ${
            statusFilter === 'IN_PROGRESS'
              ? 'bg-indigo-50/50 border-indigo-500 ring-2 ring-indigo-100 shadow-xs'
              : 'bg-white border-slate-200 hover:border-indigo-300 shadow-2xs'
          }`}
          title={t('dashboard.inProgress')}
        >
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600 shrink-0">
            <RefreshCw className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-[10.5px] sm:text-[11px] font-medium text-indigo-700 truncate">{t('dashboard.inProgress')}</p>
            <p className="text-lg sm:text-xl font-bold text-indigo-900">{inProgressCount}</p>
          </div>
        </button>

        {/* Completed */}
        <button
          type="button"
          onClick={() => setStatusFilter(statusFilter === 'COMPLETED' ? 'ALL' : 'COMPLETED')}
          className={`p-3 sm:p-3.5 rounded-xl border text-left transition-all flex items-center gap-2.5 sm:gap-3 cursor-pointer ${
            statusFilter === 'COMPLETED'
              ? 'bg-emerald-50/50 border-emerald-500 ring-2 ring-emerald-100 shadow-xs'
              : 'bg-white border-slate-200 hover:border-emerald-300 shadow-2xs'
          }`}
          title={t('dashboard.completed')}
        >
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600 shrink-0">
            <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-[10.5px] sm:text-[11px] font-medium text-emerald-700 truncate">{t('dashboard.completed')}</p>
            <p className="text-lg sm:text-xl font-bold text-emerald-900">{completedCount}</p>
          </div>
        </button>
      </div>

      {/* 2.5 Approver Queue Highlight (Dept Head / Manager / IT Head) */}
      {isApprover && (
        <div
          className={`rounded-xl border p-3.5 sm:p-4 shadow-xs transition-all ${
            pendingApprovals.length > 0
              ? 'bg-amber-50/70 border-amber-200'
              : 'bg-white border-slate-200'
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2.5">
            <div className="flex items-center gap-2">
              <div
                className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                  pendingApprovals.length > 0
                    ? 'bg-amber-500 text-white'
                    : 'bg-slate-100 text-slate-500'
                }`}
              >
                <ClipboardCheck className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-xs sm:text-sm font-bold text-slate-900">
                    {isEn
                      ? roleCode === 'DEPT_HEAD'
                        ? `Department Pending Approvals (${currentUser?.department || 'Your Dept'})`
                        : 'Pending Approvals / Urgent Review'
                      : roleCode === 'DEPT_HEAD'
                      ? `งานรออนุมัติหน่วยงาน (${currentUser?.department || 'แผนกของคุณ'})`
                      : 'รายการรออนุมัติ / พิจารณาด่วน'}
                  </h2>
                  <span
                    className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                      pendingApprovals.length > 0
                        ? 'bg-amber-500 text-white'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {pendingApprovals.length} {isEn ? 'items' : 'รายการ'}
                  </span>
                </div>
                <p className="text-[11px] text-slate-600">
                  {pendingApprovals.length > 0
                    ? isEn
                      ? 'Requests awaiting your step — click to review or approve immediately.'
                      : 'รายการที่อยู่ในขั้นตอนของคุณ สามารถเปิดดูหรือกดอนุมัติได้ทันที'
                    : isEn
                    ? 'No pending approvals in your queue right now.'
                    : 'ยังไม่มีรายการค้างอนุมัติในขั้นตอนของคุณขณะนี้'}
                </p>
              </div>
            </div>

            {onGoToApprovals && (
              <button
                type="button"
                onClick={onGoToApprovals}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white hover:bg-amber-100/70 text-amber-800 border border-amber-200 text-xs font-bold cursor-pointer self-start sm:self-auto shrink-0"
              >
                <span>{isEn ? 'Go to Approvals' : 'ไปที่หมวดอนุมัติ'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {pendingApprovals.length > 0 && (
            <div className="space-y-2">
              {pendingApprovals.slice(0, 4).map((req) => (
                <div
                  key={req.id}
                  className="bg-white rounded-lg border border-amber-200/80 px-3 py-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-mono text-xs font-bold text-slate-900">{req.id}</span>
                      <span className="font-mono text-[10.5px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.2 rounded">
                        {formatFormCode(req.formCode)}
                      </span>
                      <StatusBadge status={req.status} />
                    </div>
                    <p className="text-xs font-semibold text-slate-800 truncate mt-0.5">{req.title}</p>
                    <p className="text-[11px] text-slate-500 truncate">
                      {req.requesterName} • {req.department}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0 justify-end">
                    <button
                      type="button"
                      onClick={() => onViewRequest(req.id)}
                      className="px-2.5 py-1 rounded-md border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-[11px] font-semibold cursor-pointer"
                    >
                      {isEn ? 'View' : 'เปิดดู'}
                    </button>
                    {onApprove && canUserApproveRequest(currentUser, req) && (
                      <button
                        type="button"
                        onClick={() => onApprove(req.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold cursor-pointer"
                      >
                        <CheckCircle className="w-3 h-3" />
                        <span>{t('approvals.approveBtn')}</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 3. Quick Use Forms Launcher (Pinned & Frequently Used) */}
      <div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 mb-3">
          <div className="flex items-center gap-2 flex-wrap">
            <div className="flex items-center gap-1.5">
              <Zap className="w-4 h-4 text-emerald-600 fill-emerald-600" />
              <h2 className="text-sm sm:text-base font-bold text-slate-900">
                {isEn ? 'Quick Use Forms' : 'แบบฟอร์มใช้งานด่วน (Quick Use)'}
              </h2>
            </div>

            {/* Quick Filter: Pinned vs All */}
            <div className="flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200">
              <button
                type="button"
                onClick={() => setQuickFilterMode('PINNED')}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold flex items-center gap-1 transition-all cursor-pointer ${
                  quickFilterMode === 'PINNED'
                    ? 'bg-white text-emerald-800 shadow-2xs'
                    : 'text-slate-500 hover:text-slate-700'
                }`}
                title={isEn ? 'Show pinned forms only' : 'แสดงเฉพาะแบบฟอร์มที่ปักหมุดไว้'}
              >
                <Pin className="w-3 h-3 text-amber-500 fill-amber-500" />
                <span>{isEn ? `Pinned (${visiblePinnedCount})` : `ปักหมุดของฉัน (${visiblePinnedCount})`}</span>
              </button>
              <button
                type="button"
                onClick={() => setQuickFilterMode('ALL')}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                  quickFilterMode === 'ALL'
                    ? 'bg-white text-emerald-800 shadow-2xs'
                    : 'text-slate-500 hover:text-slate-700'
                }`}
                title={isEn ? 'View all 8 forms and pin/unpin' : 'ดูแบบฟอร์มทั้งหมด 8 ฉบับ และกดปักหมุด/เอาออกได้'}
              >
                <span>{isEn ? `View All (${ALL_AVAILABLE_FORMS.length})` : `ดูทั้งหมด (${ALL_AVAILABLE_FORMS.length})`}</span>
              </button>
            </div>
            <span className="text-[11px] text-slate-400 hidden xl:inline">
              {isEn ? '(Click pin icon to pin frequent forms)' : '(คลิกที่รูปหมุดเพื่อปักหมุดฟอร์มที่ใช้บ่อย)'}
            </span>
          </div>

          <div className="flex items-center gap-2.5 text-xs font-semibold self-start sm:self-auto shrink-0">
            <button
              type="button"
              onClick={onGoToCatalog}
              className="text-emerald-700 hover:text-emerald-900 inline-flex items-center gap-1 cursor-pointer"
              title={isEn ? 'Open all 8 IT request forms' : 'ดูหน้ารวมแบบฟอร์มคำขอไอที (8 ฉบับ)'}
            >
              <span>{isEn ? 'Request Forms (8)' : 'แบบฟอร์มคำขอ (8)'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {displayedQuickForms.length === 0 ? (
          <div className="bg-white p-6 rounded-2xl border border-dashed border-slate-300 text-center">
            <Pin className="w-8 h-8 mx-auto text-slate-300 mb-2" />
            <p className="text-xs font-bold text-slate-700">ยังไม่มีรายการที่ปักหมุดไว้</p>
            <p className="text-[11px] text-slate-500 mt-0.5 mb-3">
              คุณสามารถสลับไปที่ &quot;ดูทั้งหมด ({ALL_AVAILABLE_FORMS.length})&quot; เพื่อกดปักหมุดแบบฟอร์มที่ใช้งานบ่อยได้
            </p>
            <button
              type="button"
              onClick={resetPinnedForms}
              className="px-3 py-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg cursor-pointer"
            >
              รีเซ็ตเป็นรายการยอดนิยมเริ่มต้น (4 รายการ)
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-3.5">
            {displayedQuickForms.map((f) => {
              const Icon = ICON_MAP[f.icon] || FileText;
              const isPinned = pinnedCodes.includes(f.code);
              const isRoutine = f.formType === 'routine' || f.code.startsWith('F-COM');

              return (
                <div
                  key={f.code}
                  onClick={() => handleCardClick(f)}
                  className={`bg-white p-3.5 rounded-xl border transition-all cursor-pointer group flex flex-col justify-between overflow-hidden ${
                    isPinned
                      ? isRoutine
                        ? 'border-blue-200 hover:border-blue-400 hover:shadow-md ring-1 ring-blue-50'
                        : 'border-emerald-200 hover:border-emerald-400 hover:shadow-md ring-1 ring-emerald-50'
                      : 'border-slate-200 hover:border-slate-300 hover:shadow-sm'
                  }`}
                >
                  <div>
                    {/* Form Badge Header & Pin Toggle */}
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span
                          className={`font-mono text-[11px] font-bold px-2 py-0.5 rounded border shrink-0 whitespace-nowrap ${
                            isRoutine
                              ? 'text-blue-700 bg-blue-50 border-blue-200'
                              : 'text-emerald-700 bg-emerald-50 border-emerald-200'
                          }`}
                        >
                          {formatFormCode(f.code)}
                        </span>
                        <span
                          className={`text-[10px] font-medium px-1.5 py-0.5 rounded shrink-0 whitespace-nowrap ${
                            isRoutine
                              ? 'text-blue-600 bg-blue-50/70 border border-blue-100'
                              : 'text-slate-500 bg-slate-100 border border-slate-200'
                          }`}
                        >
                          {isRoutine ? (f.frequency || 'งานประจำ') : (f.category || 'คำขอ')}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => togglePinForm(f.code, e)}
                        title={isPinned ? 'ยกเลิกการปักหมุด' : 'ปักหมุดรายการนี้ (Quick Use)'}
                        className={`p-1 rounded-md transition-all cursor-pointer shrink-0 ${
                          isPinned
                            ? 'text-amber-500 bg-amber-50 hover:bg-amber-100 ring-1 ring-amber-200'
                            : 'text-slate-300 hover:text-amber-500 hover:bg-slate-100'
                        }`}
                      >
                        <Pin className={`w-3.5 h-3.5 ${isPinned ? 'fill-amber-500 text-amber-500' : ''}`} />
                      </button>
                    </div>

                    {/* Title & Icon */}
                    <div className="flex items-start gap-2.5">
                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                          isRoutine
                            ? 'bg-blue-50 text-blue-700 group-hover:bg-blue-600 group-hover:text-white'
                            : 'bg-emerald-50 text-emerald-700 group-hover:bg-emerald-600 group-hover:text-white'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <h3
                        className={`font-bold text-slate-900 text-xs sm:text-[13px] leading-snug transition-colors line-clamp-2 ${
                          isRoutine
                            ? 'group-hover:text-blue-700'
                            : 'group-hover:text-emerald-700'
                        }`}
                      >
                        {isEn ? f.titleEn || f.title : f.title}
                      </h3>
                    </div>

                    {/* Description */}
                    <p className="text-[11px] text-slate-500 mt-2 line-clamp-2 leading-relaxed">
                      {isEn ? f.descriptionEn || f.titleEn || f.description : f.description}
                    </p>
                  </div>

                  <div
                    className={`mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px] font-semibold transition-colors ${
                      isRoutine
                        ? 'text-blue-700 group-hover:text-blue-800'
                        : 'text-emerald-700 group-hover:text-emerald-800'
                    }`}
                  >
                    <span>
                      {isEn
                        ? isRoutine
                          ? 'Open Logbook'
                          : t('catalog.openFormBtn')
                        : f.actionText || (isRoutine ? 'เปิดสมุดบันทึก' : 'เปิดยื่นแบบฟอร์ม')}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 4. Recent Requests Table with Search & Quick Filter */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        {/* Table Header with Search and Active Filter */}
        <div className="py-3 px-3.5 sm:px-4 border-b border-slate-200 space-y-2.5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                {isEn
                  ? roleCode === 'REQUESTER'
                    ? 'My Requests'
                    : roleCode === 'DEPT_HEAD'
                    ? `Department Requests (${currentUser?.department || 'Dept'})`
                    : t('dashboard.recentRequests')
                  : roleCode === 'REQUESTER'
                  ? 'รายการคำขอของฉัน'
                  : roleCode === 'DEPT_HEAD'
                  ? `รายการคำขอใน${currentUser?.department || 'หน่วยงาน'}`
                  : 'รายการคำขอล่าสุดในระบบ'}
              </h2>
              <p className="text-[11px] text-slate-500 mt-0.5">
                {isEn
                  ? 'Click any item to track status, inspect details, or print A4 form for Audit.'
                  : 'คลิกที่รายการเพื่อติดตามสถานะ ตรวจสอบเหตุผล หรือสั่งพิมพ์เอกสารสำหรับ Audit'}
              </p>
            </div>

            {/* Search bar inside table */}
            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2" />
              <input
                type="text"
                placeholder={t('dashboard.searchPlaceholder')}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-50 hover:bg-white focus:bg-white border border-slate-200 rounded-lg pl-8 pr-7 py-1 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-hidden transition-all"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2 top-1.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Quick Status Filter Pills (includes Draft & Rejected) */}
          <div className="flex items-center gap-1.5 flex-wrap pt-1">
            {[
              { id: 'ALL', label: `${t('common.all')} (${totalCount})` },
              { id: 'PENDING', label: `${t('dashboard.pendingApproval')} (${pendingCount})` },
              { id: 'IN_PROGRESS', label: `${t('dashboard.inProgress')} (${inProgressCount})` },
              { id: 'COMPLETED', label: `${t('dashboard.completed')} (${completedCount})` },
              ...(draftCount > 0 ? [{ id: 'DRAFT', label: `${t('status.DRAFT')} (${draftCount})` }] : []),
              ...(rejectedCount > 0 ? [{ id: 'REJECTED', label: `${t('status.REJECTED')} (${rejectedCount})` }] : []),
            ].map((pill) => (
              <button
                key={pill.id}
                type="button"
                onClick={() => setStatusFilter(pill.id)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                  statusFilter === pill.id
                    ? pill.id === 'REJECTED'
                      ? 'bg-rose-600 text-white'
                      : 'bg-emerald-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {pill.label}
              </button>
            ))}
          </div>
        </div>

        {/* Mobile Card List (< md) */}
        <div className="md:hidden divide-y divide-slate-100">
          {filteredRequests.length === 0 ? (
            <div className="py-8 px-4 text-center text-slate-400">
              <FileText className="w-8 h-8 mx-auto mb-2 text-slate-300 stroke-[1.5]" />
              <p className="font-semibold text-slate-700 text-xs">
                {searchQuery || statusFilter !== 'ALL'
                  ? 'ไม่พบข้อมูลที่ตรงกับเงื่อนไขการค้นหา'
                  : 'ยังไม่มีรายการคำขอในระบบ'}
              </p>
              {(searchQuery || statusFilter !== 'ALL') && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setStatusFilter('ALL');
                  }}
                  className="text-emerald-600 hover:underline font-semibold text-xs mt-1 cursor-pointer"
                >
                  ล้างตัวกรองทั้งหมด
                </button>
              )}
            </div>
          ) : (
            visibleRequests.map((req) => (
              <div
                key={req.id}
                onClick={() => onViewRequest(req.id)}
                className="p-3.5 hover:bg-slate-50 active:bg-slate-100/70 transition-colors cursor-pointer space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="font-mono text-xs font-bold text-slate-800">
                      {req.id}
                    </span>
                    <span className="font-mono text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-100">
                      {formatFormCode(req.formCode)}
                    </span>
                  </div>
                  <StatusBadge status={req.status} />
                </div>

                <h4 className="font-bold text-slate-900 text-xs sm:text-[13px] line-clamp-2">
                  {req.title}
                </h4>

                <div className="flex items-center justify-between text-[11px] text-slate-500 pt-0.5">
                  <span className="truncate">
                    {req.requesterName} • {req.department}
                  </span>
                  <span className="shrink-0 text-slate-400">
                    {req.createdAt ? req.createdAt.split('T')[0] : '-'}
                  </span>
                </div>

                <div className="pt-2 flex items-center justify-end gap-1.5 border-t border-slate-100">
                  {onApprove && canUserApproveRequest(currentUser, req) && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onApprove(req.id);
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors cursor-pointer"
                    >
                      <CheckCircle className="w-3.5 h-3.5" />
                      <span>อนุมัติ</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onViewRequest(req.id);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-bold transition-colors cursor-pointer"
                  >
                    เปิดดูรายละเอียด
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onViewRequest(req.id);
                    }}
                    className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
                    title="พิมพ์เอกสาร A4 / PDF"
                  >
                    <Printer className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Requests Table (Desktop / Tablet >= md) */}
        <div className="hidden md:block overflow-x-auto no-scrollbar">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-700 font-semibold border-b border-slate-200">
              <tr>
                <th className="py-2 px-3 whitespace-nowrap">{t('common.docNo')}</th>
                <th className="py-2 px-3 whitespace-nowrap">{t('common.formCode')}</th>
                <th className="py-2 px-3 min-w-[180px]">{isEn ? 'Subject / Details' : 'หัวข้อ / รายละเอียดคำขอ'}</th>
                <th className="py-2 px-3 min-w-[120px]">{t('common.department')}</th>
                <th className="py-2 px-3 min-w-[100px] whitespace-nowrap">{t('common.requester')}</th>
                <th className="py-2 px-3 whitespace-nowrap">{t('common.date')}</th>
                <th className="py-2 px-3 whitespace-nowrap">{t('common.status')}</th>
                <th className="py-2 px-3 text-right whitespace-nowrap">{t('common.actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredRequests.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 px-4 text-center text-slate-400">
                    <FileText className="w-8 h-8 mx-auto mb-2 text-slate-300 stroke-[1.5]" />
                    <p className="font-semibold text-slate-700 text-xs sm:text-sm">
                      {searchQuery || statusFilter !== 'ALL'
                        ? isEn
                          ? 'No matching requests found'
                          : 'ไม่พบข้อมูลที่ตรงกับเงื่อนไขการค้นหา'
                        : t('dashboard.noRequests')}
                    </p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      {searchQuery || statusFilter !== 'ALL' ? (
                        <button
                          type="button"
                          onClick={() => {
                            setSearchQuery('');
                            setStatusFilter('ALL');
                          }}
                          className="text-emerald-600 hover:underline font-semibold"
                        >
                          ล้างตัวกรองทั้งหมด
                        </button>
                      ) : (
                        <span>
                          เริ่มต้นยื่นคำขอได้จากส่วน &quot;แบบฟอร์มใช้งานด่วน&quot; ด้านบน หรือ{' '}
                          {onGoToCatalog && (
                            <button
                              type="button"
                              onClick={onGoToCatalog}
                              className="text-emerald-600 hover:underline font-semibold cursor-pointer"
                            >
                              เลือกจากรายการแบบฟอร์มทั้งหมด
                            </button>
                          )}
                        </span>
                      )}
                    </p>
                  </td>
                </tr>
              ) : (
                visibleRequests.map((req) => (
                  <tr
                    key={req.id}
                    onClick={() => onViewRequest(req.id)}
                    className="hover:bg-emerald-50/40 transition-colors cursor-pointer"
                  >
                    <td className="py-2 px-3 font-mono font-bold text-slate-700 whitespace-nowrap">
                      {req.id}
                    </td>
                    <td className="py-2 px-3 font-mono text-emerald-700 font-semibold whitespace-nowrap">
                      {formatFormCode(req.formCode)}
                    </td>
                    <td className="py-2 px-3 font-medium text-slate-900 max-w-[240px] truncate" title={req.title}>
                      {req.title}
                    </td>
                    <td className="py-2 px-3 text-slate-600 truncate max-w-[130px]" title={req.department}>
                      {req.department}
                    </td>
                    <td className="py-2 px-3 text-slate-700 font-medium whitespace-nowrap">
                      {req.requesterName}
                    </td>
                    <td className="py-2 px-3 text-slate-500 whitespace-nowrap">
                      {req.createdAt ? req.createdAt.split('T')[0] : '-'}
                    </td>
                    <td className="py-2 px-3 whitespace-nowrap">
                      <StatusBadge status={req.status} />
                    </td>
                    <td className="py-2 px-3 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                      <div className="inline-flex items-center gap-1">
                        {onApprove && canUserApproveRequest(currentUser, req) && (
                          <button
                            type="button"
                            onClick={() => onApprove(req.id)}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] transition-colors cursor-pointer"
                            title="อนุมัติและลงนามดิจิทัล"
                          >
                            <CheckCircle className="w-3 h-3" />
                            <span>อนุมัติ</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onViewRequest(req.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-700 hover:bg-emerald-100 font-semibold text-[11px] transition-colors cursor-pointer"
                          title="เปิดดูรายละเอียดหรือพิมพ์เอกสาร"
                        >
                          <span>เปิดดู / พิมพ์</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Show All / Collapse Footer when > 10 items */}
        {filteredRequests.length > 10 && (
          <div className="px-4 py-2.5 border-t border-slate-100 bg-slate-50/70 flex items-center justify-between text-xs">
            <span className="text-slate-500">
              แสดง {visibleRequests.length} จากทั้งหมด {filteredRequests.length} รายการ
            </span>
            <button
              type="button"
              onClick={() => setShowAllRequests((prev) => !prev)}
              className="text-emerald-700 hover:text-emerald-900 font-bold cursor-pointer"
            >
              {showAllRequests ? 'ย่อเหลือ 10 รายการล่าสุด' : `ดูทั้งหมด (${filteredRequests.length} รายการ)`}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
