import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  Activity,
  ShieldCheck,
  Database,
  Play,
  RotateCcw,
  RefreshCw,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  FastForward,
  CheckSquare,
  Download,
  FileJson,
  Eye,
  Lock,
  Layers,
  Clock,
  Laptop,
  Inbox,
  Search,
  ChevronDown,
  ChevronRight,
  Sparkles,
} from 'lucide-react';
import { FORM_CATALOG, formatFormCode } from '../data/masterData';
import StatusBadge from '../components/common/StatusBadge';
import ConfirmDialog from '../components/common/ConfirmDialog';
import { useLanguage } from '../i18n/LanguageContext';
import {
  fetchAdminOverviewApi,
  fetchAdminRolesMatrixApi,
  fetchAdminAuditTrailsApi,
  seedAdminDemoApi,
  resetAdminDemoApi,
  advanceAdminRequestApi,
  bulkTriageAdminRequestsApi,
  fetchRequests,
} from '../utils/api';

const SCENARIO_IDS = [
  'FULL_ITGC_SUITE',
  'APPROVAL_BACKLOG',
  'SECURITY_INCIDENT_AUDIT',
];

const WORKFLOW_STAGE_ORDER = ['REQUESTER', 'DEPT_HEAD', 'IT_ACTION', 'EXECUTIVE'];

const AUDIT_ACTION_TYPES = [
  'ALL',
  'CREATE',
  'UPDATE',
  'SUBMIT',
  'APPROVE',
  'REJECT',
  'DEMO_SEED',
  'DEMO_RESET',
  'ADMIN_BULK_TRIAGE',
  'PRINT_EXPORT',
];

function getLatestSignatureHash(request) {
  const approvals = Array.isArray(request?.approvals) ? request.approvals : [];
  for (let i = approvals.length - 1; i >= 0; i -= 1) {
    const hash = approvals[i]?.digitalSignatureHash || approvals[i]?.digital_signature_hash;
    if (hash) return String(hash);
  }
  return '';
}

function getStageState(request, stageName) {
  const approvals = Array.isArray(request?.approvals) ? request.approvals : [];
  const matches = approvals.filter(
    (a) => String(a?.stepName || a?.step_name || '').toUpperCase() === stageName,
  );
  const entry = matches.length ? matches[matches.length - 1] : null;
  if (entry?.status) return String(entry.status).toUpperCase();

  const reqStatus = String(request?.status || '').toUpperCase();
  if (stageName === 'REQUESTER') {
    return reqStatus === 'DRAFT' ? 'PENDING' : 'APPROVED';
  }
  if (stageName === 'DEPT_HEAD') {
    if (['PENDING_IT', 'IN_PROGRESS', 'COMPLETED'].includes(reqStatus)) return 'APPROVED';
    if (reqStatus === 'PENDING_HEAD') return 'PENDING';
    return 'WAITING';
  }
  if (stageName === 'IT_ACTION') {
    if (['IN_PROGRESS', 'COMPLETED'].includes(reqStatus)) return 'APPROVED';
    if (reqStatus === 'PENDING_IT') return 'PENDING';
    return 'WAITING';
  }
  if (stageName === 'EXECUTIVE') {
    if (reqStatus === 'COMPLETED') return 'APPROVED';
    if (reqStatus === 'IN_PROGRESS') return 'PENDING';
    return 'WAITING';
  }
  return 'WAITING';
}

function isActionableStatus(status) {
  return ['PENDING_HEAD', 'PENDING_IT', 'IN_PROGRESS'].includes(
    String(status || '').toUpperCase(),
  );
}

