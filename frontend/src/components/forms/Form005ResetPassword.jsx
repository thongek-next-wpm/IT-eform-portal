import React, { useState } from 'react';
import PrintHeader from '../common/PrintHeader';
import SignatureBox from '../common/SignatureBox';
import { FormStepperBar, FormStepperNav } from '../common/FormStepper';
import { getHandSignatureProps, getSignatureProps } from '../../utils/approvals';
import { DEPARTMENTS } from '../../data/masterData';
import { User, KeyRound, ShieldCheck, Check } from 'lucide-react';

export default function Form005ResetPassword({
  formData = {},
  onChange = () => {},
  readOnly = false,
  isDigitalSign = true,
  workflowApprovals = [],
}) {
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
      ...(formData.targetSystems || {}),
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
      ...(formData.approvals || {}),
    },
  };

  const requesterSig = getSignatureProps(
    workflowApprovals,
    ['REQUESTER'],
    {
      signerName: data.approvals.requesterSign || data.name,
      position: 'ผู้ใช้งาน',
      date: data.approvals.requesterDate || data.requestDate,
    },
    isDigitalSign,
  );
  const deptHeadSig = getSignatureProps(
    workflowApprovals,
    ['DEPT_HEAD'],
    {
      signerName: data.approvals.deptHeadSign,
      position: 'หัวหน้าแผนก / ผู้จัดการ',
      date: data.approvals.deptHeadDate,
      notes: 'รับรองว่าเป็นเจ้าของบัญชีผู้ใช้งานจริง',
    },
    isDigitalSign,
  );
  const itSig = getSignatureProps(
    workflowApprovals,
    ['IT_ACTION'],
    {
      signerName: data.approvals.itStaffSign,
      position: 'เจ้าหน้าที่ฝ่ายไอที',
      date: data.approvals.itStaffDate || data.requestDate,
      notes: 'ดำเนินการรีเซ็ตและส่งมอบรหัสผ่านเรียบร้อย',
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
    { id: 1, title: 'ข้อมูลผู้ขอ', desc: 'ยืนยันตัวตนเจ้าของบัญชี', icon: User },
    { id: 2, title: 'ระบบ & สาเหตุ', desc: 'ระบุระบบและเหตุผล', icon: KeyRound },
    { id: 3, title: 'ตรวจสอบ & ลงนาม', desc: 'รับรองและส่งมอบสิทธิ์', icon: ShieldCheck },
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
          <span>ส่วนที่ 1: ข้อมูลผู้ขอ Reset รหัสผ่าน</span>
          <span className="text-[11px] font-normal text-slate-500 print:text-black">
            (ยืนยันตัวตนเจ้าของบัญชี)
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-3 text-xs mb-3">
          <div>
            <label className="block text-slate-600 font-medium mb-1">วันที่ขอ</label>
            <input
              type="date"
              disabled={readOnly}
              value={data.requestDate}
              onChange={(e) => updateField('requestDate', e.target.value)}
              className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs disabled:bg-slate-50"
            />
          </div>

          <div>
            <label className="block text-slate-600 font-medium mb-1">ชื่อ (นาย/นาง/น.ส.) นามสกุล</label>
            <input
              type="text"
              placeholder="ชื่อ-นามสกุล เจ้าของบัญชี"
              disabled={readOnly}
              value={data.name}
              onChange={(e) => updateField('name', e.target.value)}
              className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs disabled:bg-slate-50"
            />
          </div>

          <div>
            <label className="block text-slate-600 font-medium mb-1">แผนก (Department)</label>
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
            <label className="block text-slate-600 font-medium mb-1">USERNAME (บัญชีผู้ใช้เดิม)</label>
            <input
              type="text"
              placeholder="เช่น somchai.w"
              disabled={readOnly}
              value={data.username}
              onChange={(e) => updateField('username', e.target.value)}
              className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs font-mono disabled:bg-slate-50"
            />
          </div>

          <div>
            <label className="block text-slate-600 font-medium mb-1">E-MAIL ของผู้ขอ</label>
            <input
              type="email"
              placeholder="email@intermed.co.th"
              disabled={readOnly}
              value={data.email}
              onChange={(e) => updateField('email', e.target.value)}
              className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs disabled:bg-slate-50"
            />
          </div>

          <div>
            <label className="block text-slate-600 font-medium mb-1">
              รหัสผ่านชั่วคราวใหม่ (IT ดำเนินการ)
            </label>
            <div className="no-print w-full border border-dashed border-slate-300 bg-slate-50 rounded px-2.5 py-1.5 text-xs text-slate-600">
              {data.hasTempPassword
                ? 'กำหนดรหัสผ่านชั่วคราวแล้ว (••••••••)'
                : 'ฝ่าย IT กำหนดรหัสผ่านผ่านระบบหลังบ้าน (/db)'}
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
          <span>ส่วนที่ 2: ระบบที่ต้องการ Reset & สาเหตุ</span>
          <span className="text-[11px] font-normal text-slate-500 print:text-black">
            (ระบุระบบและเหตุผล)
          </span>
        </div>

        {/* Target Systems Checkboxes */}
        <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 mb-3 print:bg-white print:border-slate-800">
          <label className="block text-xs font-bold text-slate-800 mb-2">
            ขอ Reset รหัสผ่านของระบบใด:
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
              <span>AD (รหัสเข้าคอมพิวเตอร์ / Windows Domain)</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer p-1.5 rounded hover:bg-slate-100 transition">
              <input
                type="checkbox"
                disabled={readOnly}
                checked={data.targetSystems.email}
                onChange={(e) => updateTarget('email', e.target.checked)}
                className="rounded border-slate-300 text-rose-600"
              />
              <span>E-MAIL (@intermed.co.th)</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer p-1.5 rounded hover:bg-slate-100 transition">
              <input
                type="checkbox"
                disabled={readOnly}
                checked={data.targetSystems.vpn}
                onChange={(e) => updateTarget('vpn', e.target.checked)}
                className="rounded border-slate-300 text-rose-600"
              />
              <span>VPN (Fortinet)</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer p-1.5 rounded hover:bg-slate-100 transition">
              <input
                type="checkbox"
                disabled={readOnly}
                checked={data.targetSystems.smartHealth}
                onChange={(e) => updateTarget('smartHealth', e.target.checked)}
                className="rounded border-slate-300 text-rose-600"
              />
              <span>Smart Health (ระบบบริหารโรงพยาบาล)</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer p-1.5 rounded hover:bg-slate-100 transition sm:col-span-2">
              <input
                type="checkbox"
                disabled={readOnly}
                checked={data.targetSystems.other}
                onChange={(e) => updateTarget('other', e.target.checked)}
                className="rounded border-slate-300 text-rose-600"
              />
              <span>อื่น ๆ</span>
            </label>
          </div>

          {data.targetSystems.other && (
            <input
              type="text"
              placeholder="ระบุระบบอื่น ๆ..."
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
            สาเหตุในการขอ Reset รหัสผ่าน:
          </label>
          <textarea
            rows={3}
            placeholder="ระบุสาเหตุ เช่น ลืมรหัสผ่าน, บัญชีถูกระงับชั่วคราว, ใส่รหัสผ่านผิดเกินกำหนด..."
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
          <span>ส่วนที่ 3: การรับรองและลงนาม (Signatures & Approvals)</span>
          <span className="text-[11px] font-normal text-slate-500 print:text-black">
            (ผู้ขอ, หัวหน้าแผนกรับรอง, เจ้าหน้าที่ไอทีดำเนินการ)
          </span>
        </div>

        {/* On-screen Summary Card (เฉพาะหน้าเว็บ) */}
        <div className="no-print mb-4 p-3 bg-slate-50 rounded-lg border border-slate-200 text-xs text-slate-700">
          <div className="font-bold text-slate-800 mb-1.5 text-xs flex items-center gap-1.5">
            <Check className="w-3.5 h-3.5 text-emerald-600" />
            สรุปข้อมูลคำขอก่อนลงนาม:
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px] text-slate-600">
            <div>• ผู้ขอ Reset: <b className="text-slate-800">{data.name || '-'}</b> ({data.department})</div>
            <div>• บัญชี Username: <b className="text-slate-800 font-mono">{data.username || '-'}</b></div>
            <div>• วันที่ยื่นคำขอ: <b className="text-slate-800">{data.requestDate || '-'}</b></div>
            <div>
              • ระบบที่ขอ: <b className="text-slate-800">
                {[
                  data.targetSystems.ad && 'AD',
                  data.targetSystems.email && 'Email',
                  data.targetSystems.vpn && 'VPN',
                  data.targetSystems.smartHealth && 'Smart Health',
                  data.targetSystems.other && (data.targetOtherDesc || 'อื่น ๆ'),
                ].filter(Boolean).join(', ') || 'ยังไม่ได้เลือกระบบ'}
              </b>
            </div>
            <div className="sm:col-span-2">
              • สาเหตุ: <span className="text-slate-800">{data.reason || '-'}</span>
            </div>
          </div>
        </div>

        {/* 3 Signature Boxes */}
        <div className="grid grid-cols-1 sm:grid-cols-3 print:grid-cols-3 gap-2.5">
          <SignatureBox
            title="ผู้ขอ Reset รหัสผ่าน"
            {...requesterSig}
            {...getHandSignatureProps(formData, onChange, readOnly, 'requesterSignatureImage')}
          />
          <SignatureBox title="หัวหน้าหน่วยงาน (รับรองตัวตน)" {...deptHeadSig} />
          <SignatureBox title="เจ้าหน้าที่ฝ่าย IT (ผู้ดำเนินการ)" {...itSig} />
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
