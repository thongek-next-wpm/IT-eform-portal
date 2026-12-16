import React, { Suspense, lazy, useEffect, useState } from 'react';
const Form001ComputerAccount = lazy(() => import('../components/forms/Form001ComputerAccount'));
const Form002ServiceRepair = lazy(() => import('../components/forms/Form002ServiceRepair'));
const Form003ITRequest = lazy(() => import('../components/forms/Form003ITRequest'));
const Form004AssetHandover = lazy(() => import('../components/forms/Form004AssetHandover'));
const Form005ResetPassword = lazy(() => import('../components/forms/Form005ResetPassword'));
const Form006MediaDisposal = lazy(() => import('../components/forms/Form006MediaDisposal'));
const Form007DataTransfer = lazy(() => import('../components/forms/Form007DataTransfer'));
const Form008ComputerChecklist = lazy(() => import('../components/forms/Form008ComputerChecklist'));
import StatusBadge from '../components/common/StatusBadge';
import { FORM_CATALOG, canUserApproveRequest, formatFormCode } from '../data/masterData';
import {
  ArrowLeft,
  Printer,
  Save,
  Send,
  CheckCircle,
  XCircle,
  PenTool,
  ShieldCheck,
  FileText,
  AlertCircle,
} from 'lucide-react';
import { buildUserFormDefaults, normalizeRequesterName } from '../utils/requester';
import { validateForm } from '../utils/validation';
import ConfirmDialog from '../components/common/ConfirmDialog';
import { useLanguage } from '../i18n/LanguageContext';

