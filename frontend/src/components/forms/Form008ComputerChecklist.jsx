import React, { useEffect, useState } from 'react';
import PrintHeader from '../common/PrintHeader';
import SignatureBox from '../common/SignatureBox';
import { FormStepperBar, FormStepperNav } from '../common/FormStepper';
import { getHandSignatureProps, getSignatureProps } from '../../utils/approvals';
import { DEPARTMENTS, isItRole } from '../../data/masterData';
import { User, ClipboardCheck, Award, ShieldAlert, CheckCheck } from 'lucide-react';

const DEFAULT_CHECKLIST = [
  {
    id: 1,
    title: 'สภาพตัวเครื่องภายนอก',
    desc: 'คอมพิวเตอร์เปิดติดหรือไม่, สายชาร์จไฟชำรุดหรือไม่, สาย LAN เสียบแล้วไฟขึ้นหรือไม่, พัดลมระบายความร้อนมีเสียงดังผิดปกติหรือไม่',
    isNormal: true,
    detail: 'เปิดติดปกติ สายไฟไม่มีรอยชำรุด พัดลมระบายความร้อนทำงานเงียบ',
  },
  {
    id: 2,
    title: 'ระบบปฏิบัติการ (Operating System)',
    desc: 'ระบบปฏิบัติการใช้งานได้หรือไม่ (ตรวจสอบเวอร์ชัน Windows และการ Activate License)',
    isNormal: true,
    detail: 'Windows 11 Pro 64-bit Activate ลิขสิทธิ์ถูกต้อง',
  },
  {
    id: 3,
    title: 'เชื่อมต่อกับ Active Directory (AD)',
    desc: 'ตรวจสอบเครื่องคอมพิวเตอร์เชื่อมต่อ Active Directory (AD) โดเมนโรงพยาบาลได้ปกติ',
    isNormal: true,
    detail: 'เชื่อมต่อ Domain IMH.LOCAL ได้ปกติ นโยบายความปลอดภัยอัปเดตสมบูรณ์',
  },
  {
    id: 4,
    title: 'โปรแกรมพื้นฐานขององค์กร',
    desc: 'ซอฟต์แวร์หลัก (Microsoft Office, Winspeed, Smart Health, i-Report, i-Link, Attendance, Fortinet VPN) เปิดใช้งานได้ปกติ ไม่ติด Error',
    isNormal: true,
    detail: 'เปิดโปรแกรม Winspeed และ Office 365 ได้ปกติ ไม่พบข้อผิดพลาด',
  },
  {
    id: 5,
    title: 'ลบไฟล์ขยะ (Disk Cleanup)',
    desc: 'เคลียร์ Temporary Files, Cache และลบไฟล์ใน Recycle Bin เพื่อเพิ่มพื้นที่ว่างใน Hard Disk',
    isNormal: true,
    detail: 'เคลียร์ Temp และ Recycle Bin เรียบร้อย ได้พื้นที่ว่างคืนมา',
  },
  {
    id: 6,
    title: 'Drive Mapping (การเชื่อมต่อไดรฟ์กลาง)',
    desc: 'ตรวจสอบว่าไดรฟ์กลาง (เช่น ไดรฟ์ Z:, S:) แสดงผลปกติ มีการเชื่อมต่ออัตโนมัติ (Reconnect at sign-in) และไอคอนไม่ขึ้นกากบาทสีแดง',
    isNormal: true,
    detail: 'ไดรฟ์กลาง Z: เชื่อมต่อปกติ เข้าถึงไฟล์ส่วนกลางได้สะดวกรวดเร็ว',
  },
  {
    id: 7,
    title: 'Driver (ไดรเวอร์อุปกรณ์ต่อพ่วง)',
    desc: 'ตรวจสอบไดรเวอร์เครื่องปริ้นเตอร์ใช้งานได้หรือไม่, Smart Card อ่านบัตรประชาชนได้หรือไม่, เครื่องสแกนม่านตาสแกนใช้งานได้หรือไม่',
    isNormal: true,
    detail: 'ไดรเวอร์ Printer และ Smart Card Reader ทดสอบอ่านบัตรผ่าน',
  },
  {
    id: 8,
    title: 'ฐานข้อมูล (Database Connectivity)',
    desc: 'ตรวจสอบตัวฐานข้อมูล (Database) เปิดเข้าใช้งานได้หรือไม่ (เช่น Winspeed, Smart Health, i-Report)',
    isNormal: true,
    detail: 'เชื่อมต่อฐานข้อมูล SQL Database ผ่านเครือข่ายความเร็วสูง',
  },
  {
    id: 9,
    title: 'โปรแกรมความปลอดภัย (Antivirus & Security Update)',
    desc: 'ตรวจสอบการทำงานของซอฟต์แวร์แอนตี้ไวรัส อัปเดตนิยามไวรัสล่าสุด และไม่มีการติดตั้งโปรแกรมที่ไม่ได้รับอนุญาต',
    isNormal: true,
    detail: 'ระบบป้องกันไวรัสอัปเดตล่าสุด สแกนไม่พบสิ่งผิดปกติหรือไวรัส',
  },
  {
    id: 10,
    title: 'การสำรองข้อมูล (Backup) และการใช้งานทั่วไป',
    desc: 'ตรวจสอบการสำรองข้อมูลงานสำคัญไปยังไดรฟ์กลางหรือคลาวด์องค์กร และแนะนำการใช้งานที่ถูกต้องแก่พนักงาน',
    isNormal: true,
    detail: 'ผู้ใช้งานจัดเก็บไฟล์งานในไดรฟ์กลาง Z: เป็นประจำตามคำแนะนำ',
  },
];

