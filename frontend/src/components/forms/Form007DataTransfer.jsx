import React, { useState } from 'react';
import PrintHeader from '../common/PrintHeader';
import SignatureBox from '../common/SignatureBox';
import { FormStepperBar, FormStepperNav } from '../common/FormStepper';
import { getHandSignatureProps, getSignatureProps } from '../../utils/approvals';
import { DEPARTMENTS } from '../../data/masterData';
import { FileSpreadsheet, ArrowLeftRight, ShieldCheck, Plus, Trash2 } from 'lucide-react';

export default function Form007DataTransfer({
  formData = {},
  onChange = () => {},
  readOnly = false,
  isDigitalSign = true,
  currentRole = 'REQUESTER',
  workflowApprovals = [],
}) {
  const [currentStep, setCurrentStep] = useState(1);

  const STEPS = [
    { id: 1, title: '1. ข้อมูลการโอนย้าย', desc: 'ข้อมูลเอกสาร & แผนก', icon: FileSpreadsheet },
    { id: 2, title: '2. แหล่งข้อมูล & สื่อ', desc: 'ประเภทสื่อ & รายละเอียดข้อมูล', icon: ArrowLeftRight },
    { id: 3, title: '3. อนุมัติ & ลงนาม', desc: 'ลงนาม 3 ฝ่ายตามเกณฑ์ PDPA', icon: ShieldCheck },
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
      ...(formData.storageTypes || {}),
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
      ...(formData.approvals || {}),
    },
  };

  const operatorSig = getSignatureProps(
    workflowApprovals,
    ['IT_ACTION'],
    {
      signerName: data.approvals.operatorSign,
      position: data.approvals.operatorPosition || 'เจ้าหน้าที่ผู้ดำเนินการ',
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
      position: data.approvals.custodianPosition || 'ผู้รับมอบและเก็บรักษา',
      date: data.approvals.custodianDate || data.requestDate,
      notes: 'ได้รับมอบข้อมูลครบถ้วนสมบูรณ์',
    },
    isDigitalSign,
  );
  const approverSig = getSignatureProps(
    workflowApprovals,
    ['EXECUTIVE'],
    {
      signerName: data.approvals.approverSign,
      position: data.approvals.approverPosition || 'ผู้ตรวจสอบ / อนุมัติ (ผู้จัดการฝ่าย IT)',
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
          <span>ข้อมูลเอกสาร & แผนก</span>
          <span className="text-xs font-normal text-slate-500 print:text-black">
            (ควบคุมความปลอดภัยข้อมูลตามมาตรฐาน PDPA & ITGC)
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div>
            <label className="block text-slate-600 font-medium mb-1">เลขที่เอกสาร</label>
            <input
              type="text"
              disabled={readOnly}
              value={data.docNo}
              onChange={(e) => updateField('docNo', e.target.value)}
              className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs font-mono disabled:bg-slate-50"
            />
          </div>

          <div>
            <label className="block text-slate-600 font-medium mb-1">วันที่โอนย้าย</label>
            <input
              type="date"
              disabled={readOnly}
              value={data.requestDate}
              onChange={(e) => updateField('requestDate', e.target.value)}
              className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs disabled:bg-slate-50"
            />
          </div>

          <div>
            <label className="block text-slate-600 font-medium mb-1">แผนก</label>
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
            <span>ประเภทอุปกรณ์จัดเก็บข้อมูล (Storage Device Categories)</span>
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
              <span>HDD (ฮาร์ดดิสก์)</span>
            </label>

            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                disabled={readOnly}
                checked={data.storageTypes.ssd}
                onChange={(e) => updateStorageType('ssd', e.target.checked)}
                className="rounded border-slate-300 text-purple-600"
              />
              <span>SSD (Solid State Drive)</span>
            </label>

            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                disabled={readOnly}
                checked={data.storageTypes.cd}
                onChange={(e) => updateStorageType('cd', e.target.checked)}
                className="rounded border-slate-300 text-purple-600"
              />
              <span>CD / DVD</span>
            </label>

            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                disabled={readOnly}
                checked={data.storageTypes.flashDrive}
                onChange={(e) => updateStorageType('flashDrive', e.target.checked)}
                className="rounded border-slate-300 text-purple-600"
              />
              <span>Flash Drive / Thumb Drive</span>
            </label>

            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                disabled={readOnly}
                checked={data.storageTypes.memoryCard}
                onChange={(e) => updateStorageType('memoryCard', e.target.checked)}
                className="rounded border-slate-300 text-purple-600"
              />
              <span>Memory Card</span>
            </label>

            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                disabled={readOnly}
                checked={data.storageTypes.phone}
                onChange={(e) => updateStorageType('phone', e.target.checked)}
                className="rounded border-slate-300 text-purple-600"
              />
              <span>Smartphone</span>
            </label>

            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                disabled={readOnly}
                checked={data.storageTypes.tablet}
                onChange={(e) => updateStorageType('tablet', e.target.checked)}
                className="rounded border-slate-300 text-purple-600"
              />
              <span>Tablet</span>
            </label>

            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                disabled={readOnly}
                checked={data.storageTypes.other}
                onChange={(e) => updateStorageType('other', e.target.checked)}
                className="rounded border-slate-300 text-purple-600"
              />
              <span>อื่น ๆ (เช่น Cloud / NAS Server)</span>
            </label>
          </div>
        </div>

        {/* Device & Data Description (Multiple Items) */}
        <div className="mb-3">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-800 text-xs sm:text-sm">
                รายการอุปกรณ์และรายละเอียดข้อมูลที่ทำการโอนย้าย
              </span>
              <span className="text-[11px] font-medium bg-purple-50 text-purple-700 border border-purple-200 px-2 py-0.5 rounded-full">
                {data.transferItems.length} รายการ
              </span>
            </div>
            {!readOnly && (
              <button
                type="button"
                onClick={addTransferItem}
                className="no-print print:hidden inline-flex items-center gap-1 text-xs text-purple-700 bg-purple-50 hover:bg-purple-100 px-2.5 py-1 rounded font-medium border border-purple-200 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>เพิ่มรายการอุปกรณ์ / ข้อมูล</span>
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
                    รายการที่ {idx + 1}
                  </span>
                  {!readOnly && data.transferItems.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeTransferItem(idx)}
                      className="no-print print:hidden inline-flex items-center gap-1 text-[11px] text-rose-600 hover:text-rose-800 hover:bg-rose-50 px-2 py-0.5 rounded border border-rose-200"
                      title="ลบรายการนี้"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>ลบรายการ</span>
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="block text-slate-600 font-medium mb-1">ชื่อรุ่น (Model)</label>
                    <input
                      type="text"
                      placeholder="เช่น External HDD WD My Passport 2TB"
                      disabled={readOnly}
                      value={item.modelName}
                      onChange={(e) => updateTransferItem(idx, 'modelName', e.target.value)}
                      className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs bg-white disabled:bg-slate-50"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-600 font-medium mb-1">หมายเลขเครื่อง (Serial Number)</label>
                    <input
                      type="text"
                      placeholder="S/N"
                      disabled={readOnly}
                      value={item.serialNo}
                      onChange={(e) => updateTransferItem(idx, 'serialNo', e.target.value)}
                      className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs font-mono bg-white disabled:bg-slate-50"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-slate-700 font-bold mb-1">
                      รายละเอียดข้อมูลที่ทำการโอนย้าย (Data Description):
                    </label>
                    <textarea
                      rows={3}
                      placeholder="ระบุชื่อโฟลเดอร์ ประเภทไฟล์ ขนาดข้อมูล และความสำคัญของข้อมูล..."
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
          <span>ส่วนการอนุมัติและลงนามรับรอง</span>
          <span className="text-xs font-normal text-slate-500 print:text-black">
            (ผู้ดำเนินการ, ผู้รับมอบและเก็บรักษา, ผู้ตรวจสอบ/อนุมัติ)
          </span>
        </div>

        {/* Audit Notice */}
        <div className="mb-4 p-2.5 bg-slate-50 border border-slate-200 rounded text-[11px] text-slate-600 italic print:bg-white print:border-slate-800">
          หมายเหตุ: เอกสารนี้เป็นหลักฐานยืนยันการโอนย้ายข้อมูลบันทึกข้อมูลของฝ่าย IT เพื่อให้สอดคล้องกับนโยบายความปลอดภัยสารสนเทศ และกฎหมายที่เกี่ยวข้อง (พ.ร.บ. คุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562)
        </div>

        {/* Section 3: Signatures (3 ฝ่าย: ผู้ดำเนินการ, ผู้รับมอบ/เก็บรักษา, ผู้ตรวจสอบ/อนุมัติ) */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <SignatureBox
            title="ผู้ดำเนินการ"
            {...operatorSig}
            {...getHandSignatureProps(formData, onChange, readOnly, 'requesterSignatureImage')}
          />
          <SignatureBox title="ผู้รับมอบและเก็บรักษา" {...custodianSig} />
          <SignatureBox title="ผู้ตรวจสอบ / อนุมัติ" {...approverSig} />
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
