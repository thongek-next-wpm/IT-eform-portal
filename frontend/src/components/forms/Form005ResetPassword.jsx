import React, { useState } from 'react';
import PrintHeader from '../common/PrintHeader';
import SignatureBox from '../common/SignatureBox';
import { FormStepperBar, FormStepperNav } from '../common/FormStepper';
import { getHandSignatureProps, getSignatureProps } from '../../utils/approvals';
import { DEPARTMENTS } from '../../data/masterData';
import { useLanguage } from '../../i18n/LanguageContext';
import { User, KeyRound, ShieldCheck, Check } from 'lucide-react';

export default function Form005ResetPassword({
  formData = {},
  onChange = () => {},
  readOnly = false,
  isDigitalSign = true,
  workflowApprovals = [],
}) {
  const { t } = useLanguage();
  const [currentStep, setCurrentStep] = useState(1);

  const data = {
    requestDate: formData.requestDate || new Date().toISOString().split('T')[0],
    name: formData.name || '',
    department: formData.department || DEPARTMENTS[0],
    username: formData.username || '',
    passwordMasked: formData.passwordMasked || '••••••••',
    hasTempPassword: Boolean(formData.hasTempPassword),
    email: formData.email || '',
    targetSystems: {
      ad: true,
      email: false,
      vpn: false,
      smartHealth: false,
      other: false,
      ...formData.targetSystems,
    },
    targetOtherDesc: formData.targetOtherDesc || '',
    reason: formData.reason || '',
    approvals: {
      requesterSign: '',
      requesterDate: '',
      deptHeadSign: '',
      deptHeadDate: '',
      itStaffSign: '',
      itStaffDate: '',
      ...formData.approvals,
    },
  };

  const requesterSig = getSignatureProps(
    workflowApprovals,
    ['REQUESTER'],
    {
      signerName: data.approvals.requesterSign || data.name,
      position: t('forms.f005.sigRequesterPos'),
      date: data.approvals.requesterDate || data.requestDate,
    },
    isDigitalSign,
  );
  const deptHeadSig = getSignatureProps(
    workflowApprovals,
    ['DEPT_HEAD'],
    {
      signerName: data.approvals.deptHeadSign,
      position: t('forms.f005.sigDeptHeadPos'),
      date: data.approvals.deptHeadDate,
      notes: t('forms.f005.sigDeptHeadNotes'),
    },
    isDigitalSign,
  );
  const itSig = getSignatureProps(
    workflowApprovals,
    ['IT_ACTION'],
    {
      signerName: data.approvals.itStaffSign,
      position: t('forms.f005.sigItPos'),
      date: data.approvals.itStaffDate || data.requestDate,
      notes: t('forms.f005.sigItNotes'),
    },
    isDigitalSign,
  );

  const updateField = (key, val) => {
    if (readOnly) return;
    onChange({ ...data, [key]: val });
  };

  const updateTarget = (key, val) => {
    if (readOnly) return;
    onChange({
      ...data,
      targetSystems: { ...data.targetSystems, [key]: val },
    });
  };

  const STEPS = [
    { id: 1, title: t('forms.f005.step1Title'), desc: t('forms.f005.step1Desc'), icon: User },
    { id: 2, title: t('forms.f005.step2Title'), desc: t('forms.f005.step2Desc'), icon: KeyRound },
    { id: 3, title: t('forms.f005.step3Title'), desc: t('forms.f005.step3Desc'), icon: ShieldCheck },
  ];

  return (
    <div className="bg-white p-5 sm:p-8 rounded-xl shadow-xs border border-slate-200 a4-print-container">
      {/* Header (แสดงทั้งบนหน้าจอและหน้าพิมพ์) */}
      <PrintHeader
        formCode="IMH-IT-005"
        titleTh="แบบฟอร์มการ RESET PASSWORD"
        titleEn="Password Reset Request Form"
      />

      {/* Multi-step Wizard Stepper Bar (แสดงเฉพาะบนหน้าเว็บ ซ่อนตอนพิมพ์) */}
      <FormStepperBar
        steps={STEPS}
        currentStep={currentStep}
        onStepClick={setCurrentStep}
      />

      {/* Step 1: ข้อมูลผู้ขอ Reset รหัสผ่าน */}
      <div className={`mb-4 print:mb-3 ${currentStep === 1 ? 'block' : 'hidden print:block'}`}>
        <div className="bg-slate-100 px-3 py-1.5 rounded font-bold text-slate-800 text-xs mb-3 flex items-center justify-between border-l-4 border-rose-500 print:bg-slate-200">
          <span>{t('forms.f005.sec1Title')}</span>
          <span className="text-[11px] font-normal text-slate-500 print:text-black">
            {t('forms.f005.sec1Sub')}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-3 text-xs mb-3">
          <div>
            <label className="block text-slate-600 font-medium mb-1">{t('forms.f005.requestDate')}</label>
            <input
              type="date"
              disabled={readOnly}
              value={data.requestDate}
              onChange={(e) => updateField('requestDate', e.target.value)}
              className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs disabled:bg-slate-50"
            />
          </div>

          <div>
            <label className="block text-slate-600 font-medium mb-1">{t('forms.f005.fullName')}</label>
            <input
              type="text"
              placeholder={t('forms.f005.fullNamePlaceholder')}
              disabled={readOnly}
              value={data.name}
              onChange={(e) => updateField('name', e.target.value)}
              className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs disabled:bg-slate-50"
            />
          </div>

          <div>
            <label className="block text-slate-600 font-medium mb-1">{t('forms.f005.department')}</label>
            <select
              disabled={readOnly}
              value={data.department}
              onChange={(e) => updateField('department', e.target.value)}
              className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs disabled:bg-slate-50"
            >
              {DEPARTMENTS.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-slate-600 font-medium mb-1">{t('forms.f005.username')}</label>
            <input
              type="text"
              placeholder={t('forms.f005.usernamePlaceholder')}
              disabled={readOnly}
              value={data.username}
              onChange={(e) => updateField('username', e.target.value)}
              className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs font-mono disabled:bg-slate-50"
            />
          </div>

          <div>
            <label className="block text-slate-600 font-medium mb-1">{t('forms.f005.email')}</label>
            <input
              type="email"
              placeholder={t('forms.f005.emailPlaceholder')}
              disabled={readOnly}
              value={data.email}
              onChange={(e) => updateField('email', e.target.value)}
              className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs disabled:bg-slate-50"
            />
          </div>

          <div>
            <label className="block text-slate-600 font-medium mb-1">
              {t('forms.f005.tempPasswordLabel')}
            </label>
            <div className="no-print w-full border border-dashed border-slate-300 bg-slate-50 rounded px-2.5 py-1.5 text-xs text-slate-600">
              {data.hasTempPassword
                ? t('forms.f005.tempPasswordSet')
                : t('forms.f005.tempPasswordPending')}
            </div>
            <div className="hidden print:block w-full border border-slate-400 rounded px-2.5 py-1 text-xs font-mono">
              {data.hasTempPassword ? data.passwordMasked : '........................'}
            </div>
          </div>
        </div>
      </div>

      {/* Step 2: ระบบที่ขอ Reset & สาเหตุ */}
      <div className={`mb-4 print:mb-3 ${currentStep === 2 ? 'block' : 'hidden print:block'}`}>
        <div className="bg-slate-100 px-3 py-1.5 rounded font-bold text-slate-800 text-xs mb-3 flex items-center justify-between border-l-4 border-rose-500 print:bg-slate-200">
          <span>{t('forms.f005.sec2Title')}</span>
          <span className="text-[11px] font-normal text-slate-500 print:text-black">
            {t('forms.f005.sec2Sub')}
          </span>
        </div>

        {/* Target Systems Checkboxes */}
        <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 mb-3 print:bg-white print:border-slate-800">
          <label className="block text-xs font-bold text-slate-800 mb-2">
            {t('forms.f005.targetPrompt')}
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            <label className="flex items-center gap-2 cursor-pointer p-1.5 rounded hover:bg-slate-100 transition">
              <input
                type="checkbox"
                disabled={readOnly}
                checked={data.targetSystems.ad}
                onChange={(e) => updateTarget('ad', e.target.checked)}
                className="rounded border-slate-300 text-rose-600"
              />
              <span>{t('forms.f005.targetAd')}</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer p-1.5 rounded hover:bg-slate-100 transition">
              <input
                type="checkbox"
                disabled={readOnly}
                checked={data.targetSystems.email}
                onChange={(e) => updateTarget('email', e.target.checked)}
                className="rounded border-slate-300 text-rose-600"
              />
              <span>{t('forms.f005.targetEmail')}</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer p-1.5 rounded hover:bg-slate-100 transition">
              <input
                type="checkbox"
                disabled={readOnly}
                checked={data.targetSystems.vpn}
                onChange={(e) => updateTarget('vpn', e.target.checked)}
                className="rounded border-slate-300 text-rose-600"
              />
              <span>{t('forms.f005.targetVpn')}</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer p-1.5 rounded hover:bg-slate-100 transition">
              <input
                type="checkbox"
                disabled={readOnly}
                checked={data.targetSystems.smartHealth}
                onChange={(e) => updateTarget('smartHealth', e.target.checked)}
                className="rounded border-slate-300 text-rose-600"
              />
              <span>{t('forms.f005.targetSmartHealth')}</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer p-1.5 rounded hover:bg-slate-100 transition sm:col-span-2">
              <input
                type="checkbox"
                disabled={readOnly}
                checked={data.targetSystems.other}
                onChange={(e) => updateTarget('other', e.target.checked)}
                className="rounded border-slate-300 text-rose-600"
              />
              <span>{t('forms.f005.targetOther')}</span>
            </label>
          </div>

          {data.targetSystems.other && (
            <input
              type="text"
              placeholder={t('forms.f005.targetOtherPlaceholder')}
              disabled={readOnly}
              value={data.targetOtherDesc}
              onChange={(e) => updateField('targetOtherDesc', e.target.value)}
              className="mt-2 w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs"
            />
          )}
        </div>

        {/* Reason for Reset */}
        <div>
          <label className="block text-xs font-bold text-slate-800 mb-1.5">
            {t('forms.f005.reasonLabel')}
          </label>
          <textarea
            rows={3}
            placeholder={t('forms.f005.reasonPlaceholder')}
            disabled={readOnly}
            value={data.reason}
            onChange={(e) => updateField('reason', e.target.value)}
            className="w-full border border-slate-300 rounded p-2 text-xs focus:ring-1 focus:ring-emerald-500 disabled:bg-slate-50"
          />
        </div>
      </div>

      {/* Step 3: ตรวจสอบความถูกต้อง & ลงนามรับรอง (Signatures) */}
      <div className={`mb-4 print:mb-3 ${currentStep === 3 ? 'block' : 'hidden print:block'}`}>
        <div className="bg-slate-100 px-3 py-1.5 rounded font-bold text-slate-800 text-xs mb-3 flex items-center justify-between border-l-4 border-rose-500 print:bg-slate-200">
          <span>{t('forms.f005.sec3Title')}</span>
          <span className="text-[11px] font-normal text-slate-500 print:text-black">
            {t('forms.f005.sec3Sub')}
          </span>
        </div>

        {/* On-screen Summary Card (เฉพาะหน้าเว็บ) */}
        <div className="no-print mb-4 p-3 bg-slate-50 rounded-lg border border-slate-200 text-xs text-slate-700">
          <div className="font-bold text-slate-800 mb-1.5 text-xs flex items-center gap-1.5">
            <Check className="w-3.5 h-3.5 text-emerald-600" />
            {t('forms.f005.summaryTitle')}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px] text-slate-600">
            <div>• {t('forms.f005.summaryRequester')} <b className="text-slate-800">{data.name || '-'}</b> ({data.department})</div>
            <div>• {t('forms.f005.summaryUsername')} <b className="text-slate-800 font-mono">{data.username || '-'}</b></div>
            <div>• {t('forms.f005.summaryDate')} <b className="text-slate-800">{data.requestDate || '-'}</b></div>
            <div>
              • {t('forms.f005.summarySystems')} <b className="text-slate-800">
                {[
                  data.targetSystems.ad && 'AD',
                  data.targetSystems.email && 'Email',
                  data.targetSystems.vpn && 'VPN',
                  data.targetSystems.smartHealth && 'Smart Health',
                  data.targetSystems.other && (data.targetOtherDesc || t('forms.f005.targetOther')),
                ].filter(Boolean).join(', ') || t('forms.f005.summaryNoSystem')}
              </b>
            </div>
            <div className="sm:col-span-2">
              • {t('forms.f005.summaryReason')} <span className="text-slate-800">{data.reason || '-'}</span>
            </div>
          </div>
        </div>

        {/* 3 Signature Boxes */}
        <div className="grid grid-cols-1 sm:grid-cols-3 print:grid-cols-3 gap-2.5">
          <SignatureBox
            title={t('forms.f005.sigRequesterTitle')}
            {...requesterSig}
            {...getHandSignatureProps(formData, onChange, readOnly, 'requesterSignatureImage')}
          />
          <SignatureBox title={t('forms.f005.sigDeptHeadTitle')} {...deptHeadSig} />
          <SignatureBox title={t('forms.f005.sigItTitle')} {...itSig} />
        </div>
      </div>

      {/* Stepper Navigation Buttons (แสดงเฉพาะบนหน้าเว็บ ซ่อนตอนพิมพ์) */}
      <FormStepperNav
        currentStep={currentStep}
        totalSteps={STEPS.length}
        onPrev={() => setCurrentStep((prev) => Math.max(1, prev - 1))}
        onNext={() => setCurrentStep((prev) => Math.min(STEPS.length, prev + 1))}
        nextLabel={STEPS[currentStep]?.title}
      />
    </div>
  );
}