export default function Form008ComputerChecklist({
  formData = {},
  onChange = () => {},
  readOnly = false,
  isDigitalSign = true,
  currentRole = 'REQUESTER',
  workflowApprovals = [],
}) {
  const data = {
    userFullName: formData.userFullName || '',
    empId: formData.empId || '',
    position: formData.position || '',
    department: formData.department || DEPARTMENTS[0],
    phone: formData.phone || '',
    deviceType: formData.deviceType || '',
    checkDate: formData.checkDate || new Date().toISOString().split('T')[0],
    checklist: formData.checklist || DEFAULT_CHECKLIST,
    overallResult: formData.overallResult || 'NORMAL', // 'NORMAL' or 'ABNORMAL'
    notes: formData.notes || 'เครื่องคอมพิวเตอร์ผ่านเกณฑ์การตรวจสอบและบำรุงรักษาประจำรอบ ITGC',
    approvals: {
      inspectorSign: '',
      inspectorPosition: 'เจ้าหน้าที่ผู้ตรวจสอบ (ฝ่าย IT)',
      inspectorDate: '',
      inspectedSign: '',
      inspectedPosition: 'ผู้รับการตรวจสอบ (พนักงานผู้ใช้เครื่อง)',
      inspectedDate: '',
      ...(formData.approvals || {}),
    },
  };

  const isItStaff = isItRole(currentRole);
  const [currentStep, setCurrentStep] = useState(1);
  const [assetOptions, setAssetOptions] = useState([]);
  const [isCustomDevice, setIsCustomDevice] = useState(false);

  useEffect(() => {
    let active = true;
    if (import.meta.env?.VITE_DEMO_MODE === 'true') {
      import('../../utils/demoStore').then(({ DEMO_ASSETS }) => {
        if (active) setAssetOptions(DEMO_ASSETS);
      });
      return () => { active = false; };
    }
    fetch('/api/assets')
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (!active || !json?.success || !Array.isArray(json.data)) return;
        const usable = json.data.filter((a) => a && a.assetCode && a.status !== 'DISPOSED');
        setAssetOptions(usable);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const formatAssetOptionValue = (asset) => {
    if (!asset) return '';
    const detail = [asset.brand, asset.model].filter(Boolean).join(' ').trim();
    return detail ? `${asset.assetCode} (${detail})` : asset.assetCode;
  };

  const matchedAssetOption = assetOptions.find(
    (a) =>
      formatAssetOptionValue(a) === data.deviceType ||
      a.assetCode === data.deviceType
  );
  const selectDeviceValue = isCustomDevice
    ? '__CUSTOM__'
    : matchedAssetOption
      ? formatAssetOptionValue(matchedAssetOption)
      : data.deviceType
        ? '__CUSTOM__'
        : '';

  const inspectorSig = getSignatureProps(
    workflowApprovals,
    ['IT_ACTION'],
    {
      signerName: data.approvals.inspectorSign,
      position: data.approvals.inspectorPosition || 'เจ้าหน้าที่ผู้ตรวจสอบฝ่ายไอที',
      date: data.approvals.inspectorDate || data.checkDate,
      notes: 'ได้ตรวจสอบตามรายการ Checklist 10 รายการครบถ้วน',
    },
    isDigitalSign,
  );
  const inspectedSig = getSignatureProps(
    workflowApprovals,
    ['REQUESTER'],
    {
      signerName: data.approvals.inspectedSign || data.userFullName,
      position: data.approvals.inspectedPosition || data.position || 'ผู้ใช้งานประจำเครื่อง',
      date: data.approvals.inspectedDate || data.checkDate,
      notes: 'รับทราบผลการตรวจสอบและบำรุงรักษา',
    },
    isDigitalSign,
  );

  const STEPS = [
    { id: 1, title: '1. ข้อมูลเครื่อง & ผู้ใช้', desc: 'ข้อมูลพนักงาน & สเปกเครื่อง', icon: User },
    { id: 2, title: '2. รายการตรวจเช็ค (10)', desc: 'Checklist PM 10 หมวดหมู่', icon: ClipboardCheck },
    { id: 3, title: '3. สรุปผล & ลงนาม', desc: 'สรุปการตรวจ & ลายเซ็นรับรอง', icon: Award },
  ];

  const updateField = (key, val) => {
    if (readOnly) return;
    onChange({ ...data, [key]: val });
  };

  const updateChecklistItem = (index, field, val) => {
    if (readOnly || !isItStaff) return;
    const nextChecklist = data.checklist.map((item, idx) =>
      idx === index ? { ...item, [field]: val } : item
    );
    const nextData = { ...data, checklist: nextChecklist };
    if (field === 'isNormal') {
      const hasAbnormal = nextChecklist.some((it) => it.isNormal === false);
      nextData.overallResult = hasAbnormal ? 'ABNORMAL' : 'NORMAL';
    }
    onChange(nextData);
  };

  const markAllChecklistNormal = () => {
    if (readOnly || !isItStaff) return;
    const nextChecklist = data.checklist.map((item) => ({ ...item, isNormal: true }));
    onChange({
      ...data,
      checklist: nextChecklist,
      overallResult: 'NORMAL',
    });
  };

  return (
    <div className="bg-white p-6 sm:p-8 rounded-xl shadow-xs border border-slate-200 a4-print-container">
      {/* Header */}
      <PrintHeader
        formCode="IMH-IT-008"
        titleTh="การตรวจสอบและดูแลรักษาคอมพิวเตอร์ในองค์กร"
        titleEn="Preventive Maintenance (PM) Checklist"
      />

      <FormStepperBar steps={STEPS} currentStep={currentStep} onStepClick={setCurrentStep} />

      {/* Step 1: ข้อมูลผู้รับการตรวจสอบ */}
      <div className={`mb-5 print:mb-3 ${currentStep === 1 ? 'block' : 'hidden print:block'}`}>
        <div className="bg-slate-100 px-3 py-1.5 rounded font-bold text-slate-800 text-xs sm:text-sm mb-3 flex items-center justify-between border-l-4 border-teal-600 print:bg-slate-200">
          <span>ข้อมูลผู้รับการตรวจสอบ & อุปกรณ์</span>
          <span className="text-xs font-normal text-slate-500 print:text-black">
            (เกณฑ์การตรวจเช็คตามมาตรฐาน ITGC ประจำปี 2569)
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs">
          <div>
            <label className="block text-slate-600 font-medium mb-1">ชื่อ (นาย/นาง/น.ส.) นามสกุล</label>
            <input
              type="text"
              placeholder="ชื่อ-นามสกุล ผู้ใช้งาน"
              disabled={readOnly}
              value={data.userFullName}
              onChange={(e) => updateField('userFullName', e.target.value)}
              className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs disabled:bg-slate-50"
            />
          </div>

          <div>
            <label className="block text-slate-600 font-medium mb-1">รหัสพนักงาน</label>
            <input
              type="text"
              placeholder="เช่น IMH-2005"
              disabled={readOnly}
              value={data.empId}
              onChange={(e) => updateField('empId', e.target.value)}
              className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs font-mono disabled:bg-slate-50"
            />
          </div>

          <div>
            <label className="block text-slate-600 font-medium mb-1">ตำแหน่ง</label>
            <input
              type="text"
              disabled={readOnly}
              value={data.position}
              onChange={(e) => updateField('position', e.target.value)}
              className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs disabled:bg-slate-50"
            />
          </div>

          <div>
            <label className="block text-slate-600 font-medium mb-1">หน่วยงาน / แผนก</label>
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
            <label className="block text-slate-600 font-medium mb-1">เบอร์โทรติดต่อ</label>
            <input
              type="text"
              placeholder="เบอร์โทร / ต่อภายใน"
              disabled={readOnly}
              value={data.phone}
              onChange={(e) => updateField('phone', e.target.value)}
              className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs disabled:bg-slate-50"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-slate-600 font-medium mb-1">
              อุปกรณ์ / รหัสเครื่องที่ตรวจ (เลือกจากทะเบียนอุปกรณ์ไอที)
            </label>
            <select
              disabled={readOnly}
              value={selectDeviceValue}
              onChange={(e) => {
                if (readOnly) return;
                const val = e.target.value;
                if (val === '__CUSTOM__') {
                  setIsCustomDevice(true);
                  if (matchedAssetOption) updateField('deviceType', '');
                  return;
                }
                setIsCustomDevice(false);
                const chosen = assetOptions.find((a) => formatAssetOptionValue(a) === val);
                onChange({
                  ...data,
                  deviceType: val,
                  pcAssetNo: chosen ? chosen.assetCode : val,
                });
              }}
              className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs bg-white disabled:bg-slate-50"
            >
              <option value="">
                {assetOptions.length > 0
                  ? '-- เลือกอุปกรณ์จากทะเบียนอุปกรณ์ไอที --'
                  : '-- ยังไม่มีรายการในทะเบียนอุปกรณ์ (เลือกกรอกเองด้านล่าง) --'}
              </option>
              {assetOptions.map((a) => {
                const optVal = formatAssetOptionValue(a);
                const subParts = [a.deviceType, a.department, a.holderName].filter(Boolean).join(' • ');
                return (
                  <option key={a.id || a.assetCode} value={optVal}>
                    {optVal}{subParts ? ` — ${subParts}` : ''}
                  </option>
                );
              })}
              <option value="__CUSTOM__">อื่น ๆ (พิมพ์ระบุรหัสเครื่องเอง)</option>
            </select>
            {(isCustomDevice || (!matchedAssetOption && Boolean(data.deviceType))) && (
              <input
                type="text"
                placeholder="เช่น PC-PUR-01 (HP ProDesk 400)"
                disabled={readOnly}
                value={data.deviceType}
                onChange={(e) => updateField('deviceType', e.target.value)}
                className="mt-1.5 w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs font-mono disabled:bg-slate-50"
              />
            )}
          </div>

          <div>
            <label className="block text-slate-600 font-medium mb-1">วันที่ตรวจสอบ</label>
            <input
              type="date"
              disabled={readOnly}
              value={data.checkDate}
              onChange={(e) => updateField('checkDate', e.target.value)}
              className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs disabled:bg-slate-50"
            />
          </div>
        </div>
      </div>

      {/* Step 2: รายการตรวจสอบ (10 รายการ Checklist Table - สำหรับเจ้าหน้าที่ IT) */}
      <div className={`mb-5 print:mb-3 ${currentStep === 2 ? 'block' : 'hidden print:block'}`}>
        <div className="bg-slate-100 px-3 py-1.5 rounded font-bold text-slate-800 text-xs sm:text-sm mb-3 flex flex-wrap items-center justify-between gap-2 border-l-4 border-teal-600 print:bg-slate-200">
          <span>รายการตรวจเช็คและบำรุงรักษา (สำหรับเจ้าหน้าที่ฝ่าย IT)</span>
          <div className="flex items-center gap-2 no-print print:hidden">
            {isItStaff && !readOnly ? (
              <button
                type="button"
                onClick={markAllChecklistNormal}
                className="inline-flex items-center gap-1 text-[11px] font-bold bg-emerald-600 hover:bg-emerald-700 text-white px-2.5 py-1 rounded transition-colors cursor-pointer"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                <span>ติ๊กปกติทั้งหมด</span>
              </button>
            ) : (
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-800 bg-amber-100 border border-amber-200 px-2 py-0.5 rounded">
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>เฉพาะเจ้าหน้าที่ฝ่าย IT เป็นผู้ตรวจเช็คและบันทึกผล</span>
              </span>
            )}
          </div>
        </div>

        <div className="mb-5">
          <div className="overflow-x-auto">
          <table className="w-full border-collapse border border-slate-300 text-xs text-left print-table">
            <thead>
              <tr className="bg-slate-100 text-slate-800 print:bg-slate-200">
                <th className="border border-slate-300 p-2 text-center w-8">#</th>
                <th className="border border-slate-300 p-2 min-w-[200px]">รายการตรวจสอบ (Checklist Items)</th>
                <th className="border border-slate-300 p-2 text-center w-36">ผลการตรวจ</th>
                <th className="border border-slate-300 p-2 min-w-[220px]">รายละเอียดที่พบ / บันทึกผล (IT)</th>
              </tr>
            </thead>
            <tbody>
              {data.checklist.map((item, idx) => {
                const canEditCheck = isItStaff && !readOnly;
                const isNorm = item.isNormal !== false;
                return (
                  <tr key={item.id || idx} className="hover:bg-slate-50">
                    <td className="border border-slate-300 p-1.5 text-center font-bold text-slate-600">
                      {idx + 1}
                    </td>
                    <td className="border border-slate-300 p-1.5">
                      <p className="font-bold text-slate-800">{item.title}</p>
                      <p className="text-[11px] text-slate-500 leading-tight mt-0.5">{item.desc}</p>
                    </td>
                    <td className="border border-slate-300 p-1.5 text-center">
                      {canEditCheck ? (
                        <div className="inline-flex rounded-md border border-slate-200 overflow-hidden no-print print:hidden">
                          <button
                            type="button"
                            onClick={() => updateChecklistItem(idx, 'isNormal', true)}
                            className={`px-2 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
                              isNorm
                                ? 'bg-emerald-600 text-white'
                                : 'bg-white text-slate-500 hover:bg-slate-100'
                            }`}
                          >
                            ปกติ
                          </button>
                          <button
                            type="button"
                            onClick={() => updateChecklistItem(idx, 'isNormal', false)}
                            className={`px-2 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
                              !isNorm
                                ? 'bg-rose-600 text-white'
                                : 'bg-white text-slate-500 hover:bg-slate-100'
                            }`}
                          >
                            ผิดปกติ
                          </button>
                        </div>
                      ) : null}
                      <span
                        className={`${canEditCheck ? 'hidden print:inline ' : ''}font-semibold ${
                          isNorm ? 'text-emerald-700' : 'text-rose-700'
                        }`}
                      >
                        {isNorm ? 'ปกติ' : 'ผิดปกติ'}
                      </span>
                    </td>
                    <td className="border border-slate-300 p-1.5 text-slate-700">
                      {canEditCheck ? (
                        <>
                          <textarea
                            rows={2}
                            value={item.detail || ''}
                            onChange={(e) => updateChecklistItem(idx, 'detail', e.target.value)}
                            placeholder="บันทึกรายละเอียดที่ตรวจพบ..."
                            className="no-print print:hidden w-full border border-slate-300 rounded px-2 py-1 text-xs bg-white focus:ring-1 focus:ring-teal-500"
                          />
                          <span className="hidden print:inline">{item.detail || '-'}</span>
                        </>
                      ) : (
                        <span>{item.detail || '-'}</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>

      {/* Step 3: สรุปผล & ลงนามรับรอง */}
      <div className={`mb-5 print:mb-3 ${currentStep === 3 ? 'block' : 'hidden print:block'}`}>
        <div className="bg-slate-100 px-3 py-1.5 rounded font-bold text-slate-800 text-xs sm:text-sm mb-3 flex items-center justify-between border-l-4 border-teal-600 print:bg-slate-200">
          <span>ส่วนสรุปผลการประเมิน & ลงนามรับรอง</span>
          <span className="text-xs font-normal text-slate-500 print:text-black">
            (ผลการตรวจเช็คตามมาตรฐาน ITGC)
          </span>
        </div>

        {/* Section 3: สรุปผลการประเมินโดยรวม */}
        <div className="mb-5 p-3.5 bg-slate-50 rounded border border-slate-200 text-xs print:bg-white print:border-slate-800">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-2">
            <span className="font-bold text-slate-800">ผลการประเมินโดยรวม:</span>
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  name="overallResult"
                  value="NORMAL"
                  disabled={readOnly || !isItStaff}
                  checked={data.overallResult === 'NORMAL'}
                  onChange={() => updateField('overallResult', 'NORMAL')}
                  className="text-emerald-600"
                />
                <span className="font-bold text-emerald-700">☐ ผ่านเกณฑ์มาตรฐาน (ปกติ สมบูรณ์)</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  name="overallResult"
                  value="ABNORMAL"
                  disabled={readOnly || !isItStaff}
                  checked={data.overallResult === 'ABNORMAL'}
                  onChange={() => updateField('overallResult', 'ABNORMAL')}
                  className="text-rose-600"
                />
                <span className="font-bold text-rose-700">☐ ไม่ผ่านเกณฑ์ / ต้องดำเนินการแก้ไขปรับปรุง</span>
              </label>
            </div>
          </div>

          <div>
            <label className="block text-slate-600 font-medium mb-1">
              ข้อเสนอแนะเพิ่มเติม / แผนการแก้ไข:
            </label>
            <input
              type="text"
              placeholder="ระบุข้อเสนอแนะของเจ้าหน้าที่ไอที..."
              disabled={readOnly || !isItStaff}
              value={data.notes}
              onChange={(e) => updateField('notes', e.target.value)}
              className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs disabled:bg-slate-100"
            />
          </div>
        </div>

        {/* Section 4: Signatures (เจ้าหน้าที่ผู้ตรวจสอบ, ผู้รับการตรวจสอบ) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <SignatureBox
            title="เจ้าหน้าที่ผู้ตรวจสอบ (ฝ่าย IT)"
            {...inspectorSig}
            {...getHandSignatureProps(formData, onChange, readOnly, 'itStaffSignatureImage')}
          />
          <SignatureBox
            title="ผู้รับการตรวจสอบ (พนักงานผู้ใช้งานเครื่อง)"
            {...inspectedSig}
            {...getHandSignatureProps(formData, onChange, readOnly, 'requesterSignatureImage')}
          />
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