function triggerDownload(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export default function AdminShowcasePage({
  currentUser = null,
  requests: initialRequests = [],
  onDataChanged,
  onViewRequest,
  onShowToast,
}) {
  const { t, isEn } = useLanguage();
  const [activeSubTab, setActiveSubTab] = useState('overview');

  const [overview, setOverview] = useState(null);
  const [rolesMatrix, setRolesMatrix] = useState(null);
  const [auditTrails, setAuditTrails] = useState([]);
  const [queueRequests, setQueueRequests] = useState(initialRequests || []);

  const [loading, setLoading] = useState(true);
  const [errorState, setErrorState] = useState(null);
  const [busyAction, setBusyAction] = useState(false);
  const initialRequestsRef = useRef(initialRequests);
  initialRequestsRef.current = initialRequests;

  // Orchestrator state
  const [selectedScenario, setSelectedScenario] = useState('FULL_ITGC_SUITE');
  const [lastSeedResult, setLastSeedResult] = useState(null);
  const [lastResetResult, setLastResetResult] = useState(null);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  // Triage state
  const [triageSearch, setTriageSearch] = useState('');
  const [triageStatusFilter, setTriageStatusFilter] = useState('ALL');
  const [triageFormFilter, setTriageFormFilter] = useState('ALL');
  const [selectedIds, setSelectedIds] = useState([]);
  const [triageComment, setTriageComment] = useState('');
  const [completeImmediately, setCompleteImmediately] = useState(false);
  const [triageError, setTriageError] = useState('');
  const [lastBulkResult, setLastBulkResult] = useState(null);

  // Governance / Audit Trail state
  const [auditActionFilter, setAuditActionFilter] = useState('ALL');
  const [auditRequestFilter, setAuditRequestFilter] = useState('');
  const [expandedAuditIds, setExpandedAuditIds] = useState({});

  const roleCode = String(currentUser?.roleCode || currentUser?.role || '').trim().toUpperCase();
  const isReadOnlyAudit =
    roleCode === 'AUDIT' ||
    (rolesMatrix?.currentActor && rolesMatrix.currentActor.canWriteAdminShowcase === false);

  useEffect(() => {
    if (Array.isArray(initialRequests) && initialRequests.length > 0 && queueRequests.length === 0) {
      setQueueRequests(initialRequests);
    }
  }, [initialRequests, queueRequests.length]);

  const loadAuditTrails = useCallback(async (actionFilter = auditActionFilter, reqFilter = auditRequestFilter) => {
    const res = await fetchAdminAuditTrailsApi({
      actionType: actionFilter,
      requestId: reqFilter.trim() || undefined,
      limit: 100,
    });
    if (res.ok) {
      setAuditTrails(Array.isArray(res.data) ? res.data : []);
    }
    return res;
  }, [auditActionFilter, auditRequestFilter]);

  const loadAllAdminData = useCallback(async () => {
    setLoading(true);
    setErrorState(null);
    try {
      const [overviewRes, matrixRes, auditRes, reqList] = await Promise.all([
        fetchAdminOverviewApi(),
        fetchAdminRolesMatrixApi(),
        fetchAdminAuditTrailsApi({
          actionType: auditActionFilter,
          requestId: auditRequestFilter.trim() || undefined,
          limit: 100,
        }),
        fetchRequests().catch(() => initialRequestsRef.current || []),
      ]);

      const firstErr = [overviewRes, matrixRes, auditRes].find((r) => !r.ok);
      if (firstErr) {
        setErrorState({
          status: firstErr.status,
          message: firstErr.error || 'Failed to load Admin Showcase telemetry',
        });
      }

      if (overviewRes.ok && overviewRes.data) setOverview(overviewRes.data);
      if (matrixRes.ok && matrixRes.data) setRolesMatrix(matrixRes.data);
      if (auditRes.ok) setAuditTrails(Array.isArray(auditRes.data) ? auditRes.data : []);
      if (Array.isArray(reqList)) setQueueRequests(reqList);
    } finally {
      setLoading(false);
    }
  }, [auditActionFilter, auditRequestFilter]);

  useEffect(() => {
    loadAllAdminData();
  }, [loadAllAdminData]);

  // Seed Scenario
  const handleSeedScenario = async () => {
    if (isReadOnlyAudit || busyAction) return;
    setBusyAction(true);
    setErrorState(null);
    try {
      const res = await seedAdminDemoApi(selectedScenario);
      if (!res.ok) {
        setErrorState({ status: res.status, message: res.error });
        onShowToast?.(res.error, 'error');
        return;
      }
      setLastSeedResult(res.data);
      setLastResetResult(null);
      if (res.data?.overview) setOverview(res.data.overview);
      const [freshReqs] = await Promise.all([
        fetchRequests().catch(() => []),
        loadAuditTrails(),
      ]);
      if (Array.isArray(freshReqs)) setQueueRequests(freshReqs);
      setSelectedIds([]);
      onDataChanged?.();
      onShowToast?.(
        isEn
          ? `Seeded ${selectedScenario} (${res.data?.seeded?.requests || 0} requests)`
          : `จำลองสถานการณ์ ${selectedScenario} เรียบร้อย (${res.data?.seeded?.requests || 0} คำขอ)`,
      );
    } finally {
      setBusyAction(false);
    }
  };

  // Reset Showcase
  const handleConfirmReset = async () => {
    if (isReadOnlyAudit || busyAction) return;
    setShowResetConfirm(false);
    setBusyAction(true);
    setErrorState(null);
    try {
      const res = await resetAdminDemoApi();
      if (!res.ok) {
        setErrorState({ status: res.status, message: res.error });
        onShowToast?.(res.error, 'error');
        return;
      }
      setLastResetResult(res.data);
      setLastSeedResult(null);
      if (res.data?.overview) setOverview(res.data.overview);
      const [freshReqs] = await Promise.all([
        fetchRequests().catch(() => []),
        loadAuditTrails(),
      ]);
      if (Array.isArray(freshReqs)) setQueueRequests(freshReqs);
      setSelectedIds([]);
      onDataChanged?.();
      onShowToast?.(
        isEn
          ? `Reset showcase records (${res.data?.removed?.requests || 0} requests removed)`
          : `ล้างข้อมูลสาธิตแล้ว (ลบคำขอ ${res.data?.removed?.requests || 0} รายการ)`,
      );
    } finally {
      setBusyAction(false);
    }
  };

  // Single-row Advance 1 Step
  const handleAdvanceOneStep = async (reqId) => {
    if (isReadOnlyAudit || busyAction) return;
    setBusyAction(true);
    setTriageError('');
    try {
      const res = await advanceAdminRequestApi(reqId, {
        completeImmediately,
        comment: triageComment.trim() || undefined,
      });
      if (!res.ok) {
        setTriageError(res.error || 'Failed to advance workflow');
        onShowToast?.(res.error, 'error');
        return;
      }
      await loadAllAdminData();
      onDataChanged?.();
      onShowToast?.(
        isEn
          ? `Advanced ${reqId} -> ${res.data?.status}`
          : `ขยับสถานะ ${reqId} -> ${res.data?.status} สำเร็จ`,
      );
    } finally {
      setBusyAction(false);
    }
  };

  // Bulk Triage
  const handleBulkTriage = async (action) => {
    if (isReadOnlyAudit || busyAction || selectedIds.length === 0) return;
    const trimmedComment = triageComment.trim();
    if (action === 'REJECT' && !trimmedComment) {
      setTriageError(t('adminShowcase.triage.commentRequiredError'));
      return;
    }
    setTriageError('');
    setBusyAction(true);
    try {
      const res = await bulkTriageAdminRequestsApi({
        requestIds: selectedIds,
        action,
        comment: trimmedComment,
        completeImmediately: action === 'APPROVE' ? completeImmediately : false,
      });
      if (!res.ok) {
        setTriageError(res.error || 'Bulk triage failed');
        onShowToast?.(res.error, 'error');
        return;
      }
      setLastBulkResult(res.data);
      setSelectedIds([]);
      await loadAllAdminData();
      onDataChanged?.();
      onShowToast?.(
        isEn
          ? `Bulk ${action}: ${res.data?.succeededCount}/${res.data?.totalRequested} succeeded`
          : `ดำเนินการแบบกลุ่ม (${action}): สำเร็จ ${res.data?.succeededCount}/${res.data?.totalRequested} รายการ`,
      );
    } finally {
      setBusyAction(false);
    }
  };

  // Export Compliance Snapshot JSON
  const handleExportSnapshotJson = () => {
    const snapshot = {
      exportedAt: new Date().toISOString(),
      standardCode: overview?.runtime?.standardCode || 'ITGC-01',
      actor: { empCode: currentUser?.empCode || currentUser?.empId, roleCode },
      overview,
      rolesMatrix,
      auditTrails,
    };
    const stamp = new Date().toISOString().split('T')[0];
    triggerDownload(
      `IMH_Admin_Compliance_Snapshot_${stamp}.json`,
      JSON.stringify(snapshot, null, 2),
      'application/json;charset=utf-8;',
    );
  };

  // Export Audit CSV (UTF-8 BOM)
  const handleExportAuditCsv = () => {
    const headers = [
      'ID',
      'Timestamp',
      'ActionType',
      'RequestID',
      'FormCode',
      'ActorEmpCode',
      'ActorName',
      'Details',
    ];
    const rows = auditTrails.map((ev) =>
      [
        ev.id,
        `"${String(ev.createdAt || '').replace(/"/g, '""')}"`,
        `"${String(ev.actionType || '').replace(/"/g, '""')}"`,
        `"${String(ev.requestId || '-').replace(/"/g, '""')}"`,
        `"${String(ev.formCode || '-').replace(/"/g, '""')}"`,
        `"${String(ev.actorEmpCode || '-').replace(/"/g, '""')}"`,
        `"${String(ev.actorName || '-').replace(/"/g, '""')}"`,
        `"${JSON.stringify(ev.details || {}).replace(/"/g, '""')}"`,
      ].join(','),
    );
    const csvContent = '\uFEFF' + [headers.join(','), ...rows].join('\r\n');
    const stamp = new Date().toISOString().split('T')[0];
    triggerDownload(
      `IMH_Admin_Audit_Trails_${stamp}.csv`,
      csvContent,
      'text/csv;charset=utf-8;',
    );
  };

  // Filtered queue for Tab 3
  const filteredQueue = useMemo(() => {
    const q = triageSearch.trim().toLowerCase();
    return (queueRequests || []).filter((r) => {
      if (triageStatusFilter === 'ACTIONABLE' && !isActionableStatus(r.status)) {
        return false;
      }
      if (
        triageStatusFilter !== 'ALL' &&
        triageStatusFilter !== 'ACTIONABLE' &&
        r.status !== triageStatusFilter
      ) {
        return false;
      }
      if (triageFormFilter !== 'ALL' && r.formCode !== triageFormFilter) {
        return false;
      }
      if (q) {
        const match =
          r.id?.toLowerCase().includes(q) ||
          r.title?.toLowerCase().includes(q) ||
          r.requesterName?.toLowerCase().includes(q) ||
          r.department?.toLowerCase().includes(q) ||
          r.formCode?.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [queueRequests, triageSearch, triageStatusFilter, triageFormFilter]);

  const actionableFilteredIds = useMemo(
    () => filteredQueue.filter((r) => isActionableStatus(r.status)).map((r) => r.id),
    [filteredQueue],
  );

  const allVisibleSelected =
    actionableFilteredIds.length > 0 &&
    actionableFilteredIds.every((id) => selectedIds.includes(id));

  const toggleSelectAllVisible = () => {
    if (allVisibleSelected) {
      setSelectedIds((prev) => prev.filter((id) => !actionableFilteredIds.includes(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...actionableFilteredIds])));
    }
  };

  const toggleSelectRow = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  // Form coverage data (always show all 8 forms IMH-IT-001..008)
  const formCoverageRows = useMemo(() => {
    const countByCode = new Map(
      (overview?.requests?.byFormCode || []).map((item) => [item.formCode, Number(item.count || 0)]),
    );
    const maxCount = Math.max(1, ...Array.from(countByCode.values()));
    return FORM_CATALOG.map((f) => {
      const count = countByCode.get(f.code) || 0;
      return {
        code: f.code,
        shortCode: formatFormCode(f.code),
        title: isEn ? f.titleEn || f.title : f.title,
        count,
        pct: Math.round((count / maxCount) * 100),
      };
    });
  }, [overview, isEn]);

  const deptDistributionRows = useMemo(() => {
    const list = overview?.requests?.byDepartment || [];
    const maxCount = Math.max(1, ...list.map((d) => Number(d.count || 0)));
    return list.map((d) => ({
      ...d,
      pct: Math.round((Number(d.count || 0) / maxCount) * 100),
    }));
  }, [overview]);

  const tabs = [
    { id: 'overview', label: t('adminShowcase.tabs.overview'), icon: Activity },
    { id: 'orchestrator', label: t('adminShowcase.tabs.orchestrator'), icon: Sparkles },
    { id: 'triage', label: t('adminShowcase.tabs.triage'), icon: CheckSquare },
    { id: 'governance', label: t('adminShowcase.tabs.governance'), icon: ShieldCheck },
  ];

  return (
    <div className="space-y-5" data-testid="admin-showcase-page">
      {/* Header Banner */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-4 sm:p-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-purple-100 text-purple-800 border border-purple-200">
                <ShieldCheck className="w-3.5 h-3.5 text-purple-700" />
                <span>{t('adminShowcase.badge')}</span>
              </span>
              {overview?.runtime?.dbClient && (
                <span
                  data-testid="runtime-db-badge"
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-emerald-50 text-emerald-800 border border-emerald-200"
                >
                  <Database className="w-3 h-3" />
                  <span>DB: {overview.runtime.dbClient}</span>
                </span>
              )}
              {isReadOnlyAudit && (
                <span
                  data-testid="admin-readonly-badge"
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-teal-100 text-teal-800 border border-teal-200"
                >
                  <Lock className="w-3 h-3" />
                  <span>{t('adminShowcase.readOnlyAuditBadge')}</span>
                </span>
              )}
            </div>
            <h1 className="text-lg sm:text-xl font-bold text-slate-900">
              {t('adminShowcase.title')}
            </h1>
            <p className="text-xs text-slate-600 max-w-3xl">
              {t('adminShowcase.subtitle')}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0 self-start lg:self-center">
            <button
              type="button"
              onClick={loadAllAdminData}
              disabled={loading || busyAction}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 shadow-2xs transition-colors cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>{t('adminShowcase.refreshBtn')}</span>
            </button>
          </div>
        </div>

        {isReadOnlyAudit && (
          <div className="mt-3 rounded-xl bg-teal-50 border border-teal-200 px-3.5 py-2.5 text-xs text-teal-900 flex items-center gap-2">
            <Lock className="w-4 h-4 text-teal-700 shrink-0" />
            <span>{t('adminShowcase.readOnlyAuditHint')}</span>
          </div>
        )}

        {/* Accessible Tablist */}
        <div
          role="tablist"
          aria-label={t('adminShowcase.title')}
          className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap gap-1.5"
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isSelected = activeSubTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                id={`admin-tab-${tab.id}`}
                aria-selected={isSelected}
                aria-controls={`admin-panel-${tab.id}`}
                data-testid={`tab-${tab.id}`}
                onClick={() => setActiveSubTab(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer border ${
                  isSelected
                    ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Explicit Error Banner */}
      {errorState && (
        <div
          role="alert"
          data-testid="admin-error-banner"
          className="bg-rose-50 border border-rose-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-rose-900"
        >
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-sm">
                {errorState.status ? `HTTP ${errorState.status}: ` : ''}
                {errorState.message}
              </p>
            </div>
          </div>
          <button
            type="button"
            data-testid="admin-retry-btn"
            onClick={loadAllAdminData}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold cursor-pointer self-start sm:self-center"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>{t('adminShowcase.retryBtn')}</span>
          </button>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 1: OPERATIONS TELEMETRY & SLA OVERVIEW                           */}
      {/* ===================================================================== */}
      {activeSubTab === 'overview' && (
        <section
          role="tabpanel"
          id="admin-panel-overview"
          aria-labelledby="admin-tab-overview"
          className="space-y-4"
        >
          {/* 6 KPI Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <div className="bg-white rounded-xl border border-slate-200 p-3.5 shadow-2xs">
              <div className="flex items-center justify-between text-slate-500 text-[11px] font-semibold">
                <span>{t('adminShowcase.kpi.totalRequests')}</span>
                <Layers className="w-4 h-4 text-slate-400" />
              </div>
              <div className="text-2xl font-black text-slate-900 mt-1" data-testid="kpi-total-requests">
                {overview?.requests?.total ?? 0}
              </div>
              <div className="text-[10.5px] text-purple-700 font-medium mt-0.5">
                {t('adminShowcase.kpi.demoTagCount')}: {overview?.requests?.demoCount ?? 0}
              </div>
            </div>

            <div className="bg-white rounded-xl border border-amber-200 p-3.5 shadow-2xs">
              <div className="flex items-center justify-between text-amber-700 text-[11px] font-semibold">
                <span>{t('adminShowcase.kpi.pendingApproval')}</span>
                <Clock className="w-4 h-4 text-amber-500" />
              </div>
              <div className="text-2xl font-black text-amber-800 mt-1" data-testid="kpi-pending-approval">
                {overview?.requests?.pendingApproval ?? 0}
              </div>
              <div className="text-[10.5px] text-slate-500 mt-0.5">
                Head: {overview?.requests?.pendingHead ?? 0} • IT: {overview?.requests?.pendingIt ?? 0}
              </div>
            </div>

            <div className="bg-white rounded-xl border border-indigo-200 p-3.5 shadow-2xs">
              <div className="flex items-center justify-between text-indigo-700 text-[11px] font-semibold">
                <span>{t('adminShowcase.kpi.inProgress')}</span>
                <Activity className="w-4 h-4 text-indigo-500" />
              </div>
              <div className="text-2xl font-black text-indigo-800 mt-1" data-testid="kpi-in-progress">
                {overview?.requests?.inProgress ?? 0}
              </div>
              <div className="text-[10.5px] text-slate-500 mt-0.5">
                Draft: {overview?.requests?.draft ?? 0} • Rejected: {overview?.requests?.rejected ?? 0}
              </div>
            </div>

            <div className="bg-white rounded-xl border border-emerald-200 p-3.5 shadow-2xs">
              <div className="flex items-center justify-between text-emerald-700 text-[11px] font-semibold">
                <span>{t('adminShowcase.kpi.completed')}</span>
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              </div>
              <div className="text-2xl font-black text-emerald-800 mt-1" data-testid="kpi-completed">
                {overview?.requests?.completed ?? 0}
              </div>
              <div className="text-[10.5px] text-emerald-700 mt-0.5">
                Audit Events: {overview?.audit?.totalEvents ?? 0}
              </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-3.5 shadow-2xs">
              <div className="flex items-center justify-between text-slate-600 text-[11px] font-semibold">
                <span>{t('adminShowcase.kpi.assets')}</span>
                <Laptop className="w-4 h-4 text-sky-600" />
              </div>
              <div className="text-2xl font-black text-slate-900 mt-1" data-testid="kpi-assets">
                {overview?.assets?.total ?? 0}
              </div>
              <div className="text-[10.5px] text-slate-500 mt-0.5">
                {t('adminShowcase.kpi.activePrefix')}: {overview?.assets?.active ?? 0} • {t('adminShowcase.kpi.repairingPrefix')}: {overview?.assets?.repairing ?? 0}
              </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-3.5 shadow-2xs">
              <div className="flex items-center justify-between text-slate-600 text-[11px] font-semibold">
                <span>{t('adminShowcase.kpi.helpdeskQueue')}</span>
                <Inbox className="w-4 h-4 text-rose-500" />
              </div>
              <div className="text-2xl font-black text-slate-900 mt-1" data-testid="kpi-messages">
                {overview?.messages?.total ?? 0}
              </div>
              <div className="text-[10.5px] text-slate-500 mt-0.5">
                {t('adminShowcase.kpi.newPrefix')}: {overview?.messages?.newCount ?? 0} • {t('adminShowcase.kpi.resolvedPrefix')}: {overview?.messages?.resolvedCount ?? 0}
              </div>
            </div>
          </div>

          {/* Form Coverage + Department Distribution */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Form Coverage */}
            <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs space-y-3">
              <h2 className="text-sm font-bold text-slate-900">
                {t('adminShowcase.overview.formCoverageTitle')}
              </h2>
              <div className="space-y-2.5">
                {formCoverageRows.map((item) => (
                  <div key={item.code} className="space-y-1">
                    <div className="flex items-center justify-between text-xs gap-2">
                      <span className="truncate font-medium text-slate-700">
                        <span className="font-mono font-bold text-emerald-700 mr-1.5">
                          {item.shortCode}
                        </span>
                        {item.title}
                      </span>
                      <span className="font-mono font-bold text-slate-900 shrink-0">
                        {item.count} {t('adminShowcase.overview.requestsUnit')}
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-emerald-600 transition-all"
                        style={{ width: `${item.count > 0 ? Math.max(8, item.pct) : 0}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Department Distribution */}
            <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs space-y-3">
              <h2 className="text-sm font-bold text-slate-900">
                {t('adminShowcase.overview.deptDistTitle')}
              </h2>
              <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                {deptDistributionRows.map((dept) => (
                  <div key={dept.code} className="space-y-1">
                    <div className="flex items-center justify-between text-xs gap-2">
                      <span className="truncate text-slate-700">
                        <span className="font-mono text-[11px] font-bold text-slate-500 mr-1.5">
                          {dept.code}
                        </span>
                        {dept.nameTh}
                      </span>
                      <span className="font-mono font-bold text-slate-900 shrink-0">
                        {dept.count}
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-purple-600 transition-all"
                        style={{ width: `${dept.count > 0 ? Math.max(6, dept.pct) : 0}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Runtime & 19-Table Row Counts */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Database className="w-4 h-4 text-emerald-700" />
                <span>{t('adminShowcase.overview.runtimeTitle')}</span>
              </h2>
              {overview?.runtime && (
                <div className="flex flex-wrap items-center gap-2 text-[11px]">
                  <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-mono">
                    {t('adminShowcase.overview.dbEngineLabel')}: <strong>{overview.runtime.dbClient}</strong>
                  </span>
                  <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-mono">
                    {t('adminShowcase.overview.envLabel')}: <strong>{overview.runtime.nodeEnv}</strong>
                  </span>
                  <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 font-mono">
                    {overview.runtime.standardCode} ({overview.runtime.fiscalYear})
                  </span>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2">
              {(overview?.tableCounts || []).map((tc) => (
                <div
                  key={tc.table}
                  className="rounded-lg border border-slate-200 bg-slate-50/70 px-2.5 py-2 flex items-center justify-between gap-2 text-xs"
                >
                  <span className="font-mono text-[11px] text-slate-700 truncate" title={tc.table}>
                    {tc.table}
                  </span>
                  <span className="font-mono font-bold text-slate-900 bg-white border border-slate-200 px-1.5 py-0.5 rounded text-[11px] shrink-0">
                    {tc.rowCount}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ===================================================================== */}
      {/* TAB 2: DEMO SCENARIO ORCHESTRATOR                                     */}
      {/* ===================================================================== */}
      {activeSubTab === 'orchestrator' && (
        <section
          role="tabpanel"
          id="admin-panel-orchestrator"
          aria-labelledby="admin-tab-orchestrator"
          className="space-y-4"
        >
          <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 shadow-2xs space-y-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                {t('adminShowcase.orchestrator.title')}
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                {t('adminShowcase.orchestrator.subtitle')}
              </p>
            </div>

            {/* 3 Scenario Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {SCENARIO_IDS.map((scenarioId) => {
                const isSelected = selectedScenario === scenarioId;
                return (
                  <button
                    key={scenarioId}
                    type="button"
                    data-testid={`scenario-card-${scenarioId}`}
                    onClick={() => setSelectedScenario(scenarioId)}
                    className={`text-left rounded-xl border p-4 transition-all cursor-pointer space-y-2 ${
                      isSelected
                        ? 'border-emerald-500 bg-emerald-50/60 ring-2 ring-emerald-200 shadow-xs'
                        : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/60'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10.5px] font-bold px-2 py-0.5 rounded bg-slate-900 text-white">
                        {scenarioId}
                      </span>
                      <span className="text-[10.5px] font-semibold px-2 py-0.5 rounded-full bg-purple-100 text-purple-800">
                        {t(`adminShowcase.orchestrator.scenarios.${scenarioId}.badge`)}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-slate-900">
                      {t(`adminShowcase.orchestrator.scenarios.${scenarioId}.title`)}
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {t(`adminShowcase.orchestrator.scenarios.${scenarioId}.desc`)}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Seed & Reset Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-100">
              <button
                type="button"
                data-testid="btn-seed-scenario"
                disabled={isReadOnlyAudit || busyAction}
                onClick={handleSeedScenario}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs sm:text-sm font-bold shadow-xs transition-colors cursor-pointer"
              >
                <Play className="w-4 h-4" />
                <span>
                  {busyAction
                    ? t('adminShowcase.orchestrator.seedingBtn')
                    : t('adminShowcase.orchestrator.seedBtn')}
                </span>
              </button>

              <button
                type="button"
                data-testid="btn-reset-showcase"
                disabled={isReadOnlyAudit || busyAction}
                onClick={() => setShowResetConfirm(true)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-rose-300 bg-white hover:bg-rose-50 disabled:opacity-50 disabled:cursor-not-allowed text-rose-700 text-xs sm:text-sm font-bold transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>{t('adminShowcase.orchestrator.resetBtn')}</span>
              </button>
            </div>
          </div>

          {/* Seeded Summary */}
          {lastSeedResult && (
            <div
              data-testid="seed-summary-panel"
              className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 space-y-2.5 text-xs text-emerald-950"
            >
              <div className="flex items-center justify-between flex-wrap gap-2">
                <span className="font-bold text-sm flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                  <span>
                    {t('adminShowcase.orchestrator.lastSeedTitle')}: {lastSeedResult.scenario}
                  </span>
                </span>
                <span className="font-mono text-[11px] bg-white px-2.5 py-1 rounded border border-emerald-200">
                  Requests: {lastSeedResult.seeded?.requests ?? 0} | Assets: {lastSeedResult.seeded?.assets ?? 0} | Messages: {lastSeedResult.seeded?.messages ?? 0} | Logs: {lastSeedResult.seeded?.routineLogs ?? 0}
                </span>
              </div>
              {Array.isArray(lastSeedResult.requestIds) && lastSeedResult.requestIds.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-[11px] text-emerald-800 font-medium">
                    {t('adminShowcase.orchestrator.openRequestHint')}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {lastSeedResult.requestIds.map((reqId) => (
                      <button
                        key={reqId}
                        type="button"
                        onClick={() => onViewRequest?.(reqId)}
                        className="font-mono text-[11px] font-bold px-2.5 py-1 rounded-lg bg-white hover:bg-emerald-100 text-emerald-800 border border-emerald-300 cursor-pointer"
                      >
                        {reqId}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Reset Summary */}
          {lastResetResult && (
            <div
              data-testid="reset-summary-panel"
              className="bg-slate-100 border border-slate-300 rounded-xl p-4 text-xs text-slate-800 flex items-center justify-between flex-wrap gap-2"
            >
              <span className="font-bold">
                {t('adminShowcase.orchestrator.lastResetTitle')}
              </span>
              <span className="font-mono">
                Removed — Requests: {lastResetResult.removed?.requests ?? 0}, Assets: {lastResetResult.removed?.assets ?? 0}, Messages: {lastResetResult.removed?.messages ?? 0}, Logs: {lastResetResult.removed?.routineLogs ?? 0}
              </span>
            </div>
          )}
        </section>
      )}

      {/* ===================================================================== */}
      {/* TAB 3: BULK TRIAGE & LIVE WORKFLOW SIMULATOR                          */}
      {/* ===================================================================== */}
      {activeSubTab === 'triage' && (
        <section
          role="tabpanel"
          id="admin-panel-triage"
          aria-labelledby="admin-tab-triage"
          className="space-y-4"
        >
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs space-y-3">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                {t('adminShowcase.triage.title')}
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                {t('adminShowcase.triage.subtitle')}
              </p>
            </div>

            {/* Filters */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={triageSearch}
                  onChange={(e) => setTriageSearch(e.target.value)}
                  placeholder={t('adminShowcase.triage.searchPlaceholder')}
                  aria-label={t('adminShowcase.triage.searchPlaceholder')}
                  className="w-full pl-8 pr-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-slate-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <select
                value={triageStatusFilter}
                onChange={(e) => setTriageStatusFilter(e.target.value)}
                aria-label={t('common.status')}
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
              >
                <option value="ALL">{t('adminShowcase.triage.allStatuses')}</option>
                <option value="ACTIONABLE">{t('adminShowcase.triage.actionableOnly')}</option>
                <option value="PENDING_HEAD">PENDING_HEAD</option>
                <option value="PENDING_IT">PENDING_IT</option>
                <option value="IN_PROGRESS">IN_PROGRESS</option>
                <option value="COMPLETED">COMPLETED</option>
                <option value="REJECTED">REJECTED</option>
                <option value="DRAFT">DRAFT</option>
              </select>

              <select
                value={triageFormFilter}
                onChange={(e) => setTriageFormFilter(e.target.value)}
                aria-label={t('common.formCode')}
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
              >
                <option value="ALL">{t('adminShowcase.triage.allForms')}</option>
                {FORM_CATALOG.map((f) => (
                  <option key={f.code} value={f.code}>
                    {f.code}
                  </option>
                ))}
              </select>
            </div>

            {/* Bulk Action Bar */}
            <div className="pt-3 border-t border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={allVisibleSelected}
                    onChange={toggleSelectAllVisible}
                    disabled={isReadOnlyAudit || actionableFilteredIds.length === 0}
                    className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                  />
                  <span>{t('adminShowcase.triage.selectAll')}</span>
                </label>

                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                  {t('adminShowcase.triage.selectedCount').replace('{count}', String(selectedIds.length))}
                </span>

                <label className="inline-flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={completeImmediately}
                    onChange={(e) => setCompleteImmediately(e.target.checked)}
                    disabled={isReadOnlyAudit}
                    className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                  />
                  <span>{t('adminShowcase.triage.completeImmediatelyLabel')}</span>
                </label>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                <input
                  type="text"
                  data-testid="bulk-triage-comment"
                  value={triageComment}
                  onChange={(e) => {
                    setTriageComment(e.target.value);
                    if (triageError) setTriageError('');
                  }}
                  disabled={isReadOnlyAudit}
                  placeholder={t('adminShowcase.triage.commentPlaceholder')}
                  className="px-3 py-1.5 text-xs border border-slate-300 rounded-lg min-w-[220px] disabled:bg-slate-100"
                />
                <button
                  type="button"
                  data-testid="btn-bulk-approve"
                  disabled={isReadOnlyAudit || busyAction || selectedIds.length === 0}
                  onClick={() => handleBulkTriage('APPROVE')}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-bold cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{t('adminShowcase.triage.bulkApproveBtn')}</span>
                </button>
                <button
                  type="button"
                  data-testid="btn-bulk-reject"
                  disabled={isReadOnlyAudit || busyAction || selectedIds.length === 0}
                  onClick={() => handleBulkTriage('REJECT')}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-bold cursor-pointer"
                >
                  <XCircle className="w-3.5 h-3.5" />
                  <span>{t('adminShowcase.triage.bulkRejectBtn')}</span>
                </button>
              </div>
            </div>

            {triageError && (
              <div role="alert" className="text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
                {triageError}
              </div>
            )}

            {lastBulkResult && (
              <div
                data-testid="bulk-triage-result"
                className="text-xs bg-slate-50 border border-slate-200 rounded-lg p-3 space-y-1"
              >
                <div className="font-bold text-slate-900">
                  {t('adminShowcase.triage.bulkResultTitle')}: {lastBulkResult.action} ({lastBulkResult.succeededCount}/{lastBulkResult.totalRequested})
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {(lastBulkResult.results || []).map((item) => (
                    <span
                      key={item.id}
                      className={`font-mono text-[11px] px-2 py-0.5 rounded border ${
                        item.ok
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : 'bg-rose-50 text-rose-800 border-rose-200'
                      }`}
                    >
                      {item.id}: {item.ok ? `${item.previousStatus} → ${item.newStatus}` : item.error}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Queue Rows with 4-stage Stepper & Signature Hash */}
          {filteredQueue.length === 0 ? (
            <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-xs text-slate-500">
              {t('adminShowcase.triage.noQueue')}
            </div>
          ) : (
            <div className="space-y-2.5">
              {filteredQueue.map((req) => {
                const actionable = isActionableStatus(req.status);
                const latestHash = getLatestSignatureHash(req);
                const isChecked = selectedIds.includes(req.id);

                return (
                  <div
                    key={req.id}
                    data-testid={`triage-row-${req.id}`}
                    className="bg-white rounded-xl border border-slate-200 p-3.5 sm:p-4 shadow-2xs space-y-3"
                  >
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                      <div className="flex items-start gap-3 min-w-0">
                        <input
                          type="checkbox"
                          aria-label={`Select ${req.id}`}
                          disabled={!actionable || isReadOnlyAudit}
                          checked={isChecked}
                          onChange={() => toggleSelectRow(req.id)}
                          className="mt-1 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 disabled:opacity-40"
                        />
                        <div className="min-w-0 space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-mono text-xs font-bold text-slate-900">
                              {req.id}
                            </span>
                            <span className="font-mono text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                              {formatFormCode(req.formCode)}
                            </span>
                            <StatusBadge status={req.status} />
                            {latestHash && (
                              <span
                                data-testid={`sig-hash-${req.id}`}
                                title={t('adminShowcase.triage.latestHashLabel')}
                                className="font-mono text-[10.5px] font-semibold px-2 py-0.5 rounded bg-purple-50 text-purple-800 border border-purple-200"
                              >
                                {latestHash}
                              </span>
                            )}
                          </div>
                          <p className="text-xs sm:text-sm font-bold text-slate-800 truncate">
                            {req.title || req.formTitle}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            {req.requesterName || '-'} • {req.department || '-'}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0 justify-end">
                        <button
                          type="button"
                          onClick={() => onViewRequest?.(req.id)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>{t('adminShowcase.triage.viewFormBtn')}</span>
                        </button>

                        <button
                          type="button"
                          data-testid={`btn-advance-${req.id}`}
                          disabled={!actionable || isReadOnlyAudit || busyAction}
                          onClick={() => handleAdvanceOneStep(req.id)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-45 disabled:cursor-not-allowed text-white text-xs font-bold shadow-2xs cursor-pointer"
                        >
                          <FastForward className="w-3.5 h-3.5" />
                          <span>{t('adminShowcase.triage.advanceStepBtn')}</span>
                        </button>
                      </div>
                    </div>

                    {/* Inline 4-Stage Stepper */}
                    <div className="grid grid-cols-4 gap-1.5 pt-2 border-t border-slate-100">
                      {WORKFLOW_STAGE_ORDER.map((stage) => {
                        const state = getStageState(req, stage);
                        const style =
                          state === 'APPROVED'
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : state === 'REJECTED'
                              ? 'bg-rose-50 text-rose-800 border-rose-200'
                              : state === 'PENDING'
                                ? 'bg-amber-50 text-amber-800 border-amber-200 font-bold'
                                : 'bg-slate-50 text-slate-400 border-slate-200';
                        return (
                          <div
                            key={stage}
                            className={`px-2 py-1 rounded-md border text-[10.5px] text-center truncate ${style}`}
                          >
                            {t(`adminShowcase.triage.stages.${stage}`)} ({state})
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* ===================================================================== */}
      {/* TAB 4: RBAC SoD MATRIX & LIVE AUDIT TRAIL                             */}
      {/* ===================================================================== */}
      {activeSubTab === 'governance' && (
        <section
          role="tabpanel"
          id="admin-panel-governance"
          aria-labelledby="admin-tab-governance"
          className="space-y-4"
        >
          {/* Current Actor & Export Bar */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="space-y-1">
              <h2 className="text-base font-bold text-slate-900">
                {t('adminShowcase.governance.matrixTitle')}
              </h2>
              <p className="text-xs text-slate-600">
                {t('adminShowcase.governance.matrixSubtitle')}
              </p>
              {rolesMatrix?.currentActor && (
                <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px]">
                  <span className="font-mono font-bold px-2 py-0.5 rounded bg-purple-100 text-purple-900 border border-purple-200">
                    {t('adminShowcase.governance.currentActorLabel')}: {rolesMatrix.currentActor.empCode} ({rolesMatrix.currentActor.roleCode})
                  </span>
                  <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 font-semibold">
                    {t('adminShowcase.governance.readAllowed')}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded border font-semibold ${
                      rolesMatrix.currentActor.canWriteAdminShowcase
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : 'bg-amber-50 text-amber-800 border-amber-200'
                    }`}
                  >
                    {rolesMatrix.currentActor.canWriteAdminShowcase
                      ? t('adminShowcase.governance.writeAllowed')
                      : t('adminShowcase.governance.readOnlyFlag')}
                  </span>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                data-testid="btn-export-snapshot"
                onClick={handleExportSnapshotJson}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold cursor-pointer"
              >
                <FileJson className="w-3.5 h-3.5" />
                <span>{t('adminShowcase.governance.exportSnapshotBtn')}</span>
              </button>
              <button
                type="button"
                data-testid="btn-export-audit-csv"
                onClick={handleExportAuditCsv}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{t('adminShowcase.governance.exportCsvBtn')}</span>
              </button>
            </div>
          </div>

          {/* 9-Role Permission Matrix */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 font-bold">
                  <tr>
                    <th scope="col" className="py-2.5 px-3 whitespace-nowrap sticky left-0 bg-slate-50 z-10">
                      {t('adminShowcase.governance.roleCol')}
                    </th>
                    {(rolesMatrix?.permissionKeys || []).map((perm) => (
                      <th
                        key={perm}
                        scope="col"
                        className="py-2.5 px-2 text-center font-mono text-[10.5px] whitespace-nowrap"
                      >
                        {perm}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(rolesMatrix?.roles || []).map((roleRow) => {
                    const isCurrent =
                      roleRow.roleCode ===
                      (rolesMatrix?.currentActor?.roleCode || roleCode);
                    const permSet = new Set(roleRow.permissions || []);
                    return (
                      <tr
                        key={roleRow.roleCode}
                        data-testid={`matrix-row-${roleRow.roleCode}`}
                        className={isCurrent ? 'bg-purple-50/70 font-semibold' : 'hover:bg-slate-50'}
                      >
                        <td className="py-2 px-3 whitespace-nowrap sticky left-0 bg-inherit">
                          <div className="flex items-center gap-1.5">
                            <span className="font-mono font-bold text-slate-900">
                              {roleRow.roleCode}
                            </span>
                            {isCurrent && (
                              <span className="text-[10px] px-1.5 py-0.5 rounded bg-purple-700 text-white font-bold">
                                YOU
                              </span>
                            )}
                          </div>
                          <div className="text-[10.5px] text-slate-500">{roleRow.roleNameTh}</div>
                        </td>
                        {(rolesMatrix?.permissionKeys || []).map((perm) => (
                          <td key={perm} className="py-2 px-2 text-center">
                            {permSet.has(perm) ? (
                              <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 font-bold">
                                ✓
                              </span>
                            ) : (
                              <span className="text-slate-300">—</span>
                            )}
                          </td>
                        ))}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Live Audit Trail Stream */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h3 className="text-sm font-bold text-slate-900">
                {t('adminShowcase.governance.auditTitle')} ({auditTrails.length})
              </h3>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  data-testid="audit-action-filter"
                  value={auditActionFilter}
                  onChange={(e) => setAuditActionFilter(e.target.value)}
                  aria-label={t('adminShowcase.governance.actionCol')}
                  className="px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                >
                  {AUDIT_ACTION_TYPES.map((act) => (
                    <option key={act} value={act}>
                      {act === 'ALL' ? t('adminShowcase.governance.actionFilterAll') : act}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  data-testid="audit-request-filter"
                  value={auditRequestFilter}
                  onChange={(e) => setAuditRequestFilter(e.target.value)}
                  placeholder={t('adminShowcase.governance.requestFilterPlaceholder')}
                  className="px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-slate-50 focus:bg-white"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 font-bold">
                  <tr>
                    <th scope="col" className="py-2 px-3">{t('adminShowcase.governance.timestampCol')}</th>
                    <th scope="col" className="py-2 px-3">{t('adminShowcase.governance.actionCol')}</th>
                    <th scope="col" className="py-2 px-3">{t('adminShowcase.governance.requestCol')}</th>
                    <th scope="col" className="py-2 px-3">{t('adminShowcase.governance.actorCol')}</th>
                    <th scope="col" className="py-2 px-3 text-right">{t('adminShowcase.governance.detailsCol')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {auditTrails.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-slate-400">
                        {t('adminShowcase.governance.noAuditEvents')}
                      </td>
                    </tr>
                  ) : (
                    auditTrails.map((ev) => {
                      const isExpanded = Boolean(expandedAuditIds[ev.id]);
                      return (
                        <React.Fragment key={ev.id}>
                          <tr className="hover:bg-slate-50">
                            <td className="py-2 px-3 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                              {ev.createdAt ? String(ev.createdAt).replace('T', ' ').slice(0, 19) : '-'}
                            </td>
                            <td className="py-2 px-3 whitespace-nowrap">
                              <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-800 border border-slate-200">
                                {ev.actionType}
                              </span>
                            </td>
                            <td className="py-2 px-3 font-mono text-[11px] text-emerald-700 whitespace-nowrap">
                              {ev.requestId || '—'}
                            </td>
                            <td className="py-2 px-3 text-slate-700 whitespace-nowrap">
                              {ev.actorEmpCode ? `${ev.actorEmpCode} • ` : ''}
                              {ev.actorName || '-'}
                            </td>
                            <td className="py-2 px-3 text-right whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedAuditIds((prev) => ({
                                    ...prev,
                                    [ev.id]: !prev[ev.id],
                                  }))
                                }
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-mono text-[11px] cursor-pointer"
                              >
                                {isExpanded ? (
                                  <ChevronDown className="w-3 h-3" />
                                ) : (
                                  <ChevronRight className="w-3 h-3" />
                                )}
                                <span>
                                  {isExpanded
                                    ? t('adminShowcase.governance.hideDetails')
                                    : t('adminShowcase.governance.showDetails')}
                                </span>
                              </button>
                            </td>
                          </tr>
                          {isExpanded && (
                            <tr className="bg-slate-50/80">
                              <td colSpan={5} className="px-3 py-2">
                                <pre className="text-[11px] font-mono text-slate-700 overflow-x-auto bg-white border border-slate-200 rounded-lg p-2.5">
                                  {JSON.stringify(ev.details || {}, null, 2)}
                                </pre>
                              </td>
                            </tr>
                          )}
                        </React.Fragment>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* Confirm Reset Dialog */}
      <ConfirmDialog
        isOpen={showResetConfirm}
        title={t('adminShowcase.orchestrator.resetConfirmTitle')}
        message={t('adminShowcase.orchestrator.resetConfirmMsg')}
        type="danger"
        confirmText={t('adminShowcase.orchestrator.resetConfirmBtn')}
        cancelText={t('common.cancel')}
        isLoading={busyAction}
        onConfirm={handleConfirmReset}
        onCancel={() => setShowResetConfirm(false)}
      />
    </div>
  );
}
