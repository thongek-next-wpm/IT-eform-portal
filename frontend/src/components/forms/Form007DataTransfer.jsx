import React, { useState } from 'react';
import PrintHeader from '../common/PrintHeader';
import SignatureBox from '../common/SignatureBox';
import { FormStepperBar, FormStepperNav } from '../common/FormStepper';
import { getHandSignatureProps, getSignatureProps } from '../../utils/approvals';
import { DEPARTMENTS } from '../../data/masterData';
import { useLanguage } from '../../i18n/LanguageContext';
import { FileSpreadsheet, ArrowLeftRight, ShieldCheck, Plus, Trash2 } from 'lucide-react';

export default function Form007DataTransfer({
  formData = {},
  onChange = () => {},
  readOnly = false,
  isDigitalSign = true,
  workflowApprovals = [],
}) {
  const { t } = useLanguage();
  const [currentStep, setCurrentStep] = useState(1);

  const STEPS = [
    { id: 1, title: t('forms.f007.step1Title'), desc: t('forms.f007.step1Desc'), icon: FileSpreadsheet },
    { id: 2, title: t('forms.f007.step2Title'), desc: t('forms.f007.step2Desc'), icon: ArrowLeftRight },
    { id: 3, title: t('forms.f007.step3Title'), desc: t('forms.f007.step3Desc'), icon: ShieldCheck },
  ];
  const rawTransferItems =
    Array.isArray(formData.transferItems) && formData.transferItems.length > 0
      ? formData.transferItems
      : [
          {
            no: 1,
            modelName: formData.modelName || '',
            serialNo: formData.serialNo || '',
            dataDetails: formData.dataDetails || '',
          },
        ];

  const transferItems = rawTransferItems.map((item, idx) => ({
    no: idx + 1,
    modelName: item?.modelName || '',
    serialNo: item?.serialNo || '',
    dataDetails: item?.dataDetails || '',
  }));

  const data = {
    docNo: formData.docNo || 'DT-2569-001',
    requestDate: formData.requestDate || new Date().toISOString().split('T')[0],
    department: formData.department || DEPARTMENTS[0],
    storageTypes: {
      hdd: false,
      ssd: false,
      cd: false,
      flashDrive: false,
      memoryCard: false,
      phone: false,
      tablet: false,
      other: false,
      ...formData.storageTypes,
    },
    storageTypeOther: formData.storageTypeOther || '',
    modelName: formData.modelName || '',
    serialNo: formData.serialNo || '',
    dataDetails: formData.dataDetails || '',
    transferItems,
    purpose: formData.purpose || '',
    approvals: {
      operatorSign: '',
      operatorPosition: 'เจ้าหน้าที่ผู้ดำเนินการ',
      operatorDate: '',
      custodianSign: '',
      custodianPosition: 'ผู้รับมอบและเก็บรักษา',
      custodianDate: '',
      approverSign: '',
      approverPosition: 'ผู้ตรวจสอบ / อนุมัติ (ผู้จัดการฝ่าย IT)',
      approverDate: '',
      ...formData.approvals,
    },
  };

  const operatorSig = getSignatureProps(
    workflowApprovals,
    ['IT_ACTION'],
    {
      signerName: data.approvals.operatorSign,
      position:
        !data.approvals.operatorPosition || data.approvals.operatorPosition === 'เจ้าหน้าที่ผู้ดำเนินการ'
          ? t('forms.f007.sigOperatorPos')
          : data.approvals.operatorPosition,
      date: data.approvals.operatorDate || data.requestDate,
    },
    isDigitalSign,
  );
  // ผู้รับมอบข้อมูลไม่มีขั้นตอน workflow เฉพาะ → ไม่สร้างชื่อ/ตราขึ้นมาเอง
  const custodianSig = getSignatureProps(
    [],
    [],
    {
      signerName: data.approvals.custodianSign,
      position:
        !data.approvals.custodianPosition || data.approvals.custodianPosition === 'ผู้รับมอบและเก็บรักษา'
          ? t('forms.f007.sigCustodianPos')
          : data.approvals.custodianPosition,
      date: data.approvals.custodianDate || data.requestDate,
      notes: t('forms.f007.sigCustodianNotes'),
    },
    isDigitalSign,
  );
  const approverSig = getSignatureProps(
    workflowApprovals,
    ['EXECUTIVE'],
    {
      signerName: data.approvals.approverSign,
      position:
        !data.approvals.approverPosition || data.approvals.approverPosition === 'ผู้ตรวจสอบ / อนุมัติ (ผู้จัดการฝ่าย IT)'
          ? t('forms.f007.sigApproverPos')
          : data.approvals.approverPosition,
      date: data.approvals.approverDate || data.requestDate,
    },
    isDigitalSign,
  );

  const updateField = (key, val) => {
    if (readOnly) return;
    onChange({ ...data, [key]: val });
  };

  const updateStorageType = (key, val) => {
    if (readOnly) return;
    onChange({
      ...data,
      storageTypes: { ...data.storageTypes, [key]: val },
    });
  };

  const syncTransferItems = (nextItems) => {
    const normalized = nextItems.map((item, idx) => ({
      no: idx + 1,
      modelName: item?.modelName || '',
      serialNo: item?.serialNo || '',
      dataDetails: item?.dataDetails || '',
    }));
    const modelName =
      normalized.length <= 1
        ? normalized[0]?.modelName || ''
        : normalized
            .map((it, idx) => (it.modelName ? `(${idx + 1}) ${it.modelName}` : ''))
            .filter(Boolean)
            .join(', ');
    const serialNo =
      normalized.length <= 1
        ? normalized[0]?.serialNo || ''
        : normalized
            .map((it, idx) => (it.serialNo ? `(${idx + 1}) ${it.serialNo}` : ''))
            .filter(Boolean)
            .join(', ');
    const dataDetails =
      normalized.length <= 1
        ? normalized[0]?.dataDetails || ''
        : normalized
            .map((it, idx) => {
              const devLabel = [it.modelName, it.serialNo].filter(Boolean).join(' / ');
              return `${idx + 1}. ${devLabel ? `[${devLabel}] ` : ''}${it.dataDetails || '-'}`;
            })
            .join('\n');

    onChange({
      ...data,
      transferItems: normalized,
      modelName,
      serialNo,
      dataDetails,
    });
  };

  const updateTransferItem = (index, field, val) => {
    if (readOnly) return;
    const next = data.transferItems.map((it, idx) =>
      idx === index ? { ...it, [field]: val } : it
    );
    syncTransferItems(next);
  };

  const addTransferItem = () => {
    if (readOnly) return;
    syncTransferItems([
      ...data.transferItems,
      {
        no: data.transferItems.length + 1,
        modelName: '',
        serialNo: '',
        dataDetails: '',
      },
    ]);
  };

  const removeTransferItem = (index) => {
    if (readOnly || data.transferItems.length <= 1) return;
    syncTransferItems(data.transferItems.filter((_, idx) => idx !== index));
  };

  return (
    <div className="bg-white p-6 sm:p-8 rounded-xl shadow-xs border border-slate-200 a4-print-container">
      {/* Header */}
      <PrintHeader
        formCode="IMH-IT-007"
        titleTh="แบบฟอร์มการโอนย้ายข้อมูล"
        titleEn="Data Transfer Form"
        docNo={data.docNo}
      />

      <FormStepperBar steps={STEPS} currentStep={currentStep} onStepClick={setCurrentStep} />

      {/* Step 1: ข้อมูลเอกสาร & แผนก */}
      <div className={`mb-5 print:mb-3 ${currentStep === 1 ? 'block' : 'hidden print:block'}`}>
        <div className="bg-slate-100 px-3 py-1.5 rounded font-bold text-slate-800 text-xs sm:text-sm mb-3 flex items-center justify-between border-l-4 border-purple-600 print:bg-slate-200">
          <span>{t('forms.f007.sec1Title')}</span>
          <span className="text-xs font-normal text-slate-500 print:text-black">
            {t('forms.f007.sec1Sub')}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div>
            <label className="block text-slate-600 font-medium mb-1">{t('forms.f007.docNo')}</label>
            <input
              type="text"
              disabled={readOnly}
              value={data.docNo}
              onChange={(e) => updateField('docNo', e.target.value)}
              className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs font-mono disabled:bg-slate-50"
            />
          </div>

          <div>
            <label className="block text-slate-600 font-medium mb-1">{t('forms.f007.transferDate')}</label>
            <input
              type="date"
              disabled={readOnly}
              value={data.requestDate}
              onChange={(e) => updateField('requestDate', e.target.value)}
              className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs disabled:bg-slate-50"
            />
          </div>

          <div>
            <label className="block text-slate-600 font-medium mb-1">{t('forms.f007.department')}</label>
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
        </div>
      </div>

      {/* Step 2: ประเภทอุปกรณ์จัดเก็บข้อมูล & รายละเอียด */}
      <div className={`mb-5 print:mb-3 ${currentStep === 2 ? 'block' : 'hidden print:block'}`}>
        <div className="mb-5">
          <div className="bg-slate-100 px-3 py-1.5 rounded font-bold text-slate-800 text-xs sm:text-sm mb-3 flex items-center justify-between border-l-4 border-slate-700 print:bg-slate-200">
            <span>{t('forms.f007.sec2Title')}</span>
          </div>

        {/* Storage Types Checkboxes */}
        <div className="p-3 bg-slate-50 rounded border border-slate-200 mb-3 print:bg-white print:border-slate-800">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                disabled={readOnly}
                checked={data.storageTypes.hdd}
                onChange={(e) => updateStorageType('hdd', e.target.checked)}
                className="rounded border-slate-300 text-purple-600"
              />
              <span>{t('forms.f007.storageHdd')}</span>
            </label>

            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                disabled={readOnly}
                checked={data.storageTypes.ssd}
                onChange={(e) => updateStorageType('ssd', e.target.checked)}
                className="rounded border-slate-300 text-purple-600"
              />
              <span>{t('forms.f007.storageSsd')}</span>
            </label>

            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                disabled={readOnly}
                checked={data.storageTypes.cd}
                onChange={(e) => updateStorageType('cd', e.target.checked)}
                className="rounded border-slate-300 text-purple-600"
              />
              <span>{t('forms.f007.storageCd')}</span>
            </label>

            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                disabled={readOnly}
                checked={data.storageTypes.flashDrive}
                onChange={(e) => updateStorageType('flashDrive', e.target.checked)}
                className="rounded border-slate-300 text-purple-600"
              />
              <span>{t('forms.f007.storageFlashDrive')}</span>
            </label>

            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                disabled={readOnly}
                checked={data.storageTypes.memoryCard}
                onChange={(e) => updateStorageType('memoryCard', e.target.checked)}
                className="rounded border-slate-300 text-purple-600"
              />
              <span>{t('forms.f007.storageMemoryCard')}</span>
            </label>

            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                disabled={readOnly}
                checked={data.storageTypes.phone}
                onChange={(e) => updateStorageType('phone', e.target.checked)}
                className="rounded border-slate-300 text-purple-600"
              />
              <span>{t('forms.f007.storagePhone')}</span>
            </label>

            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                disabled={readOnly}
                checked={data.storageTypes.tablet}
                onChange={(e) => updateStorageType('tablet', e.target.checked)}
                className="rounded border-slate-300 text-purple-600"
              />
              <span>{t('forms.f007.storageTablet')}</span>
            </label>

            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                disabled={readOnly}
                checked={data.storageTypes.other}
                onChange={(e) => updateStorageType('other', e.target.checked)}
                className="rounded border-slate-300 text-purple-600"
              />
              <span>{t('forms.f007.storageOther')}</span>
            </label>
          </div>
        </div>

        {/* Device & Data Description (Multiple Items) */}
        <div className="mb-3">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-800 text-xs sm:text-sm">
                {t('forms.f007.itemsTitle')}
              </span>
              <span className="text-[11px] font-medium bg-purple-50 text-purple-700 border border-purple-200 px-2 py-0.5 rounded-full">
                {data.transferItems.length} {t('forms.f007.itemsCountUnit')}
              </span>
            </div>
            {!readOnly && (
              <button
                type="button"
                onClick={addTransferItem}
                className="no-print print:hidden inline-flex items-center gap-1 text-xs text-purple-700 bg-purple-50 hover:bg-purple-100 px-2.5 py-1 rounded font-medium border border-purple-200 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{t('forms.f007.addItemBtn')}</span>
              </button>
            )}
          </div>

          <div className="space-y-3">
            {data.transferItems.map((item, idx) => (
              <div
                key={idx}
                className="border border-slate-200 rounded-lg p-3 bg-slate-50/50 print:bg-white print:border-slate-800 print:break-inside-avoid"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-purple-800 print:text-black">
                    {t('forms.f007.itemPrefix')} {idx + 1}
                  </span>
                  {!readOnly && data.transferItems.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeTransferItem(idx)}
                      className="no-print print:hidden inline-flex items-center gap-1 text-[11px] text-rose-600 hover:text-rose-800 hover:bg-rose-50 px-2 py-0.5 rounded border border-rose-200"
                      title={t('forms.f007.removeItemTitle')}
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>{t('forms.f007.removeItemBtn')}</span>
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="block text-slate-600 font-medium mb-1">{t('forms.f007.modelName')}</label>
                    <input
                      type="text"
                      placeholder={t('forms.f007.modelPlaceholder')}
                      disabled={readOnly}
                      value={item.modelName}
                      onChange={(e) => updateTransferItem(idx, 'modelName', e.target.value)}
                      className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs bg-white disabled:bg-slate-50"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-600 font-medium mb-1">{t('forms.f007.serialNo')}</label>
                    <input
                      type="text"
                      placeholder={t('forms.f007.serialPlaceholder')}
                      disabled={readOnly}
                      value={item.serialNo}
                      onChange={(e) => updateTransferItem(idx, 'serialNo', e.target.value)}
                      className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs font-mono bg-white disabled:bg-slate-50"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-slate-700 font-bold mb-1">
                      {t('forms.f007.dataDetailsLabel')}
                    </label>
                    <textarea
                      rows={3}
                      placeholder={t('forms.f007.dataDetailsPlaceholder')}
                      disabled={readOnly}
                      value={item.dataDetails}
                      onChange={(e) => updateTransferItem(idx, 'dataDetails', e.target.value)}
                      className="w-full border border-slate-300 rounded p-2 text-xs bg-white focus:ring-1 focus:ring-emerald-500 disabled:bg-slate-50"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>

      {/* Step 3: อนุมัติ & ลงนาม 3 ฝ่าย */}
      <div className={`mb-5 print:mb-3 ${currentStep === 3 ? 'block' : 'hidden print:block'}`}>
        <div className="bg-slate-100 px-3 py-1.5 rounded font-bold text-slate-800 text-xs sm:text-sm mb-3 flex items-center justify-between border-l-4 border-purple-600 print:bg-slate-200">
          <span>{t('forms.f007.sec3Title')}</span>
          <span className="text-xs font-normal text-slate-500 print:text-black">
            {t('forms.f007.sec3Sub')}
          </span>
        </div>

        {/* Audit Notice */}
        <div className="mb-4 p-2.5 bg-slate-50 border border-slate-200 rounded text-[11px] text-slate-600 italic print:bg-white print:border-slate-800">
          {t('forms.f007.pdpaNotice')}
        </div>

        {/* Section 3: Signatures (3 ฝ่าย: ผู้ดำเนินการ, ผู้รับมอบ/เก็บรักษา, ผู้ตรวจสอบ/อนุมัติ) */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <SignatureBox
            title={t('forms.f007.sigOperatorTitle')}
            {...operatorSig}
            {...getHandSignatureProps(formData, onChange, readOnly, 'requesterSignatureImage')}
          />
          <SignatureBox title={t('forms.f007.sigCustodianTitle')} {...custodianSig} />
          <SignatureBox title={t('forms.f007.sigApproverTitle')} {...approverSig} />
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
