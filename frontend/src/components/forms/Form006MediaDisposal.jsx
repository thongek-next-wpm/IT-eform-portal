import React, { useState } from 'react';
import PrintHeader from '../common/PrintHeader';
import SignatureBox from '../common/SignatureBox';
import { FormStepperBar, FormStepperNav } from '../common/FormStepper';
import { getHandSignatureProps, getSignatureProps } from '../../utils/approvals';
import { DEPARTMENTS, isItRole } from '../../data/masterData';
import { FileText, Flame, ShieldAlert } from 'lucide-react';

export default function Form006MediaDisposal({
  formData = {},
  onChange = () => {},
  readOnly = false,
  isDigitalSign = true,
  currentRole = 'REQUESTER',
  workflowApprovals = [],
}) {
  const [currentStep, setCurrentStep] = useState(1);

  const STEPS = [
    { id: 1, title: '1. ข้อมูลสื่อบันทึก', desc: 'ข้อมูลเอกสาร & สื่อบันทึก', icon: FileText },
    { id: 2, title: '2. วิธีการทำลาย', desc: 'สาเหตุ & วิธีการทำลาย', icon: Flame },
    { id: 3, title: '3. รับรอง & ลงนาม', desc: 'ผลการทำลาย & พยาน ITGC', icon: ShieldAlert },
  ];
  const data = {
    docNo: formData.docNo || 'MD-2569-001',
    department: formData.department || DEPARTMENTS[9], // ฝ่าย IT default
    requestDate: formData.requestDate || new Date().toISOString().split('T')[0],
    mediaTypes: {
      hdd: false,
      ssd: false,
      cd: false,
      flashDrive: false,
      memoryCard: false,
      phone: false,
      tablet: false,
      other: false,
      ...(formData.mediaTypes || {}),
    },
    mediaTypeOther: formData.mediaTypeOther || '',
    modelName: formData.modelName || '',
    serialNo: formData.serialNo || '',
    capacity: formData.capacity || '',
    originalOwner: formData.originalOwner || '',
    reason: formData.reason || '',
    destructionMethod: formData.destructionMethod || 'physical', // 'physical', 'wiping', 'other'
    destructionOtherDesc: formData.destructionOtherDesc || '',
    approvals: {
      operatorSign: '',
      operatorPosition: 'เจ้าหน้าที่ฝ่ายไอที',
      operatorDate: '',
      approverSign: '',
      approverPosition: 'ผู้จัดการฝ่าย IT / ผู้บริหาร',
      approverDate: '',
      ...(formData.approvals || {}),
    },
  };

  const operatorSig = getSignatureProps(
    workflowApprovals,
    ['IT_ACTION'],
    {
      signerName: data.approvals.operatorSign,
      position: data.approvals.operatorPosition || 'เจ้าหน้าที่ฝ่ายไอที',
      date: data.approvals.operatorDate || data.requestDate,
    },
    isDigitalSign,
  );
  const approverSig = getSignatureProps(
    workflowApprovals,
    ['EXECUTIVE'],
    {
      signerName: data.approvals.approverSign,
      position: data.approvals.approverPosition || 'ผู้จัดการฝ่าย IT / ผู้บริหาร',
      date: data.approvals.approverDate || data.requestDate,
    },
    isDigitalSign,
  );

  const updateField = (key, val) => {
    if (readOnly) return;
    onChange({ ...data, [key]: val });
  };

  const updateMediaType = (key, val) => {
    if (readOnly) return;
    onChange({
      ...data,
      mediaTypes: { ...data.mediaTypes, [key]: val },
    });
  };

  const updateApproval = (key, val) => {
    onChange({
      ...data,
      approvals: { ...data.approvals, [key]: val },
    });
  };

  return (
    <div className="bg-white p-6 sm:p-8 rounded-xl shadow-xs border border-slate-200 a4-print-container">
      {/* Header */}
      <PrintHeader
        formCode="IMH-IT-006"
        titleTh="แบบฟอร์มการทำลายสื่อบันทึกข้อมูล"
        titleEn="IT Media Disposal Form"
        docNo={data.docNo}
      />

      <FormStepperBar steps={STEPS} currentStep={currentStep} onStepClick={setCurrentStep} />

      {/* Step 1: ข้อมูลเอกสาร & สื่อบันทึก */}
      <div className={`mb-5 print:mb-3 ${currentStep === 1 ? 'block' : 'hidden print:block'}`}>
        <div className="bg-slate-100 px-3 py-1.5 rounded font-bold text-slate-800 text-xs sm:text-sm mb-3 flex items-center justify-between border-l-4 border-red-600 print:bg-slate-200">
          <span>ข้อมูลเอกสาร & หน่วยงาน</span>
          <span className="text-xs font-normal text-slate-500 print:text-black">
            (ควบคุมตามมาตรฐานความมั่นคงปลอดภัยสารสนเทศ ITGC)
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

          <div>
            <label className="block text-slate-600 font-medium mb-1">วันที่ทำลาย</label>
            <input
              type="date"
              disabled={readOnly}
              value={data.requestDate}
              onChange={(e) => updateField('requestDate', e.target.value)}
              className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs disabled:bg-slate-50"
            />
          </div>
        </div>
      </div>

      {/* Section 2: รายละเอียดสื่อที่ขอทำลาย / ประเภทสื่อ */}
      <div className="mb-5">
        <div className="bg-slate-100 px-3 py-1.5 rounded font-bold text-slate-800 text-xs sm:text-sm mb-3 flex items-center justify-between border-l-4 border-slate-700 print:bg-slate-200">
          <span>รายละเอียดสื่อที่ขอทำลาย / ประเภทสื่อ</span>
        </div>

        {/* Media Type Checkboxes */}
        <div className="p-3 bg-slate-50 rounded border border-slate-200 mb-3 print:bg-white print:border-slate-800">
          <label className="block text-xs font-bold text-slate-800 mb-2">ประเภทสื่อบันทึกข้อมูล:</label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                disabled={readOnly}
                checked={data.mediaTypes.hdd}
                onChange={(e) => updateMediaType('hdd', e.target.checked)}
                className="rounded border-slate-300 text-red-600"
              />
              <span>HDD (ฮาร์ดดิสก์จานหมุน)</span>
            </label>

            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                disabled={readOnly}
                checked={data.mediaTypes.ssd}
                onChange={(e) => updateMediaType('ssd', e.target.checked)}
                className="rounded border-slate-300 text-red-600"
              />
              <span>SSD (Solid State Drive)</span>
            </label>

            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                disabled={readOnly}
                checked={data.mediaTypes.cd}
                onChange={(e) => updateMediaType('cd', e.target.checked)}
                className="rounded border-slate-300 text-red-600"
              />
              <span>CD / DVD</span>
            </label>

            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                disabled={readOnly}
                checked={data.mediaTypes.flashDrive}
                onChange={(e) => updateMediaType('flashDrive', e.target.checked)}
                className="rounded border-slate-300 text-red-600"
              />
              <span>Flash Drive / Thumb Drive</span>
            </label>

            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                disabled={readOnly}
                checked={data.mediaTypes.memoryCard}
                onChange={(e) => updateMediaType('memoryCard', e.target.checked)}
                className="rounded border-slate-300 text-red-600"
              />
              <span>Memory Card (SD/MicroSD)</span>
            </label>

            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                disabled={readOnly}
                checked={data.mediaTypes.phone}
                onChange={(e) => updateMediaType('phone', e.target.checked)}
                className="rounded border-slate-300 text-red-600"
              />
              <span>Smartphone</span>
            </label>

            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                disabled={readOnly}
                checked={data.mediaTypes.tablet}
                onChange={(e) => updateMediaType('tablet', e.target.checked)}
                className="rounded border-slate-300 text-red-600"
              />
              <span>Tablet</span>
            </label>

            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                disabled={readOnly}
                checked={data.mediaTypes.other}
                onChange={(e) => updateMediaType('other', e.target.checked)}
                className="rounded border-slate-300 text-red-600"
              />
              <span>อื่น ๆ</span>
            </label>
          </div>
        </div>

        {/* Media Details */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs mb-3">
          <div>
            <label className="block text-slate-600 font-medium mb-1">ชื่อรุ่น (Model)</label>
            <input
              type="text"
              placeholder="เช่น Seagate Barracuda"
              disabled={readOnly}
              value={data.modelName}
              onChange={(e) => updateField('modelName', e.target.value)}
              className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs disabled:bg-slate-50"
            />
          </div>

          <div>
            <label className="block text-slate-600 font-medium mb-1">หมายเลข / Serial No.</label>
            <input
              type="text"
              placeholder="Serial Number"
              disabled={readOnly}
              value={data.serialNo}
              onChange={(e) => updateField('serialNo', e.target.value)}
              className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs font-mono disabled:bg-slate-50"
            />
          </div>

          <div>
            <label className="block text-slate-600 font-medium mb-1">ขนาด / ความจุ</label>
            <input
              type="text"
              placeholder="เช่น 1TB, 500GB"
              disabled={readOnly}
              value={data.capacity}
              onChange={(e) => updateField('capacity', e.target.value)}
              className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs disabled:bg-slate-50"
            />
          </div>

          <div>
            <label className="block text-slate-600 font-medium mb-1">ผู้ครอบครองเดิม / เครื่องเดิม</label>
            <input
              type="text"
              placeholder="เช่น แผนกการเงิน / PC-FIN-02"
              disabled={readOnly}
              value={data.originalOwner}
              onChange={(e) => updateField('originalOwner', e.target.value)}
              className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs disabled:bg-slate-50"
            />
          </div>

          <div className="sm:col-span-4">
            <label className="block text-slate-600 font-medium mb-1">เหตุผลที่ทำลาย</label>
            <input
              type="text"
              placeholder="ระบุเหตุผล เช่น ชำรุดใช้งานไม่ได้, Bad Sector จำนวนมาก, หมดอายุการใช้งาน..."
              disabled={readOnly}
              value={data.reason}
              onChange={(e) => updateField('reason', e.target.value)}
              className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs disabled:bg-slate-50"
            />
          </div>
        </div>
      </div>

      {/* Step 2: วิธีการทำลายสื่อ */}
      <div className={`mb-5 print:mb-3 ${currentStep === 2 ? 'block' : 'hidden print:block'}`}>
        <div className="bg-slate-100 px-3 py-1.5 rounded font-bold text-slate-800 text-xs sm:text-sm mb-3 flex items-center justify-between border-l-4 border-red-600 print:bg-slate-200">
          <span>วิธีการทำลายสื่อบันทึกข้อมูล</span>
          <span className="text-xs font-normal text-slate-500 print:text-black">
            (มาตรฐาน DoD 5220.22-M / NIST 800-88)
          </span>
        </div>
        <div className="p-3 bg-slate-50 rounded border border-slate-200 text-xs print:bg-white print:border-slate-800">
          <label className="block text-xs font-bold text-slate-800 mb-2">วิธีการทำลายสื่อ:</label>
          <div className="space-y-1.5">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="destructionMethod"
                value="physical"
                disabled={readOnly}
                checked={data.destructionMethod === 'physical'}
                onChange={() => updateField('destructionMethod', 'physical')}
                className="text-red-600"
              />
              <span className="font-semibold text-slate-800">
                ☐ ทำลายทางกายภาพ (Physical Destruction) เช่น การบด, เจาะรูทะลุจานแม่เหล็ก, ตัด, เผา
              </span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="destructionMethod"
                value="wiping"
                disabled={readOnly}
                checked={data.destructionMethod === 'wiping'}
                onChange={() => updateField('destructionMethod', 'wiping')}
                className="text-red-600"
              />
              <span className="font-semibold text-slate-800">
                ☐ ลบข้อมูลด้วยซอฟต์แวร์ (Data Wiping / Overwriting ตามมาตรฐาน DoD 5220.22-M หรือ NIST 800-88)
              </span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="destructionMethod"
                value="other"
                disabled={readOnly}
                checked={data.destructionMethod === 'other'}
                onChange={() => updateField('destructionMethod', 'other')}
                className="text-red-600"
              />
              <span>☐ อื่น ๆ</span>
            </label>
            {data.destructionMethod === 'other' && (
              <input
                type="text"
                placeholder="ระบุวิธีการทำลายอื่น ๆ..."
                disabled={readOnly}
                value={data.destructionOtherDesc}
                onChange={(e) => updateField('destructionOtherDesc', e.target.value)}
                className="w-full border border-slate-300 rounded px-2.5 py-1 text-xs mt-1"
              />
            )}
          </div>
        </div>
      </div>

      {/* Step 3: ผลการทำลาย & ลงนามรับรอง */}
      <div className={`mb-5 print:mb-3 ${currentStep === 3 ? 'block' : 'hidden print:block'}`}>
        <div className="bg-slate-100 px-3 py-1.5 rounded font-bold text-slate-800 text-xs sm:text-sm mb-3 flex items-center justify-between border-l-4 border-red-600 print:bg-slate-200">
          <span>การลงนามรับรองการทำลายสื่อ</span>
          <span className="text-xs font-normal text-slate-500 print:text-black">
            (ผู้ดำเนินการ, ผู้ตรวจสอบ/อนุมัติ)
          </span>
        </div>

        {/* Audit & Legal Footer Notice */}
        <div className="mb-4 p-2.5 bg-slate-50 border border-slate-200 rounded text-[11px] text-slate-600 italic print:bg-white print:border-slate-800">
          หมายเหตุ: เอกสารนี้เป็นหลักฐานยืนยันการทำลายสื่อบันทึกข้อมูลของฝ่าย IT เพื่อให้สอดคล้องกับนโยบายความมั่นคงปลอดภัยสารสนเทศ (ITGC) และกฎหมายที่เกี่ยวข้อง (พ.ร.บ. คุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562)
        </div>

        {/* Section 3: Signatures (ผู้ดำเนินการ, ผู้ตรวจสอบ/อนุมัติ) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <SignatureBox
            title="ผู้ดำเนินการ (ฝ่าย IT)"
            {...operatorSig}
            {...getHandSignatureProps(formData, onChange, readOnly, 'requesterSignatureImage')}
          />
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
