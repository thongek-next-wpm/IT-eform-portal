import React, { useState } from 'react';
import PrintHeader from '../common/PrintHeader';
import SignatureBox from '../common/SignatureBox';
import { FormStepperBar, FormStepperNav } from '../common/FormStepper';
import { DEPARTMENTS, isExecutiveOrAdminRole } from '../../data/masterData';
import { getHandSignatureProps, getSignatureProps } from '../../utils/approvals';
import { useLanguage } from '../../i18n/LanguageContext';
import { User, ClipboardList, ShieldCheck } from 'lucide-react';

export default function Form003ITRequest({
  formData = {},
  onChange = () => {},
  readOnly = false,
  isDigitalSign = true,
  currentRole = 'REQUESTER',
  workflowApprovals = [],
}) {
  const { t } = useLanguage();
  const [currentStep, setCurrentStep] = useState(1);

  const STEPS = [
    { id: 1, title: t('forms.f003.step1Title'), desc: t('forms.f003.step1Desc'), icon: User },
    { id: 2, title: t('forms.f003.step2Title'), desc: t('forms.f003.step2Desc'), icon: ClipboardList },
    { id: 3, title: t('forms.f003.step3Title'), desc: t('forms.f003.step3Desc'), icon: ShieldCheck },
  ];
  const data = {
    requestDate: formData.requestDate || new Date().toISOString().split('T')[0],
    name: formData.name || '',
    position: formData.position || '',
    department: formData.department || DEPARTMENTS[0],
    phone: formData.phone || '',
    purposes: {
      buyHardware: false,
      installSoftware: false,
      requestEmail: false,
      requestInternet: false,
      requestPhone: false,
      requestAccess: false,
      other: false,
      ...formData.purposes,
    },
    purposeDetails: formData.purposeDetails || '',
    reasons: formData.reasons || '',
    approvals: {
      requesterSign: '',
      requesterDate: '',
      deptHeadOpinion: '',
      deptHeadApproved: null,
      deptHeadSign: '',
      deptHeadDate: '',
      itOpinion: '',
      itFeasible: true,
      itStaffSign: '',
      itStaffDate: '',
      executiveSign: '',
      executivePosition: 'ประธานเจ้าหน้าที่บริหาร (CEO)',
      executiveDate: '',
      executiveApproved: null,
      ...formData.approvals,
    },
  };

  const isDeptHead = currentRole === 'DEPT_HEAD' || currentRole === 'IT_HEAD';
  const isExecutive = isExecutiveOrAdminRole(currentRole);
  const hasItReview = Boolean(data.approvals.itOpinion || data.approvals.itStaffSign);

  const deptHeadSig = getSignatureProps(
    workflowApprovals,
    ['DEPT_HEAD'],
    {
      signerName: data.approvals.deptHeadSign,
      date: data.approvals.deptHeadDate,
    },
    isDigitalSign,
  );
  const itSig = getSignatureProps(
    workflowApprovals,
    ['IT_ACTION'],
    {
      signerName: data.approvals.itStaffSign,
      date: data.approvals.itStaffDate,
    },
    isDigitalSign,
  );
  const executiveSig = getSignatureProps(
    workflowApprovals,
    ['EXECUTIVE'],
    {
      signerName: data.approvals.executiveSign,
      position: formData.approvals?.executivePosition || t('forms.f003.sigExecutivePos'),
      date: data.approvals.executiveDate,
    },
    isDigitalSign,
  );

  const updateField = (key, val) => {
    if (readOnly) return;
    onChange({ ...data, [key]: val });
  };

  const updatePurpose = (key, val) => {
    if (readOnly) return;
    onChange({
      ...data,
      purposes: { ...data.purposes, [key]: val },
    });
  };

  const updateApprovals = (key, val) => {
    onChange({
      ...data,
      approvals: { ...data.approvals, [key]: val },
    });
  };

  return (
    <div className="bg-white p-6 sm:p-8 rounded-xl shadow-xs border border-slate-200 a4-print-container">
      {/* Header */}
      <PrintHeader
        formCode="IMH-IT-003"
        titleTh="แบบฟอร์มร้องขอดำเนินการด้าน IT"
        titleEn="IT Service Request Form"
      />

      <FormStepperBar steps={STEPS} currentStep={currentStep} onStepClick={setCurrentStep} />

      {/* Step 1: ส่วนผู้ร้องขอ */}
      <div className={`mb-5 print:mb-3 ${currentStep === 1 ? 'block' : 'hidden print:block'}`}>
        <div className="bg-slate-100 px-3 py-1.5 rounded font-bold text-slate-800 text-xs sm:text-sm mb-3 flex items-center justify-between border-l-4 border-indigo-600 print:bg-slate-200">
          <span>{t('forms.f003.sec1Title')}</span>
          <span className="text-xs font-normal text-slate-500 print:text-black">
            {t('forms.f003.sec1Sub')}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs mb-3">
          <div>
            <label className="block text-slate-600 font-medium mb-1">{t('forms.f003.requestDate')}</label>
            <input
              type="date"
              disabled={readOnly}
              value={data.requestDate}
              onChange={(e) => updateField('requestDate', e.target.value)}
              className="w-full border border-slate-300 rounded px-2 py-1 text-xs disabled:bg-slate-50"
            />
          </div>

          <div>
            <label className="block text-slate-600 font-medium mb-1">{t('forms.common.fullNameWithTitle')}</label>
            <input
              type="text"
              placeholder={t('forms.f003.requesterNamePlaceholder')}
              disabled={readOnly}
              value={data.name}
              onChange={(e) => updateField('name', e.target.value)}
              className="w-full border border-slate-300 rounded px-2 py-1 text-xs disabled:bg-slate-50"
            />
          </div>

          <div>
            <label className="block text-slate-600 font-medium mb-1">{t('forms.common.position')}</label>
            <input
              type="text"
              disabled={readOnly}
              value={data.position}
              onChange={(e) => updateField('position', e.target.value)}
              className="w-full border border-slate-300 rounded px-2 py-1 text-xs disabled:bg-slate-50"
            />
          </div>

          <div>
            <label className="block text-slate-600 font-medium mb-1">{t('forms.common.department')}</label>
            <select
              disabled={readOnly}
              value={data.department}
              onChange={(e) => updateField('department', e.target.value)}
              className="w-full border border-slate-300 rounded px-2 py-1 text-xs disabled:bg-slate-50"
            >
              {DEPARTMENTS.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-slate-600 font-medium mb-1">{t('forms.common.phone')}</label>
            <input
              type="text"
              placeholder={t('forms.f003.phonePlaceholder')}
              disabled={readOnly}
              value={data.phone}
              onChange={(e) => updateField('phone', e.target.value)}
              className="w-full border border-slate-300 rounded px-2 py-1 text-xs disabled:bg-slate-50"
            />
          </div>
        </div>

        {/* Purpose Checkboxes */}
        <div className="p-3 bg-slate-50 rounded border border-slate-200 mb-3 print:bg-white print:border-slate-800">
          <label className="block text-xs font-bold text-slate-800 mb-2">{t('forms.f003.purposesLabel')}</label>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 text-xs">
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                disabled={readOnly}
                checked={data.purposes.buyHardware}
                onChange={(e) => updatePurpose('buyHardware', e.target.checked)}
                className="rounded border-slate-300 text-indigo-600"
              />
              <span>{t('forms.f003.purposeBuyHardware')}</span>
            </label>

            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                disabled={readOnly}
                checked={data.purposes.installSoftware}
                onChange={(e) => updatePurpose('installSoftware', e.target.checked)}
                className="rounded border-slate-300 text-indigo-600"
              />
              <span>{t('forms.f003.purposeInstallSoftware')}</span>
            </label>

            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                disabled={readOnly}
                checked={data.purposes.requestEmail}
                onChange={(e) => updatePurpose('requestEmail', e.target.checked)}
                className="rounded border-slate-300 text-indigo-600"
              />
              <span>{t('forms.f003.purposeRequestEmail')}</span>
            </label>

            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                disabled={readOnly}
                checked={data.purposes.requestInternet}
                onChange={(e) => updatePurpose('requestInternet', e.target.checked)}
                className="rounded border-slate-300 text-indigo-600"
              />
              <span>{t('forms.f003.purposeRequestInternet')}</span>
            </label>

            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                disabled={readOnly}
                checked={data.purposes.requestPhone}
                onChange={(e) => updatePurpose('requestPhone', e.target.checked)}
                className="rounded border-slate-300 text-indigo-600"
              />
              <span>{t('forms.f003.purposeRequestPhone')}</span>
            </label>

            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                disabled={readOnly}
                checked={data.purposes.requestAccess}
                onChange={(e) => updatePurpose('requestAccess', e.target.checked)}
                className="rounded border-slate-300 text-indigo-600"
              />
              <span>{t('forms.f003.purposeRequestAccess')}</span>
            </label>

            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                disabled={readOnly}
                checked={data.purposes.other}
                onChange={(e) => updatePurpose('other', e.target.checked)}
                className="rounded border-slate-300 text-indigo-600"
              />
              <span>{t('forms.common.other')}</span>
            </label>
          </div>
        </div>

        {/* Details & Reasons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs mb-3">
          <div>
            <label className="block text-slate-700 font-bold mb-1">
              {t('forms.f003.purposeDetailsLabel')}
            </label>
            <textarea
              rows={3}
              placeholder={t('forms.f003.purposeDetailsPlaceholder')}
              disabled={readOnly}
              value={data.purposeDetails}
              onChange={(e) => updateField('purposeDetails', e.target.value)}
              className="w-full border border-slate-300 rounded p-2 text-xs disabled:bg-slate-50"
            />
          </div>

          <div>
            <label className="block text-slate-700 font-bold mb-1">
              {t('forms.f003.reasonsLabel')}
            </label>
            <textarea
              rows={3}
              placeholder={t('forms.f003.reasonsPlaceholder')}
              disabled={readOnly}
              value={data.reasons}
              onChange={(e) => updateField('reasons', e.target.value)}
              className="w-full border border-slate-300 rounded p-2 text-xs disabled:bg-slate-50"
            />
          </div>
        </div>
      </div>

      {/* Step 2: ความเห็นหัวหน้าหน่วยงาน & ความเห็นฝ่าย IT */}
      <div className={`mb-5 print:mb-3 ${currentStep === 2 ? 'block' : 'hidden print:block'}`}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
        {/* Dept Head Review */}
        <div className="border border-slate-300 rounded p-3 bg-slate-50/70 print:bg-white print:border-slate-800">
          <div className="font-bold text-slate-800 border-b border-slate-200 pb-1 mb-2">
            {t('forms.f003.deptHeadReviewTitle')}
          </div>
          <div className="flex gap-4 mb-2">
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="radio"
                name="deptHeadApproval"
                value="true"
                disabled={!isDeptHead && readOnly}
                checked={data.approvals.deptHeadApproved === true}
                onChange={() => updateApprovals('deptHeadApproved', true)}
              />
              <span className="font-semibold text-emerald-700">☐ {t('forms.common.approve')}</span>
            </label>
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="radio"
                name="deptHeadApproval"
                value="false"
                disabled={!isDeptHead && readOnly}
                checked={data.approvals.deptHeadApproved === false}
                onChange={() => updateApprovals('deptHeadApproved', false)}
              />
              <span className="font-semibold text-rose-700">☐ {t('forms.common.reject')}</span>
            </label>
          </div>
          <textarea
            rows={2}
            placeholder={t('forms.f003.opinionPlaceholder')}
            disabled={!isDeptHead && readOnly}
            value={data.approvals.deptHeadOpinion}
            onChange={(e) => updateApprovals('deptHeadOpinion', e.target.value)}
            className="w-full border border-slate-300 rounded p-1.5 text-xs mb-2 disabled:bg-slate-100"
          />
          <SignatureBox
            title={t('forms.f003.sigDeptHeadTitle')}
            {...deptHeadSig}
            {...getHandSignatureProps(formData, onChange, readOnly, 'deptHeadSignatureImage')}
          />
        </div>

        {/* IT Technical Review (บันทึกผลที่หลังบ้าน /db; แสดงผลเต็มตอนพิมพ์ A4) */}
        <div className="border border-slate-300 rounded p-3 bg-slate-50/70 print:bg-white print:border-slate-800">
          <div className="font-bold text-slate-800 border-b border-slate-200 pb-1 mb-2">
            {t('forms.f003.itReviewTitle')}
          </div>

          <div className="no-print mb-2">
            {hasItReview ? (
              <div className="bg-white border border-slate-200 rounded p-2 space-y-1">
                <div className="font-semibold">
                  {t('forms.f003.reviewResultLabel')}{' '}
                  <span className={data.approvals.itFeasible === false ? 'text-rose-700' : 'text-emerald-700'}>
                    {data.approvals.itFeasible === false ? t('forms.f003.notFeasible') : t('forms.f003.feasible')}
                  </span>
                </div>
                {data.approvals.itOpinion && (
                  <div className="text-slate-700 whitespace-pre-wrap">{data.approvals.itOpinion}</div>
                )}
              </div>
            ) : (
              <div className="bg-white/80 border border-dashed border-slate-300 rounded p-2 text-slate-600">
                {t('forms.f003.itReviewEmptyPrefix')}<span className="font-mono">/db</span> → {t('forms.common.tableWord')} <span className="font-mono">form_003_requests</span>)
              </div>
            )}
          </div>

          <div className="hidden print:block">
            <div className="flex gap-4 mb-2">
              <span className="font-semibold text-emerald-700">
                {data.approvals.itFeasible === true ? '☑' : '☐'} {t('forms.f003.feasible')}
              </span>
              <span className="font-semibold text-rose-700">
                {data.approvals.itFeasible === false ? '☑' : '☐'} {t('forms.f003.notFeasible')}
              </span>
            </div>
            <div className="w-full border border-slate-400 rounded p-1.5 text-xs mb-2 min-h-10">
              {data.approvals.itOpinion || ''}
            </div>
          </div>

          <SignatureBox title={t('forms.f003.sigItTitle')} {...itSig} />
        </div>
      </div>
      </div>

      {/* Step 3: Executive Approval */}
      <div className={`mb-5 print:mb-3 ${currentStep === 3 ? 'block' : 'hidden print:block'}`}>
        <div className="border border-slate-300 rounded p-3 bg-slate-50/90 print:bg-white print:border-slate-800 text-xs">
          <div className="font-bold text-slate-800 border-b border-slate-200 pb-1 mb-2 flex items-center justify-between">
            <span>{t('forms.f003.execTitle')}</span>
            <span className="text-[11px] font-normal text-slate-500">
              {t('forms.f003.execSub')}
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
            <div>
              <div className="flex gap-4 mb-2">
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="radio"
                    name="executiveApproval"
                    value="true"
                    disabled={!isExecutive && readOnly}
                    checked={data.approvals.executiveApproved === true}
                    onChange={() => updateApprovals('executiveApproved', true)}
                  />
                  <span className="font-semibold text-emerald-700">☐ {t('forms.common.approve')}</span>
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="radio"
                    name="executiveApproval"
                    value="false"
                    disabled={!isExecutive && readOnly}
                    checked={data.approvals.executiveApproved === false}
                    onChange={() => updateApprovals('executiveApproved', false)}
                  />
                  <span className="font-semibold text-rose-700">☐ {t('forms.common.reject')}</span>
                </label>
              </div>
              <p className="text-slate-500 text-[11px]">
                {t('forms.f003.execNote')}
              </p>
            </div>
            <SignatureBox title={t('forms.f003.sigExecutiveTitle')} {...executiveSig} />
          </div>
        </div>
      </div>

      <FormStepperNav
        currentStep={currentStep}
        totalSteps={3}
        onPrev={() => setCurrentStep((prev) => Math.max(1, prev - 1))}
        onNext={() => setCurrentStep((prev) => Math.min(3, prev + 1))}
        nextLabel={STEPS[currentStep]?.title}
      />
    </div>
  );
}
