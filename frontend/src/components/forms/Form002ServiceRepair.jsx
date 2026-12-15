import React, { useState } from 'react';
import PrintHeader from '../common/PrintHeader';
import SignatureBox from '../common/SignatureBox';
import { FormStepperBar, FormStepperNav } from '../common/FormStepper';
import { getHandSignatureProps, getSignatureProps } from '../../utils/approvals';
import { DEPARTMENTS } from '../../data/masterData';
import { useLanguage } from '../../i18n/LanguageContext';
import { User, Wrench, ShieldCheck } from 'lucide-react';

export default function Form002ServiceRepair({
  formData = {},
  onChange = () => {},
  readOnly = false,
  isDigitalSign = true,
  workflowApprovals = [],
}) {
  const { t } = useLanguage();
  const [currentStep, setCurrentStep] = useState(1);

  const repairStatusLabels = {
    completed: t('forms.f002.statusCompleted'),
    pending: t('forms.f002.statusPending'),
    claim: t('forms.f002.statusClaim'),
    specialized_shop: t('forms.f002.statusSpecializedShop'),
    spare_parts: t('forms.f002.statusSpareParts'),
  };

  const STEPS = [
    { id: 1, title: t('forms.f002.step1Title'), desc: t('forms.f002.step1Desc'), icon: User },
    { id: 2, title: t('forms.f002.step2Title'), desc: t('forms.f002.step2Desc'), icon: Wrench },
    { id: 3, title: t('forms.f002.step3Title'), desc: t('forms.f002.step3Desc'), icon: ShieldCheck },
  ];
  const data = {
    requestDate: formData.requestDate || new Date().toISOString().split('T')[0],
    name: formData.name || '',
    position: formData.position || '',
    department: formData.department || DEPARTMENTS[0],
    phone: formData.phone || '',
    issueTypes: {
      computer: false,
      program: false,
      internet: false,
      phone: false,
      other: false,
      ...formData.issueTypes,
    },
    issueOtherDesc: formData.issueOtherDesc || '',
    problemDescription: formData.problemDescription || '',
    itAction: {
      receivedDate: '',
      actionDate: '',
      deviceType: 'PC',
      deviceCode: '',
      brand: '',
      model: '',
      serialNo: '',
      repairStatus: 'completed', // completed, pending, claim, specialized_shop, spare_parts
      claimShop: '',
      repairShop: '',
      actualDays: '',
      sparePartsNeeded: false,
      sparePartsDetails: '',
      cost: '',
      itStaffName: '',
      ...formData.itAction,
    },
    approvals: {
      requesterSign: '',
      requesterDate: '',
      itStaffSign: '',
      itStaffDate: '',
      inspectorSign: '',
      inspectorDate: '',
      ...formData.approvals,
    },
  };

  const requesterSig = getSignatureProps(
    workflowApprovals,
    ['REQUESTER'],
    {
      signerName: data.approvals.requesterSign || data.name,
      position: data.position || t('forms.f002.sigRequesterPos'),
      date: data.approvals.requesterDate || data.requestDate,
    },
    isDigitalSign,
  );
  const itSig = getSignatureProps(
    workflowApprovals,
    ['IT_ACTION'],
    {
      signerName: data.approvals.itStaffSign || data.itAction.itStaffName,
      position: t('forms.common.itStaffRole'),
      date: data.approvals.itStaffDate || data.itAction.actionDate,
    },
    isDigitalSign,
  );
  // ผู้ตรวจรับงานไม่มีขั้นตอน workflow เฉพาะ → แสดงได้เฉพาะข้อมูลจากฟอร์ม (เส้นประปากกา)
  const inspectorSig = getSignatureProps(
    [],
    [],
    {
      signerName: data.approvals.inspectorSign,
      position: t('forms.f002.sigInspectorPos'),
      date: data.approvals.inspectorDate,
      notes: t('forms.f002.sigInspectorNotes'),
    },
    isDigitalSign,
  );

  const updateIssue = (key, val) => {
    if (readOnly) return;
    onChange({
      ...data,
      issueTypes: { ...data.issueTypes, [key]: val },
    });
  };

  const updateField = (key, val) => {
    if (readOnly) return;
    onChange({
      ...data,
      [key]: val,
    });
  };

  const hasItActionData = Boolean(
    data.itAction.receivedDate ||
      data.itAction.actionDate ||
      data.itAction.deviceCode ||
      data.itAction.brand ||
      data.itAction.model ||
      data.itAction.serialNo ||
      data.itAction.itStaffName ||
      data.itAction.sparePartsDetails ||
      data.itAction.claimShop ||
      data.itAction.repairShop ||
      (data.itAction.cost && Number(data.itAction.cost) > 0)
  );

  return (
    <div className="bg-white p-6 sm:p-8 rounded-xl shadow-xs border border-slate-200 a4-print-container">
      {/* Header */}
      <PrintHeader
        formCode="IMH-IT-002"
        titleTh="แบบฟอร์มการแจ้งซ่อม และแก้ไขปัญหาต่าง ๆ"
        titleEn="IT Incident & Repair Report Form"
      />

      <FormStepperBar steps={STEPS} currentStep={currentStep} onStepClick={setCurrentStep} />

      {/* Step 1: ส่วนผู้แจ้งงาน */}
      <div className={`mb-5 print:mb-3 ${currentStep === 1 ? 'block' : 'hidden print:block'}`}>
        <div className="bg-slate-100 px-3 py-1.5 rounded font-bold text-slate-800 text-xs sm:text-sm mb-3 flex items-center justify-between border-l-4 border-amber-500 print:bg-slate-200">
          <span>{t('forms.f002.sec1Title')}</span>
          <span className="text-xs font-normal text-slate-500 print:text-black">
            {t('forms.f002.sec1Sub')}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs mb-3">
          <div>
            <label className="block text-slate-600 font-medium mb-1">{t('forms.f002.reportDate')}</label>
            <input
              type="date"
              disabled={readOnly}
              value={data.requestDate}
              onChange={(e) => updateField('requestDate', e.target.value)}
              className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs disabled:bg-slate-50"
            />
          </div>

          <div>
            <label className="block text-slate-600 font-medium mb-1">{t('forms.common.fullNameWithTitle')}</label>
            <input
              type="text"
              placeholder={t('forms.f002.reporterNamePlaceholder')}
              disabled={readOnly}
              value={data.name}
              onChange={(e) => updateField('name', e.target.value)}
              className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs disabled:bg-slate-50"
            />
          </div>

          <div>
            <label className="block text-slate-600 font-medium mb-1">{t('forms.common.position')}</label>
            <input
              type="text"
              disabled={readOnly}
              value={data.position}
              onChange={(e) => updateField('position', e.target.value)}
              className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs disabled:bg-slate-50"
            />
          </div>

          <div>
            <label className="block text-slate-600 font-medium mb-1">{t('forms.common.department')}</label>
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
            <label className="block text-slate-600 font-medium mb-1">{t('forms.common.phone')}</label>
            <input
              type="text"
              placeholder={t('forms.common.phonePlaceholder')}
              disabled={readOnly}
              value={data.phone}
              onChange={(e) => updateField('phone', e.target.value)}
              className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs disabled:bg-slate-50"
            />
          </div>
        </div>

        {/* Issue Checkboxes */}
        <div className="p-3 bg-slate-50 rounded border border-slate-200 mb-3 print:bg-white print:border-slate-800">
          <label className="block text-xs font-bold text-slate-800 mb-2">{t('forms.f002.issueTypesLabel')}</label>
          <div className="flex flex-wrap gap-4 text-xs">
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                disabled={readOnly}
                checked={data.issueTypes.computer}
                onChange={(e) => updateIssue('computer', e.target.checked)}
                className="rounded border-slate-300 text-emerald-600"
              />
              <span>{t('forms.f002.issueComputer')}</span>
            </label>

            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                disabled={readOnly}
                checked={data.issueTypes.program}
                onChange={(e) => updateIssue('program', e.target.checked)}
                className="rounded border-slate-300 text-emerald-600"
              />
              <span>{t('forms.f002.issueProgram')}</span>
            </label>

            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                disabled={readOnly}
                checked={data.issueTypes.internet}
                onChange={(e) => updateIssue('internet', e.target.checked)}
                className="rounded border-slate-300 text-emerald-600"
              />
              <span>{t('forms.f002.issueInternet')}</span>
            </label>

            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                disabled={readOnly}
                checked={data.issueTypes.phone}
                onChange={(e) => updateIssue('phone', e.target.checked)}
                className="rounded border-slate-300 text-emerald-600"
              />
              <span>{t('forms.f002.issuePhone')}</span>
            </label>

            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                disabled={readOnly}
                checked={data.issueTypes.other}
                onChange={(e) => updateIssue('other', e.target.checked)}
                className="rounded border-slate-300 text-emerald-600"
              />
              <span>{t('forms.common.other')}</span>
            </label>
          </div>

          {data.issueTypes.other && (
            <input
              type="text"
              placeholder={t('forms.f002.issueOtherPlaceholder')}
              disabled={readOnly}
              value={data.issueOtherDesc}
              onChange={(e) => updateField('issueOtherDesc', e.target.value)}
              className="mt-2 w-full border border-slate-300 rounded px-2.5 py-1 text-xs"
            />
          )}
        </div>

        {/* Problem Detail */}
        <div>
          <label className="block text-xs font-bold text-slate-800 mb-1">
            {t('forms.f002.problemDetailLabel')}
          </label>
          <textarea
            rows={3}
            placeholder={t('forms.f002.problemDetailPlaceholder')}
            disabled={readOnly}
            value={data.problemDescription}
            onChange={(e) => updateField('problemDescription', e.target.value)}
            className="w-full border border-slate-300 rounded p-2 text-xs focus:ring-1 focus:ring-emerald-500 disabled:bg-slate-50"
          />
        </div>
      </div>

      {/* Step 2: สำหรับเจ้าหน้าที่ผู้ดูแลเรื่องการซ่อม */}
      <div className={`mb-5 print:mb-3 ${currentStep === 2 ? 'block' : 'hidden print:block'}`}>
        <div className="bg-slate-100 px-3 py-1.5 rounded font-bold text-slate-800 text-xs sm:text-sm mb-3 flex items-center justify-between border-l-4 border-emerald-600 print:bg-slate-200">
          <span>{t('forms.f002.sec2Title')}</span>
          <span className="text-xs font-normal text-slate-500">
            {t('forms.common.backendDbResultNote')}
          </span>
        </div>

        {hasItActionData ? (
          <div className="bg-slate-50/70 p-3 rounded border border-slate-200 text-xs space-y-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
              <div>
                <span className="text-slate-500">{t('forms.f002.receivedActionDate')} </span>
                <span className="font-medium text-slate-800">
                  {data.itAction.receivedDate || '-'} / {data.itAction.actionDate || '-'}
                </span>
              </div>
              <div>
                <span className="text-slate-500">{t('forms.f002.deviceAndCode')} </span>
                <span className="font-mono font-medium text-slate-800">
                  {data.itAction.deviceType || '-'} {data.itAction.deviceCode ? `(${data.itAction.deviceCode})` : ''}
                </span>
              </div>
              <div>
                <span className="text-slate-500">{t('forms.f002.brandModelSn')} </span>
                <span className="font-medium text-slate-800">
                  {[data.itAction.brand, data.itAction.model, data.itAction.serialNo].filter(Boolean).join(' / ') || '-'}
                </span>
              </div>
            </div>
            <div className="border-t border-slate-200 pt-2 flex flex-wrap gap-x-6 gap-y-1">
              <div>
                <span className="text-slate-500">{t('forms.f002.repairResultLabel')} </span>
                <span className="font-semibold text-emerald-700">
                  {repairStatusLabels[data.itAction.repairStatus] || data.itAction.repairStatus || '-'}
                </span>
              </div>
              {data.itAction.repairStatus === 'claim' && data.itAction.claimShop && (
                <div>
                  <span className="text-slate-500">{t('forms.f002.claimCompany')} </span>
                  <span className="text-slate-800">{data.itAction.claimShop}</span>
                </div>
              )}
              {data.itAction.repairStatus === 'specialized_shop' && data.itAction.repairShop && (
                <div>
                  <span className="text-slate-500">{t('forms.f002.repairShop')} </span>
                  <span className="text-slate-800">
                    {data.itAction.repairShop}
                    {data.itAction.actualDays ? ` (${data.itAction.actualDays} ${t('forms.common.daysUnit')})` : ''}
                  </span>
                </div>
              )}
              {data.itAction.sparePartsNeeded && (
                <div>
                  <span className="text-slate-500">{t('forms.f002.sparePartsCost')} </span>
                  <span className="text-slate-800">
                    {data.itAction.sparePartsDetails || '-'} ({data.itAction.cost || '0'} {t('forms.common.bahtUnit')})
                  </span>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="text-xs text-slate-600 bg-slate-50 px-3 py-2.5 rounded border border-dashed border-slate-300">
            {t('forms.f002.itActionEmptyPrefix')}<span className="font-mono">/db</span> → {t('forms.common.tableWord')} <span className="font-mono">form_002_repairs</span>)
          </div>
        )}
      </div>

      {/* Print-only Section 2 for A4 output */}
      <div className="hidden print:block mb-6">
        <div className="bg-slate-200 px-3 py-1.5 rounded font-bold text-slate-800 text-xs mb-3 flex items-center justify-between border-l-4 border-emerald-600">
          <span>{t('forms.f002.sec2Title')}</span>
          <span className="text-xs font-normal text-black">{t('forms.f002.sec2PrintSub')}</span>
        </div>

        <div className="bg-white p-3 rounded border border-slate-800 space-y-2.5 text-xs">
          <div className="grid grid-cols-4 gap-3">
            <div>
              <div className="text-slate-600 font-medium mb-0.5">{t('forms.f002.receivedDate')}</div>
              <div className="border-b border-slate-400 pb-0.5 min-h-4">{data.itAction.receivedDate || ''}</div>
            </div>
            <div>
              <div className="text-slate-600 font-medium mb-0.5">{t('forms.f002.actionDate')}</div>
              <div className="border-b border-slate-400 pb-0.5 min-h-4">{data.itAction.actionDate || ''}</div>
            </div>
            <div>
              <div className="text-slate-600 font-medium mb-0.5">{t('forms.f002.deviceType')}</div>
              <div className="border-b border-slate-400 pb-0.5 min-h-4">{data.itAction.deviceType || ''}</div>
            </div>
            <div>
              <div className="text-slate-600 font-medium mb-0.5">{t('forms.f002.deviceCode')}</div>
              <div className="border-b border-slate-400 pb-0.5 font-mono min-h-4">{data.itAction.deviceCode || ''}</div>
            </div>
            <div>
              <div className="text-slate-600 font-medium mb-0.5">{t('forms.f002.brand')}</div>
              <div className="border-b border-slate-400 pb-0.5 min-h-4">{data.itAction.brand || ''}</div>
            </div>
            <div>
              <div className="text-slate-600 font-medium mb-0.5">{t('forms.f002.model')}</div>
              <div className="border-b border-slate-400 pb-0.5 min-h-4">{data.itAction.model || ''}</div>
            </div>
            <div className="col-span-2">
              <div className="text-slate-600 font-medium mb-0.5">{t('forms.f002.serialNo')}</div>
              <div className="border-b border-slate-400 pb-0.5 font-mono min-h-4">{data.itAction.serialNo || ''}</div>
            </div>
          </div>

          <div className="border-t border-slate-300 pt-2 space-y-1">
            <div className="font-bold text-slate-800">{t('forms.f002.repairResultPrintTitle')}</div>
            <div>{data.itAction.repairStatus === 'completed' ? '☑' : '☐'} {t('forms.f002.statusCompletedPrint')}</div>
            <div>{data.itAction.repairStatus === 'pending' ? '☑' : '☐'} {t('forms.f002.statusPending')}</div>
            <div className="pl-5">
              <div>
                {data.itAction.repairStatus === 'claim' ? '☑' : '☐'} {t('forms.f002.statusClaimPrint')}
                {data.itAction.claimShop ? ` : ${data.itAction.claimShop}` : ''}
              </div>
              <div>
                {data.itAction.repairStatus === 'specialized_shop' ? '☑' : '☐'} {t('forms.f002.statusSpecializedShopPrint')}
                {data.itAction.repairShop ? ` : ${data.itAction.repairShop} (${data.itAction.actualDays || '-'} ${t('forms.common.daysUnit')})` : ''}
              </div>
            </div>
            <div className="pt-1 border-t border-slate-200 flex items-center gap-4">
              <span>{data.itAction.sparePartsNeeded ? '☑' : '☐'} {t('forms.f002.sparePartsBuyPrint')} {data.itAction.sparePartsDetails || '..........................'}</span>
              <span>{t('forms.f002.costBudgetPrint')} {data.itAction.cost || '..........'} {t('forms.common.bahtUnit')}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Step 3: Signatures (ผู้แจ้ง, ช่างไอที, ผู้ตรวจรับงาน) */}
      <div className={`mb-5 print:mb-3 ${currentStep === 3 ? 'block' : 'hidden print:block'}`}>
        <div className="bg-slate-100 px-3 py-1.5 rounded font-bold text-slate-800 text-xs sm:text-sm mb-3 flex items-center justify-between border-l-4 border-amber-500 print:bg-slate-200">
          <span>{t('forms.f002.sec3Title')}</span>
          <span className="text-xs font-normal text-slate-500 print:text-black">
            {t('forms.f002.sec3Sub')}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <SignatureBox
            title={t('forms.f002.sigRequesterTitle')}
            {...requesterSig}
            {...getHandSignatureProps(formData, onChange, readOnly, 'requesterSignatureImage')}
          />
          <SignatureBox title={t('forms.f002.sigItTitle')} {...itSig} />
          <SignatureBox title={t('forms.f002.sigInspectorTitle')} {...inspectorSig} />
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
