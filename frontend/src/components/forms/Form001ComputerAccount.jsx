import React, { useState } from 'react';
import PrintHeader from '../common/PrintHeader';
import SignatureBox from '../common/SignatureBox';
import { FormStepperBar, FormStepperNav } from '../common/FormStepper';
import { getHandSignatureProps, getSignatureProps } from '../../utils/approvals';
import { DEPARTMENTS } from '../../data/masterData';
import { User, MonitorCheck, ShieldCheck } from 'lucide-react';

export default function Form001ComputerAccount({
  formData = {},
  onChange = () => {},
  readOnly = false,
  isDigitalSign = true,
  workflowApprovals = [],
}) {
  const [currentStep, setCurrentStep] = useState(1);

  const STEPS = [
    { id: 1, title: '1. ข้อมูลผู้ขอ', desc: 'ข้อมูลพนักงาน & แผนก', icon: User },
    { id: 2, title: '2. สิทธิ์ & ระบบ IT', desc: 'สิทธิ์อุปกรณ์ & IT Setup', icon: MonitorCheck },
    { id: 3, title: '3. ตรวจสอบ & ลงนาม', desc: 'ลงนามอนุมัติ 3 ฝ่าย', icon: ShieldCheck },
  ];

  const data = {
    requestDate: formData.requestDate || new Date().toISOString().split('T')[0],
    startDate: formData.startDate || '',
    title: formData.title || 'นาย',
    firstNameTh: formData.firstNameTh || '',
    lastNameTh: formData.lastNameTh || '',
    nickname: formData.nickname || '',
    empId: formData.empId || '',
    firstNameEn: formData.firstNameEn || '',
    lastNameEn: formData.lastNameEn || '',
    position: formData.position || '',
    department: formData.department || DEPARTMENTS[0],
    mobile: formData.mobile || '',
    usage: {
      pc: false,
      notebook: false,
      email: true,
      internet: true,
      domainUser: true,
      program: false,
      portal: true,
      ...(formData.usage || {}),
    },
    itSetup: {
      username: '',
      passwordMasked: '••••••••',
      pcAssetNo: '',
      vpnRequired: false,
      smartHealthUser: '',
      otherNotes: '',
      ...(formData.itSetup || {}),
    },
    approvals: {
      requesterSign: '',
      requesterDate: '',
      deptHeadSign: '',
      deptHeadDate: '',
      deptHeadApproved: null,
      itStaffSign: '',
      itStaffDate: '',
      ...(formData.approvals || {}),
    },
  };

  const requesterSig = getSignatureProps(
    workflowApprovals,
    ['REQUESTER'],
    {
      signerName: data.approvals.requesterSign || `${data.title} ${data.firstNameTh} ${data.lastNameTh}`.trim(),
      position: data.position || 'พนักงาน',
      date: data.approvals.requesterDate || data.requestDate,
    },
    isDigitalSign,
  );
  const deptHeadSig = getSignatureProps(
    workflowApprovals,
    ['DEPT_HEAD'],
    {
      signerName: data.approvals.deptHeadSign,
      position: 'หัวหน้าหน่วยงาน',
      date: data.approvals.deptHeadDate,
      notes: data.approvals.deptHeadApproved === false ? 'ไม่อนุมัติ' : '',
    },
    isDigitalSign,
  );
  const itSig = getSignatureProps(
    workflowApprovals,
    ['IT_ACTION'],
    {
      signerName: data.approvals.itStaffSign,
      position: 'เจ้าหน้าที่ฝ่ายไอที',
      date: data.approvals.itStaffDate,
    },
    isDigitalSign,
  );

  const updateUsage = (key, val) => {
    if (readOnly) return;
    onChange({
      ...data,
      usage: { ...data.usage, [key]: val },
    });
  };

  const updateField = (key, val) => {
    if (readOnly) return;
    onChange({
      ...data,
      [key]: val,
    });
  };

  const hasItSetupData = Boolean(
    data.itSetup.username ||
      data.itSetup.pcAssetNo ||
      data.itSetup.smartHealthUser ||
      data.itSetup.otherNotes ||
      data.itSetup.hasPassword
  );

  return (
    <div className="bg-white p-6 sm:p-8 rounded-xl shadow-xs border border-slate-200 a4-print-container">
      {/* Header */}
      <PrintHeader
        formCode="IMH-IT-001"
        titleTh="แบบฟอร์มขอใช้งาน Computer และ User Password"
        titleEn="Computer & User Password Request Form"
      />

      <FormStepperBar steps={STEPS} currentStep={currentStep} onStepClick={setCurrentStep} />

      {/* Step 1: ส่วนของพนักงานที่ขอใช้งาน */}
      <div className={`mb-5 print:mb-3 ${currentStep === 1 ? 'block' : 'hidden print:block'}`}>
        <div className="bg-slate-100 px-3 py-1.5 rounded font-bold text-slate-800 text-xs sm:text-sm mb-3 flex items-center justify-between border-l-4 border-emerald-600 print:bg-slate-200">
          <span>ส่วนของพนักงานที่ขอใช้งาน</span>
          <span className="text-xs font-normal text-slate-500 print:text-black">
            (สำหรับพนักงานใหม่ / ย้ายแผนก)
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs">
          <div>
            <label className="block text-slate-600 font-medium mb-1">วันที่ขอใช้งาน</label>
            <input
              type="date"
              disabled={readOnly}
              value={data.requestDate}
              onChange={(e) => updateField('requestDate', e.target.value)}
              className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs focus:ring-1 focus:ring-emerald-500 disabled:bg-slate-50"
            />
          </div>

          <div>
            <label className="block text-slate-600 font-medium mb-1">วันที่เริ่มงาน</label>
            <input
              type="date"
              disabled={readOnly}
              value={data.startDate}
              onChange={(e) => updateField('startDate', e.target.value)}
              className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs focus:ring-1 focus:ring-emerald-500 disabled:bg-slate-50"
            />
          </div>

          <div>
            <label className="block text-slate-600 font-medium mb-1">คำนำหน้า</label>
            <select
              disabled={readOnly}
              value={data.title}
              onChange={(e) => updateField('title', e.target.value)}
              className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs focus:ring-1 focus:ring-emerald-500 disabled:bg-slate-50"
            >
              <option value="นาย">นาย</option>
              <option value="นาง">นาง</option>
              <option value="นางสาว">นางสาว</option>
            </select>
          </div>

          <div>
            <label className="block text-slate-600 font-medium mb-1">รหัสพนักงาน</label>
            <input
              type="text"
              placeholder="เช่น IMH-6001"
              disabled={readOnly}
              value={data.empId}
              onChange={(e) => updateField('empId', e.target.value)}
              className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs focus:ring-1 focus:ring-emerald-500 disabled:bg-slate-50 font-mono"
            />
          </div>

          <div>
            <label className="block text-slate-600 font-medium mb-1">ชื่อ (ไทย)</label>
            <input
              type="text"
              disabled={readOnly}
              value={data.firstNameTh}
              onChange={(e) => updateField('firstNameTh', e.target.value)}
              className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs focus:ring-1 focus:ring-emerald-500 disabled:bg-slate-50"
            />
          </div>

          <div>
            <label className="block text-slate-600 font-medium mb-1">นามสกุล (ไทย)</label>
            <input
              type="text"
              disabled={readOnly}
              value={data.lastNameTh}
              onChange={(e) => updateField('lastNameTh', e.target.value)}
              className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs focus:ring-1 focus:ring-emerald-500 disabled:bg-slate-50"
            />
          </div>

          <div>
            <label className="block text-slate-600 font-medium mb-1">ชื่อเล่น</label>
            <input
              type="text"
              disabled={readOnly}
              value={data.nickname}
              onChange={(e) => updateField('nickname', e.target.value)}
              className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs focus:ring-1 focus:ring-emerald-500 disabled:bg-slate-50"
            />
          </div>

          <div>
            <label className="block text-slate-600 font-medium mb-1">เบอร์มือถือ</label>
            <input
              type="text"
              placeholder="08X-XXX-XXXX"
              disabled={readOnly}
              value={data.mobile}
              onChange={(e) => updateField('mobile', e.target.value)}
              className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs focus:ring-1 focus:ring-emerald-500 disabled:bg-slate-50"
            />
          </div>

          <div>
            <label className="block text-slate-600 font-medium mb-1">ชื่อ (อังกฤษ)</label>
            <input
              type="text"
              disabled={readOnly}
              value={data.firstNameEn}
              onChange={(e) => updateField('firstNameEn', e.target.value)}
              className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs focus:ring-1 focus:ring-emerald-500 disabled:bg-slate-50"
            />
          </div>

          <div>
            <label className="block text-slate-600 font-medium mb-1">นามสกุล (อังกฤษ)</label>
            <input
              type="text"
              disabled={readOnly}
              value={data.lastNameEn}
              onChange={(e) => updateField('lastNameEn', e.target.value)}
              className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs focus:ring-1 focus:ring-emerald-500 disabled:bg-slate-50"
            />
          </div>

          <div>
            <label className="block text-slate-600 font-medium mb-1">ตำแหน่ง</label>
            <input
              type="text"
              disabled={readOnly}
              value={data.position}
              onChange={(e) => updateField('position', e.target.value)}
              className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs focus:ring-1 focus:ring-emerald-500 disabled:bg-slate-50"
            />
          </div>

          <div>
            <label className="block text-slate-600 font-medium mb-1">หน่วยงาน / แผนก</label>
            <select
              disabled={readOnly}
              value={data.department}
              onChange={(e) => updateField('department', e.target.value)}
              className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs focus:ring-1 focus:ring-emerald-500 disabled:bg-slate-50"
            >
              {DEPARTMENTS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Step 2: สิทธิ์การใช้งาน & ส่วนงานฝ่าย IT Setup */}
      <div className={`mb-5 print:mb-3 ${currentStep === 2 ? 'block' : 'hidden print:block'}`}>
        {/* Checkboxes: การใช้งาน */}
        <div className="p-3 bg-slate-50 rounded border border-slate-200 mb-4 print:bg-white print:border-slate-800">
          <label className="block text-xs font-bold text-slate-800 mb-2">
            สิทธิ์การใช้งานที่ต้องการร้องขอ:
          </label>
          <div className="flex flex-wrap gap-4 text-xs">
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                disabled={readOnly}
                checked={data.usage.pc}
                onChange={(e) => updateUsage('pc', e.target.checked)}
                className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
              />
              <span>Computer PC</span>
            </label>

            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                disabled={readOnly}
                checked={data.usage.notebook}
                onChange={(e) => updateUsage('notebook', e.target.checked)}
                className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
              />
              <span>Notebook</span>
            </label>

            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                disabled={readOnly}
                checked={data.usage.email}
                onChange={(e) => updateUsage('email', e.target.checked)}
                className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
              />
              <span>Email (@intermed.co.th)</span>
            </label>

            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                disabled={readOnly}
                checked={data.usage.internet}
                onChange={(e) => updateUsage('internet', e.target.checked)}
                className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
              />
              <span>Internet</span>
            </label>

            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                disabled={readOnly}
                checked={data.usage.domainUser}
                onChange={(e) => updateUsage('domainUser', e.target.checked)}
                className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
              />
              <span>User เข้าคอมพิวเตอร์ (Active Directory)</span>
            </label>

            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                disabled={readOnly}
                checked={Boolean(data.usage.program)}
                onChange={(e) => updateUsage('program', e.target.checked)}
                className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
              />
              <span>เข้าใช้โปรแกรมโรงพยาบาล (Smart Health / HIS)</span>
            </label>

            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                disabled={readOnly}
                checked={Boolean(data.usage.portal)}
                onChange={(e) => updateUsage('portal', e.target.checked)}
                className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
              />
              <span>เข้าใช้งานเว็บนี้ (IMH-IT Portal)</span>
            </label>
          </div>
        </div>

        {/* Section: ส่วนงานฝ่าย IT Setup (บันทึกข้อมูลที่ระบบหลังบ้าน /db) */}
        <div className="mb-4 no-print">
          <div className="bg-slate-100 px-3 py-1.5 rounded font-bold text-slate-800 text-xs sm:text-sm mb-2 flex items-center justify-between border-l-4 border-emerald-600">
            <span>ส่วนงานฝ่าย IT Setup (สำหรับเจ้าหน้าที่ไอที)</span>
            <span className="text-[11px] font-normal text-slate-500">
              (บันทึกข้อมูลในระบบหลังบ้าน /db)
            </span>
          </div>

          {hasItSetupData ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-xs bg-slate-50/60 p-3 rounded border border-slate-200">
              <div>
                <span className="block text-slate-500 mb-0.5">Username ที่กำหนด</span>
                <span className="font-mono font-semibold text-slate-800">{data.itSetup.username || '-'}</span>
              </div>
              <div>
                <span className="block text-slate-500 mb-0.5">รหัสผ่านเริ่มต้น (Masked)</span>
                <span className="font-mono font-semibold text-slate-800">
                  {data.itSetup.hasPassword ? '••••••••' : '-'}
                </span>
              </div>
              <div>
                <span className="block text-slate-500 mb-0.5">รหัสเครื่อง Computer PC / Notebook</span>
                <span className="font-mono font-semibold text-slate-800">{data.itSetup.pcAssetNo || '-'}</span>
              </div>
              <div>
                <span className="block text-slate-500 mb-0.5">Username ระบบ Smart Health</span>
                <span className="font-mono font-semibold text-slate-800">{data.itSetup.smartHealthUser || '-'}</span>
              </div>
              <div className="sm:col-span-2">
                <span className="block text-slate-500 mb-0.5">รายละเอียดอื่น ๆ / สิทธิ์โฟลเดอร์</span>
                <span className="text-slate-800">{data.itSetup.otherNotes || '-'}</span>
              </div>
            </div>
          ) : (
            <div className="text-xs text-slate-600 bg-slate-50 px-3 py-2.5 rounded border border-dashed border-slate-300">
              ส่วนงานกำหนดบัญชีผู้ใช้ รหัสผ่านเริ่มต้น รหัสเครื่อง และสิทธิ์ระบบ — ฝ่าย IT จะดำเนินการและบันทึกข้อมูลผ่านระบบหลังบ้าน (<span className="font-mono">/db</span> → ตาราง <span className="font-mono">form_001_accounts</span>)
            </div>
          )}
        </div>

        {/* Print-only IT Setup Section */}
        <div className="hidden print:block mb-4">
          <div className="bg-slate-200 px-3 py-1.5 rounded font-bold text-slate-800 text-xs mb-3 flex items-center justify-between border-l-4 border-emerald-600">
            <span>ส่วนงานฝ่าย IT Setup (สำหรับเจ้าหน้าที่ไอที)</span>
            <span className="text-[11px] font-normal text-black">(กำหนดสิทธิ์และบัญชีผู้ใช้งาน)</span>
          </div>

          <div className="grid grid-cols-3 gap-3 text-xs bg-white p-3 rounded border border-slate-800">
            <div>
              <div className="text-slate-600 font-medium mb-1">Username ที่กำหนด</div>
              <div className="border-b border-slate-400 pb-0.5 font-mono min-h-5">
                {data.itSetup.username || ''}
              </div>
            </div>
            <div>
              <div className="text-slate-600 font-medium mb-1">รหัสผ่านเริ่มต้น (Masked - PDPA / ITGC)</div>
              <div className="border-b border-slate-400 pb-0.5 font-mono min-h-5">
                {data.itSetup.hasPassword ? '••••••••' : ''}
              </div>
            </div>
            <div>
              <div className="text-slate-600 font-medium mb-1">รหัสเครื่อง Computer PC / Notebook</div>
              <div className="border-b border-slate-400 pb-0.5 font-mono min-h-5">
                {data.itSetup.pcAssetNo || ''}
              </div>
            </div>
            <div>
              <div className="text-slate-600 font-medium mb-1">Username ระบบ Smart Health</div>
              <div className="border-b border-slate-400 pb-0.5 font-mono min-h-5">
                {data.itSetup.smartHealthUser || ''}
              </div>
            </div>
            <div className="col-span-2">
              <div className="text-slate-600 font-medium mb-1">รายละเอียดอื่น ๆ / สิทธิ์โฟลเดอร์</div>
              <div className="border-b border-slate-400 pb-0.5 min-h-5">
                {data.itSetup.otherNotes || ''}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Step 3: Signatures Block (3 Parties) */}
      <div className={`mb-5 print:mb-3 ${currentStep === 3 ? 'block' : 'hidden print:block'}`}>
        <div className="bg-slate-100 px-3 py-1.5 rounded font-bold text-slate-800 text-xs sm:text-sm mb-3 flex items-center justify-between border-l-4 border-emerald-600 print:bg-slate-200">
          <span>ส่วนการอนุมัติและลงนามรับรอง</span>
          <span className="text-xs font-normal text-slate-500 print:text-black">
            (ผู้ขอใช้งาน, หัวหน้าหน่วยงาน, เจ้าหน้าที่ฝ่ายไอที)
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <SignatureBox
            title="ผู้ขอใช้งาน"
            {...requesterSig}
            {...getHandSignatureProps(formData, onChange, readOnly, 'requesterSignatureImage')}
          />
          <SignatureBox title="ผู้อนุมัติ (หัวหน้าหน่วยงาน)" {...deptHeadSig} />
          <SignatureBox title="ผู้ดำเนินการ (ฝ่าย IT)" {...itSig} />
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