export default function FormDetailPage({
  request = null,
  newFormCode = null,
  initialFormData = null,
  isGuestMode = false,
  readOnly = false,
  currentUser = null,
  currentRole = 'REQUESTER',
  onBack,
  onSave,
  onSubmit,
  onApprove,
  onReject,
}) {
  const { t, isEn } = useLanguage();
  const formCode = request ? request.formCode : newFormCode || 'IMH-IT-001';
  const formMeta = FORM_CATALOG.find((f) => f.code === formCode) || {
    code: formCode,
    title: 'แบบฟอร์มมาตรฐานด้านไอที',
  };

  const [formData, setFormData] = useState(() =>
    request ? request.formData : buildUserFormDefaults(currentUser, initialFormData)
  );

  useEffect(() => {
    setValidationErrors([]);
    setFormData(
      request ? request.formData : buildUserFormDefaults(currentUser, initialFormData)
    );
  }, [request, newFormCode, initialFormData, currentUser]);
  const [isDigitalSign, setIsDigitalSign] = useState(true);
  const [rejectionComment, setRejectionComment] = useState('');
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [showApproveModal, setShowApproveModal] = useState(false);
  const [validationErrors, setValidationErrors] = useState([]);

  const status = request ? request.status : 'DRAFT';

  // Determine permissions
  const canApprove = Boolean(
    !readOnly &&
      request &&
      canUserApproveRequest(
        currentUser || { roleCode: currentRole, role: currentRole },
        request
      )
  );

  const handlePrint = () => {
    window.print();
  };

  const handleSaveDraft = () => {
    onSave({
      ...request,
      formCode,
      title: request ? request.title : `${formMeta.title}`,
      department: formData.department || 'แผนกทั่วไป',
      requesterName: normalizeRequesterName(formData, currentUser),
      status: 'DRAFT',
      formData,
    });
  };

  const handleSubmitRequest = () => {
    const resolvedRequesterName = normalizeRequesterName(formData, currentUser);
    const dataToValidate = currentUser
      ? {
          ...formData,
          requesterName: formData.requesterName || resolvedRequesterName,
        }
      : formData;
    const validation = validateForm(formCode, dataToValidate);
    if (!validation.isValid) {
      setValidationErrors(validation.missingLabels);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setValidationErrors([]);

    onSubmit({
      ...request,
      formCode,
      title: request ? request.title : `${formMeta.title}`,
      department: formData.department || 'แผนกทั่วไป',
      requesterName: resolvedRequesterName,
      status: 'PENDING_HEAD',
      formData: dataToValidate,
    });
  };

  const renderFormContent = () => {
    const commonProps = {
      formData,
      onChange: readOnly ? () => {} : setFormData,
      readOnly: Boolean(readOnly),
      isDigitalSign,
      currentRole,
      // Real workflow decisions from the backend — the only source of digital signatures.
      workflowApprovals:
        request && Array.isArray(request.approvals) ? request.approvals : [],
    };

    switch (formCode) {
      case 'IMH-IT-001':
        return <Form001ComputerAccount {...commonProps} />;
      case 'IMH-IT-002':
        return <Form002ServiceRepair {...commonProps} />;
      case 'IMH-IT-003':
        return <Form003ITRequest {...commonProps} />;
      case 'IMH-IT-004':
        return <Form004AssetHandover {...commonProps} />;
      case 'IMH-IT-005':
        return <Form005ResetPassword {...commonProps} />;
      case 'IMH-IT-006':
        return <Form006MediaDisposal {...commonProps} />;
      case 'IMH-IT-007':
        return <Form007DataTransfer {...commonProps} />;
      case 'IMH-IT-008':
        return <Form008ComputerChecklist {...commonProps} />;
      default:
        return (
          <div>
            {t('formDetail.formNotFound')}: {formCode}
          </div>
        );
    }
  };

  return (
    <div className="space-y-4">
      {/* Top Action Toolbar (Hidden during print) */}
      <div className="no-print bg-white rounded-xl border border-slate-200 py-3 px-3.5 sm:px-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
        {/* Left: Back & Form Meta */}
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            onClick={onBack}
            className="p-2 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-600 transition-colors shrink-0 cursor-pointer"
            title={t('formDetail.backToList')}
            aria-label={t('formDetail.backToList')}
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="font-mono text-[11px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-100 shrink-0">
                {formatFormCode(formCode)}
              </span>
              <StatusBadge status={status} />
              {request && (
                <span className="text-[11px] font-mono text-slate-400">
                  ID: {request.id}
                </span>
              )}
              {readOnly && (
                <span
                  data-testid="form-detail-readonly-badge"
                  className="text-[10.5px] font-bold px-2 py-0.5 rounded bg-teal-50 text-teal-800 border border-teal-200"
                >
                  {t('formDetail.readOnlyBadge')}
                </span>
              )}
            </div>
            <h1 className="text-xs sm:text-sm font-bold text-slate-900 truncate mt-0.5">
              {isEn ? formMeta.titleEn || t(`formShortNames.${formCode}`, formMeta.title) : formMeta.title}
            </h1>
          </div>
        </div>

        {/* Right: Actions (Sign mode, Save, Submit, Approve, Print) */}
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Toggle Digital vs Wet-ink Sign */}
          <button
            type="button"
            onClick={() => setIsDigitalSign(!isDigitalSign)}
            className={`inline-flex items-center gap-1 px-3 py-1.5 sm:py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
              isDigitalSign
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                : 'bg-slate-100 text-slate-700 border-slate-300'
            }`}
            title={t('formDetail.signModeTooltip')}
          >
            {isDigitalSign ? (
              <>
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>{t('formDetail.signDigital')}</span>
              </>
            ) : (
              <>
                <PenTool className="w-3.5 h-3.5 text-slate-600" />
                <span>{t('formDetail.signWetInk')}</span>
              </>
            )}
          </button>

          {/* Print Button */}
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1 px-3 py-1.5 sm:py-2 rounded-lg text-xs font-bold bg-slate-800 text-white hover:bg-slate-900 shadow-xs transition-colors cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>{t('formDetail.printBtn')}</span>
          </button>

          {/* Save Draft */}
          {!readOnly && !isGuestMode && onSave && (!request || status === 'DRAFT') && (
            <button
              type="button"
              onClick={handleSaveDraft}
              className="inline-flex items-center gap-1 px-3 py-1.5 sm:py-2 rounded-lg text-xs font-medium border border-slate-300 text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{t('formDetail.saveDraftBtn')}</span>
            </button>
          )}

          {/* Submit Request */}
          {!readOnly && (!request || status === 'DRAFT') && (
            <button
              type="button"
              onClick={handleSubmitRequest}
              className="inline-flex items-center gap-1 px-3.5 py-1.5 sm:py-2 rounded-lg text-xs font-bold bg-emerald-700 text-white hover:bg-emerald-800 shadow-xs transition-colors cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{t('formDetail.submitBtn')}</span>
            </button>
          )}

          {/* Approve / Reject Actions */}
          {canApprove && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setShowApproveModal(true)}
                className="inline-flex items-center gap-1 px-3 py-1.5 sm:py-2 rounded-lg text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700 shadow-xs transition-colors cursor-pointer"
              >
                <CheckCircle className="w-3.5 h-3.5" />
                <span>{t('formDetail.approveBtn')}</span>
              </button>
              <button
                type="button"
                onClick={() => setShowRejectModal(true)}
                className="inline-flex items-center gap-1 px-3 py-1.5 sm:py-2 rounded-lg text-xs font-bold bg-rose-600 text-white hover:bg-rose-700 shadow-xs transition-colors cursor-pointer"
              >
                <XCircle className="w-3.5 h-3.5" />
                <span>{t('formDetail.rejectBtn')}</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Workflow Status Strip & Rejection Reason Callout (Hidden during print) */}
      {request && status !== 'DRAFT' && (() => {
        const rejectionEntry = Array.isArray(request.approvals)
          ? [...request.approvals].reverse().find((a) => a?.status === 'REJECTED')
          : null;
        const rejectionNote =
          rejectionEntry?.comments ||
          request.rejectionReason ||
          request.comments ||
          '';
        const rejectedBy = rejectionEntry?.approverName || '';

        if (status === 'REJECTED') {
          return (
            <div className="no-print max-w-4xl mx-auto bg-rose-50 border border-rose-200 rounded-xl p-3.5 sm:p-4 flex items-start gap-3 shadow-xs">
              <XCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <div className="text-xs text-rose-900 space-y-0.5">
                <p className="font-bold text-sm text-rose-900">
                  {t('formDetail.rejectedTitle')}
                  {rejectedBy ? ` (${t('formDetail.rejectedByPrefix')} ${rejectedBy})` : ''}
                </p>
                <p className="text-rose-800">
                  <span className="font-semibold">{t('formDetail.rejectionReasonLabel')}</span>{' '}
                  {rejectionNote || t('formDetail.rejectionReasonEmpty')}
                </p>
              </div>
            </div>
          );
        }

        const currentIdx =
          status === 'COMPLETED'
            ? 3
            : status === 'IN_PROGRESS' || status === 'PENDING_IT'
            ? 2
            : 1; // PENDING_HEAD
        const flowSteps = isEn
          ? [
              '1. Submitted',
              '2. Head Approval',
              '3. IT Processing',
              '4. Completed',
            ]
          : [
              '1. ยื่นคำขอแล้ว',
              '2. หัวหน้าอนุมัติ',
              '3. ฝ่าย IT ดำเนินการ',
              '4. เสร็จสมบูรณ์',
            ];

        return (
          <div className="no-print max-w-4xl mx-auto bg-white border border-slate-200 rounded-xl px-4 py-2.5 shadow-2xs">
            <div className="flex items-center justify-between gap-2 overflow-x-auto no-scrollbar">
              {flowSteps.map((label, idx) => {
                const isDone = idx < currentIdx || (idx === 3 && status === 'COMPLETED');
                const isCurrent = idx === currentIdx && status !== 'COMPLETED';
                return (
                  <React.Fragment key={label}>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span
                        className={`w-5 h-5 rounded-full text-[10px] font-bold flex items-center justify-center ${
                          isDone
                            ? 'bg-emerald-600 text-white'
                            : isCurrent
                            ? 'bg-amber-500 text-white ring-2 ring-amber-200'
                            : 'bg-slate-100 text-slate-400'
                        }`}
                      >
                        {isDone ? '✓' : idx + 1}
                      </span>
                      <span
                        className={`text-[11px] whitespace-nowrap ${
                          isDone
                            ? 'text-emerald-800 font-semibold'
                            : isCurrent
                            ? 'text-amber-800 font-bold'
                            : 'text-slate-400'
                        }`}
                      >
                        {label}
                      </span>
                    </div>
                    {idx < flowSteps.length - 1 && (
                      <div
                        className={`flex-1 h-0.5 min-w-4 ${
                          idx < currentIdx ? 'bg-emerald-500' : 'bg-slate-200'
                        }`}
                      />
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          </div>
        );
      })()}

      {/* Helpful Guidance for New / Draft Forms */}
      {!readOnly && (!request || status === 'DRAFT') && !isGuestMode && (
        <div className="no-print max-w-4xl mx-auto bg-emerald-50/70 border border-emerald-200/80 rounded-xl px-3.5 py-2 text-[11.5px] text-emerald-900 flex items-center gap-2">
          <FileText className="w-4 h-4 text-emerald-700 shrink-0" />
          <span>
            {t('formDetail.draftGuideStart')}{' '}
            <strong>&quot;{t('formDetail.submitBtn')}&quot;</strong>{' '}
            {t('formDetail.draftGuideMid')}{' '}
            <strong>&quot;{t('formDetail.saveDraftBtn')}&quot;</strong>{' '}
            {t('formDetail.draftGuideEnd')}
          </span>
        </div>
      )}

      {/* Validation Warning Banner */}
      {validationErrors.length > 0 && (
        <div className="max-w-4xl mx-auto mb-4 bg-rose-50 border border-rose-200 rounded-xl p-3 sm:p-4 text-xs text-rose-800 flex items-start gap-2.5 shadow-xs no-print">
          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="font-bold text-rose-900 text-sm">{t('formDetail.validationTitle')}</p>
            <ul className="mt-1.5 list-disc list-inside space-y-0.5 text-rose-700">
              {validationErrors.map((label, idx) => (
                <li key={idx}>
                  {t('formDetail.validationMissingPrefix')}{' '}
                  <span className="font-semibold">{label}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Main Form Component */}
      <div className="max-w-4xl mx-auto overflow-x-auto min-w-0 pb-2">
        <Suspense
          fallback={
            <div className="bg-white rounded-xl border border-slate-200 p-10 flex items-center justify-center gap-3 text-sm text-slate-500">
              <div className="w-5 h-5 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin" />
              <span>{t('common.loading')}</span>
            </div>
          }
        >
          {renderFormContent()}
        </Suspense>
      </div>

      {/* Prominent Bottom Approval Action Bar (for Dept Head / Manager / IT Approvers) */}
      {canApprove && (
        <div className="no-print max-w-4xl mx-auto bg-amber-50/90 border-2 border-amber-300 rounded-2xl p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-xs">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                {t('formDetail.awaitingYourApproval')} ({request?.id})
              </h3>
              <p className="text-xs text-slate-700 mt-0.5">
                {String(currentUser?.roleCode || currentRole).toUpperCase() === 'DEPT_HEAD'
                  ? t('formDetail.deptHeadApprovalHint')
                  : t('formDetail.generalApprovalHint')}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0 justify-end">
            <button
              type="button"
              onClick={() => setShowRejectModal(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bg-white border border-rose-300 text-rose-700 hover:bg-rose-50 transition-colors cursor-pointer"
            >
              <XCircle className="w-4 h-4" />
              <span>{t('formDetail.rejectBtn')}</span>
            </button>
            <button
              type="button"
              onClick={() => setShowApproveModal(true)}
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs sm:text-sm font-bold bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm transition-colors cursor-pointer"
            >
              <CheckCircle className="w-4 h-4" />
              <span>{t('formDetail.approveAndSignBtn')}</span>
            </button>
          </div>
        </div>
      )}

      {/* Approve Confirmation Modal */}
      <ConfirmDialog
        isOpen={showApproveModal}
        title={t('formDetail.approveDialogTitle')}
        message={t('formDetail.approveDialogMessage').replace('{id}', request?.id || '')}
        type="success"
        confirmText={t('formDetail.approveDialogConfirm')}
        cancelText={t('common.cancel')}
        onConfirm={() => {
          setShowApproveModal(false);
          onApprove(request.id);
        }}
        onCancel={() => setShowApproveModal(false)}
      />

      {/* Reject Modal */}
      {showRejectModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-50 flex items-center justify-center p-4 no-print">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-200">
            <h3 className="text-base font-bold text-slate-900 mb-2">
              {t('formDetail.rejectModalTitle')}
            </h3>
            <div className="flex flex-wrap gap-1.5 mb-2.5">
              {[
                t('formDetail.rejectPresetIncomplete'),
                t('formDetail.rejectPresetNeedDetails'),
                t('formDetail.rejectPresetPolicy'),
              ].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setRejectionComment(preset)}
                  className="text-[11px] px-2 py-1 rounded-md bg-slate-100 hover:bg-rose-50 hover:text-rose-700 text-slate-600 border border-slate-200 transition-colors cursor-pointer"
                >
                  + {preset}
                </button>
              ))}
            </div>
            <textarea
              rows={3}
              placeholder={t('formDetail.rejectPlaceholder')}
              value={rejectionComment}
              onChange={(e) => setRejectionComment(e.target.value)}
              className="w-full border border-slate-300 rounded-xl p-2.5 text-xs mb-4 focus:ring-2 focus:ring-rose-500"
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowRejectModal(false)}
                className="px-3 py-1.5 rounded-lg text-xs font-medium text-slate-600 hover:bg-slate-100"
              >
                {t('common.cancel')}
              </button>
              <button
                onClick={() => {
                  onReject(request.id, rejectionComment);
                  setShowRejectModal(false);
                }}
                className="px-3 py-1.5 rounded-lg text-xs font-bold bg-rose-600 text-white hover:bg-rose-700"
              >
                {t('formDetail.rejectConfirmBtn')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

