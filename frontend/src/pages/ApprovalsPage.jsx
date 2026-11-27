import React, { useState, useMemo } from 'react';
import {
  ClipboardCheck,
  CheckCircle,
  XCircle,
  Search,
  Eye,
  Clock,
  CheckCircle2,
  X,
  Building2,
  User,
} from 'lucide-react';
import StatusBadge from '../components/common/StatusBadge';
import { useLanguage } from '../i18n/LanguageContext';
import {
  canUserApproveRequest,
  filterRequestsForUser,
  getRoleDisplayLabel,
  formatFormCode,
} from '../data/masterData';

export default function ApprovalsPage({
  currentUser = null,
  requests = [],
  onViewRequest,
  onApprove,
  onReject,
}) {
  const { t, isEn } = useLanguage();
  const [viewMode, setViewMode] = useState('PENDING_ME'); // 'PENDING_ME' | 'PROCESSED' | 'ALL_SCOPE'
  const [searchQuery, setSearchQuery] = useState('');
  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [busyId, setBusyId] = useState(null);

  const roleCode = String(currentUser?.roleCode || currentUser?.role || '').trim().toUpperCase();
  const roleLabel = getRoleDisplayLabel(roleCode);

  const scopedRequests = useMemo(
    () => filterRequestsForUser(requests, currentUser).filter((r) => r.status !== 'DRAFT'),
    [requests, currentUser],
  );

  const pendingForMe = useMemo(
    () => scopedRequests.filter((r) => canUserApproveRequest(currentUser, r)),
    [scopedRequests, currentUser],
  );

  const processedRequests = useMemo(
    () =>
      scopedRequests.filter(
        (r) => r.status === 'COMPLETED' || r.status === 'REJECTED' || !canUserApproveRequest(currentUser, r),
      ),
    [scopedRequests, currentUser],
  );

  const displayedList = useMemo(() => {
    const base =
      viewMode === 'PENDING_ME'
        ? pendingForMe
        : viewMode === 'PROCESSED'
        ? processedRequests
        : scopedRequests;
    const q = searchQuery.trim().toLowerCase();
    if (!q) return base;
    return base.filter(
      (r) =>
        r.id?.toLowerCase().includes(q) ||
        r.formCode?.toLowerCase().includes(q) ||
        r.title?.toLowerCase().includes(q) ||
        r.requesterName?.toLowerCase().includes(q) ||
        r.department?.toLowerCase().includes(q),
    );
  }, [viewMode, pendingForMe, processedRequests, scopedRequests, searchQuery]);

  const scopeTitle = isEn
    ? roleCode === 'DEPT_HEAD'
      ? `Department Head Approval Queue (${currentUser?.department || 'My Dept'})`
      : roleCode === 'IT_OFFICER'
      ? 'IT Operations Queue'
      : t('approvals.title')
    : roleCode === 'DEPT_HEAD'
    ? `รายการรออนุมัติหัวหน้าหน่วยงาน (${currentUser?.department || 'แผนกของฉัน'})`
    : roleCode === 'IT_OFFICER'
    ? 'คิวงานรอดำเนินการฝ่าย IT'
    : 'ศูนย์รวมอนุมัติคำขอ (ทุกแผนก)';

  const scopeDesc = isEn
    ? t('approvals.subtitle')
    : roleCode === 'DEPT_HEAD'
    ? 'แสดงเฉพาะคำขอสถานะ "รอหัวหน้าอนุมัติ" ภายในหน่วยงานของคุณ เพื่อตรวจสอบและอนุมัติส่งต่อฝ่าย IT'
    : roleCode === 'IT_OFFICER'
    ? 'แสดงคำขอที่ผ่านการอนุมัติจากหัวหน้าหน่วยงานแล้ว และอยู่ระหว่างรอฝ่าย IT ดำเนินการ'
    : 'แสดงคำขอที่รอการพิจารณาอนุมัติหรือปิดงานในทุกขั้นตอน';

  const handleQuickApprove = async (reqId) => {
    if (!onApprove || busyId) return;
    setBusyId(reqId);
    try {
      await onApprove(reqId);
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmReject = async () => {
    if (!onReject || !rejectTarget || busyId) return;
    setBusyId(rejectTarget.id);
    try {
      await onReject(rejectTarget.id, rejectReason.trim() || 'ไม่อนุมัติคำขอ');
      setRejectTarget(null);
      setRejectReason('');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-4">
      {/* Header Banner */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center shrink-0">
            <ClipboardCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-base sm:text-lg font-bold text-slate-900">{scopeTitle}</h1>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-200">
                {roleLabel}
              </span>
            </div>
            <p className="text-xs text-slate-600 mt-0.5">{scopeDesc}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 self-start sm:self-center">
          <div className="px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-center">
            <div className="text-[10px] font-semibold text-amber-700">{isEn ? 'Pending Now' : 'รออนุมัติตอนนี้'}</div>
            <div className="text-lg font-bold text-amber-900 leading-tight">{pendingForMe.length}</div>
          </div>
        </div>
      </div>

      {/* Filter Tabs & Search */}
      <div className="bg-white rounded-xl border border-slate-200 p-3 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            type="button"
            onClick={() => setViewMode('PENDING_ME')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
              viewMode === 'PENDING_ME'
                ? 'bg-amber-500 text-white shadow-2xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>{isEn ? `Pending My Step (${pendingForMe.length})` : `รออนุมัติในขั้นตอนฉัน (${pendingForMe.length})`}</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('PROCESSED')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
              viewMode === 'PROCESSED'
                ? 'bg-emerald-600 text-white shadow-2xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{isEn ? `Processed / Other Steps (${processedRequests.length})` : `ดำเนินการแล้ว / ขั้นตอนอื่น (${processedRequests.length})`}</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('ALL_SCOPE')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
              viewMode === 'ALL_SCOPE'
                ? 'bg-slate-800 text-white shadow-2xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <span>{t('common.all')} ({scopedRequests.length})</span>
          </button>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('dashboard.searchPlaceholder')}
            className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-8 pr-7 py-1.5 text-xs focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-amber-500"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Approval Queue Cards */}
      {displayedList.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-10 text-center">
          <ClipboardCheck className="w-10 h-10 mx-auto text-slate-300 mb-2" />
          <p className="text-sm font-bold text-slate-700">
            {viewMode === 'PENDING_ME'
              ? t('approvals.noPending')
              : t('common.noData')}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            {viewMode === 'PENDING_ME'
              ? isEn
                ? 'New requests submitted by employees will appear here automatically.'
                : 'เมื่อมีพนักงานยื่นคำขอเข้ามา ระบบจะแสดงคิวอนุมัติที่หน้านี้อัตโนมัติ'
              : isEn
              ? 'Try switching tabs or clearing your search.'
              : 'ลองสลับแท็บหรือล้างคำค้นหา'}
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {displayedList.map((req) => {
            const actionable = canUserApproveRequest(currentUser, req);
            const isBusy = busyId === req.id;

            return (
              <div
                key={req.id}
                className={`bg-white rounded-xl border p-3.5 sm:p-4 shadow-2xs transition-all flex flex-col lg:flex-row lg:items-center justify-between gap-3 ${
                  actionable ? 'border-amber-200 hover:border-amber-300' : 'border-slate-200'
                }`}
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-xs font-bold text-slate-900">{req.id}</span>
                    <span className="font-mono text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                      {formatFormCode(req.formCode)}
                    </span>
                    <StatusBadge status={req.status} />
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 truncate">{req.title}</h3>
                  <div className="flex items-center gap-3 flex-wrap text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <User className="w-3.5 h-3.5 text-slate-400" />
                      <span>{req.requesterName || '-'}</span>
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Building2 className="w-3.5 h-3.5 text-slate-400" />
                      <span>{req.department || '-'}</span>
                    </span>
                    <span>
                      {t('common.date')}: {req.createdAt ? req.createdAt.split('T')[0] : '-'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-wrap shrink-0 justify-end">
                  <button
                    type="button"
                    onClick={() => onViewRequest?.(req.id)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>{isEn ? 'View Request' : 'เปิดดูใบคำขอ'}</span>
                  </button>

                  {actionable && (
                    <>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleQuickApprove(req.id)}
                        className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold shadow-2xs cursor-pointer"
                      >
                        <CheckCircle className="w-3.5 h-3.5" />
                        <span>{isBusy ? t('auth.savingPw') : t('approvals.approveBtn')}</span>
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => {
                          setRejectTarget(req);
                          setRejectReason('');
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white text-xs font-bold shadow-2xs cursor-pointer"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>{t('approvals.rejectBtn')}</span>
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Reject Reason Modal */}
      {rejectTarget && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-5 space-y-4 shadow-2xl border border-slate-200">
            <div className="flex items-center gap-2 text-rose-700">
              <XCircle className="w-5 h-5" />
              <h3 className="font-bold text-sm">
                {isEn ? `Confirm Rejection (${rejectTarget.id})` : `ยืนยันการไม่อนุมัติ (${rejectTarget.id})`}
              </h3>
            </div>
            <p className="text-xs text-slate-600">
              {rejectTarget.title} — {rejectTarget.requesterName}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {(isEn
                ? ['Incomplete information', 'Please provide more details', 'Does not comply with policy']
                : ['ข้อมูลไม่ครบถ้วน', 'ขอให้ระบุรายละเอียดเพิ่มเติม', 'ไม่ตรงตามนโยบาย']
              ).map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setRejectReason(preset)}
                  className="text-[11px] px-2 py-1 rounded-md bg-slate-100 hover:bg-rose-50 hover:text-rose-700 text-slate-600 border border-slate-200 transition-colors cursor-pointer"
                >
                  + {preset}
                </button>
              ))}
            </div>
            <textarea
              rows={3}
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder={isEn ? 'Enter rejection reason or required corrections...' : 'ระบุเหตุผลที่ไม่อนุมัติหรือสิ่งที่ต้องแก้ไข...'}
              className="w-full border border-slate-300 rounded-xl p-2.5 text-xs focus:outline-hidden focus:ring-2 focus:ring-rose-500"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRejectTarget(null)}
                className="px-3.5 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                {t('common.cancel')}
              </button>
              <button
                type="button"
                disabled={busyId === rejectTarget.id}
                onClick={handleConfirmReject}
                className="px-4 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white text-xs font-bold cursor-pointer"
              >
                {isEn ? 'Confirm Reject' : 'ยืนยันไม่อนุมัติ'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
