import React, { useState } from 'react';
import { FORM_CATALOG, DEPARTMENTS, HOSPITAL_INFO, formatFormCode } from '../data/masterData';
import StatusBadge from '../components/common/StatusBadge';
import BrandMark from '../components/common/BrandMark';
import { useLanguage } from '../i18n/LanguageContext';
import {
  Search,
  Filter,
  Printer,
  ExternalLink,
  ShieldCheck,
  CheckCircle2,
  FileText,
  CheckCircle,
  Clock,
  RefreshCw,
  Download,
  Calendar,
} from 'lucide-react';

export default function AuditTrackerPage({ requests = [], onViewRequest }) {
  const { t, isEn } = useLanguage();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedForm, setSelectedForm] = useState('ALL');
  const [selectedStatus, setSelectedStatus] = useState('ALL');
  const [selectedDept, setSelectedDept] = useState('ALL');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const filtered = requests.filter((r) => {
    const matchSearch =
      r.id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.requesterName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.department?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchForm = selectedForm === 'ALL' || r.formCode === selectedForm;
    const matchStatus = selectedStatus === 'ALL' || r.status === selectedStatus;
    const matchDept = selectedDept === 'ALL' || r.department === selectedDept;

    const reqDate = r.createdAt ? r.createdAt.split('T')[0] : '';
    const matchStartDate = !startDate || (reqDate && reqDate >= startDate);
    const matchEndDate = !endDate || (reqDate && reqDate <= endDate);

    return matchSearch && matchForm && matchStatus && matchDept && matchStartDate && matchEndDate;
  });

  const totalCount = filtered.length;
  const completedCount = filtered.filter((r) => r.status === 'COMPLETED').length;
  const inProgressCount = filtered.filter((r) => r.status === 'IN_PROGRESS').length;
  const pendingCount = filtered.filter(
    (r) => r.status === 'PENDING_HEAD' || r.status === 'PENDING_IT' || r.status === 'DRAFT'
  ).length;

  const currentDateStr = new Date().toLocaleDateString('th-TH', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const handleExportCsv = () => {
    if (filtered.length === 0) {
      alert('ไม่พบข้อมูลสำหรับส่งออกรายงาน');
      return;
    }

    const headers = [
      'ลำดับ',
      'รหัสคำขอ',
      'รหัสฟอร์ม',
      'หัวข้อคำขอ / รายละเอียด',
      'แผนก',
      'ผู้ยื่นคำขอ',
      'วันที่ยื่นคำขอ',
      'สถานะ',
      'ผู้อนุมัติล่าสุด',
      'วันที่อนุมัติล่าสุด',
    ];

    const rows = filtered.map((req, idx) => {
      const approvals = req.formData?.approvals || {};
      const approverName =
        approvals.headApproverName ||
        approvals.itApproverName ||
        req.approverName ||
        '-';
      const approvedAt =
        approvals.headApprovedAt ||
        approvals.itApprovedAt ||
        req.approvedAt ||
        '-';

      return [
        idx + 1,
        `"${(req.id || '').replace(/"/g, '""')}"`,
        `"${(req.formCode || '').replace(/"/g, '""')}"`,
        `"${(req.title || '').replace(/"/g, '""')}"`,
        `"${(req.department || '').replace(/"/g, '""')}"`,
        `"${(req.requesterName || '').replace(/"/g, '""')}"`,
        `"${(req.createdAt ? req.createdAt.split('T')[0] : '').replace(/"/g, '""')}"`,
        `"${(req.status || '').replace(/"/g, '""')}"`,
        `"${(approverName).replace(/"/g, '""')}"`,
        `"${(approvedAt).replace(/"/g, '""')}"`,
      ].join(',');
    });

    // UTF-8 BOM (\uFEFF) to guarantee correct Thai character rendering in Microsoft Excel on Windows
    const csvContent = '\uFEFF' + [headers.join(','), ...rows].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const dateStamp = new Date().toISOString().split('T')[0];
    link.setAttribute('href', url);
    link.setAttribute('download', `IMH_ITGC_Audit_Report_${dateStamp}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4 a4-print-container audit-landscape">
      {/* Dynamic CSS to force A4 Landscape print orientation specifically for Audit Tracker Report */}
      <style>{`
        @media print {
          @page {
            size: A4 landscape !important;
            margin: 8mm 10mm 8mm 10mm !important;
          }
        }
      `}</style>

      {/* 1. Official Hospital Print Header (Visible in Print Only) */}
      <div className="hidden print:block border-b-2 border-slate-800 pb-2 mb-2">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <BrandMark variant="print" />
            <div>
              <h1 className="text-sm font-bold text-slate-900 leading-tight">
                {HOSPITAL_INFO.departmentIt}
              </h1>
              <p className="text-[10px] text-slate-600 font-medium">
                {HOSPITAL_INFO.organization ? `${HOSPITAL_INFO.organization} | ` : ''}ระบบแบบฟอร์มอิเล็กทรอนิกส์ด้านไอที (IT E-Service Portal)
              </p>
              <p className="text-[9px] text-slate-500">
                มาตรฐานการควบคุมทั่วไปด้านเทคโนโลยีสารสนเทศ ({HOSPITAL_INFO.standardCode}) ประจำปี {HOSPITAL_INFO.year}
              </p>
            </div>
          </div>

          <div className="text-right">
            <div className="inline-block border-2 border-slate-900 px-2 py-0.5 bg-slate-50 rounded text-center">
              <span className="block text-[8px] uppercase font-bold text-slate-500">รหัสเอกสาร Audit</span>
              <span className="text-xs font-black text-slate-900">ITGC-REP-01</span>
            </div>
            <p className="text-[9px] text-slate-500 mt-0.5 font-mono">
              วันที่พิมพ์: {currentDateStr}
            </p>
          </div>
        </div>

        <div className="text-center mt-2 pt-1 border-t border-slate-200">
          <h2 className="text-sm font-bold text-slate-900 tracking-wide">
            รายงานสรุปประวัติและการอนุมัติเอกสารส่งตรวจ ITGC (Audit Trail Summary Report)
          </h2>
          <p className="text-[9.5px] text-slate-500">
            เอกสารหลักฐานประกอบการตรวจประเมินระบบควบคุมทั่วไปด้านเทคโนโลยีสารสนเทศ ประจำปี 2569
          </p>
        </div>
      </div>

      {/* 2. Interactive Screen Header (Hidden in Print) */}
      <div className="no-print bg-white rounded-xl border border-slate-200 shadow-xs p-4 sm:p-5">
        <div className="no-print flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              {t('auditTracker.title')}
            </h1>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 sm:py-2 rounded-xl text-xs font-bold bg-emerald-700 text-white hover:bg-emerald-800 shadow-xs transition-colors shrink-0 flex-1 sm:flex-none cursor-pointer"
              title={isEn ? 'Export report as CSV (UTF-8 BOM)' : 'ส่งออกรายงานเป็นไฟล์ CSV รองรับภาษาไทยบน Microsoft Excel (UTF-8 BOM)'}
            >
              <Download className="w-4 h-4" />
              <span>{t('routineLogs.exportCsv')}</span>
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 sm:py-2 rounded-xl text-xs font-bold bg-slate-800 text-white hover:bg-slate-900 shadow-xs transition-colors shrink-0 flex-1 sm:flex-none cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>{t('auditTracker.printReport')}</span>
            </button>
          </div>
        </div>

        {/* 3. Executive KPI Summary Cards (Hidden in Print per User Request) */}
        <div className="no-print grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-center">
            <span className="text-[10px] text-slate-500 font-medium block">{isEn ? 'Total Documents' : 'เอกสารในรายงานทั้งหมด'}</span>
            <span className="text-lg font-bold text-slate-800">{totalCount}</span>
            <span className="text-[10px] text-slate-400 block">{isEn ? 'items' : 'ฉบับ'}</span>
          </div>
          <div className="bg-emerald-50/60 border border-emerald-200 rounded-lg p-2.5 text-center">
            <span className="text-[10px] text-emerald-800 font-medium block">{isEn ? 'Completed (Approved)' : 'อนุมัติเสร็จสมบูรณ์ (Approved)'}</span>
            <span className="text-lg font-bold text-emerald-800">{completedCount}</span>
            <span className="text-[10px] text-emerald-600 block">{isEn ? 'Audit Ready' : 'พร้อมส่งมอบ Audit'}</span>
          </div>
          <div className="bg-indigo-50/60 border border-indigo-200 rounded-lg p-2.5 text-center">
            <span className="text-[10px] text-indigo-800 font-medium block">{t('dashboard.inProgress')}</span>
            <span className="text-lg font-bold text-indigo-800">{inProgressCount}</span>
            <span className="text-[10px] text-indigo-600 block">{isEn ? 'Active' : 'ระหว่างการปฏิบัติงาน'}</span>
          </div>
          <div className="bg-amber-50/60 border border-amber-200 rounded-lg p-2.5 text-center">
            <span className="text-[10px] text-amber-800 font-medium block">{t('dashboard.pendingApproval')}</span>
            <span className="text-lg font-bold text-amber-800">{pendingCount}</span>
            <span className="text-[10px] text-amber-600 block">{isEn ? 'Pending Head / IT' : 'รอหัวหน้า / IT'}</span>
          </div>
        </div>
      </div>

      {/* 4. Filter Bar (Hidden in Print) */}
      <div className="no-print bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
          <Filter className="w-4 h-4 text-emerald-600" />
          <span>{isEn ? 'Audit Search Filters' : 'ตัวกรองการสืบค้นเอกสาร (Audit Search Filters)'}</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs">
          {/* Keyword Search */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-2.5 top-2" />
            <input
              type="text"
              placeholder="ค้นหารหัสคำขอ / ชื่อผู้ยื่น..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-8 pr-2.5 py-1.5 border border-slate-300 rounded-lg text-xs"
            />
          </div>

          {/* Form Code */}
          <div>
            <select
              value={selectedForm}
              onChange={(e) => setSelectedForm(e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs"
            >
              <option value="ALL">ทุกแบบฟอร์ม (001 - 008)</option>
              {FORM_CATALOG.map((f) => (
                <option key={f.code} value={f.code}>
                  {f.code}: {f.title.slice(0, 30)}...
                </option>
              ))}
            </select>
          </div>

          {/* Status */}
          <div>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs"
            >
              <option value="ALL">ทุกสถานะ (All Status)</option>
              <option value="COMPLETED">เสร็จสมบูรณ์ (Completed & Audit Ready)</option>
              <option value="IN_PROGRESS">กำลังดำเนินการ (In Progress)</option>
              <option value="PENDING_HEAD">รอหัวหน้าแผนกอนุมัติ</option>
              <option value="PENDING_IT">รอฝ่าย IT ดำเนินการ</option>
              <option value="REJECTED">ไม่อนุมัติ (Rejected)</option>
            </select>
          </div>

          {/* Department */}
          <div>
            <select
              value={selectedDept}
              onChange={(e) => setSelectedDept(e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs"
            >
              <option value="ALL">ทุกแผนกในโรงพยาบาล</option>
              {DEPARTMENTS.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Date Range Filter */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 border-t border-slate-100 text-xs">
          <div className="flex items-center gap-2">
            <span className="text-slate-500 whitespace-nowrap text-[11px] font-medium flex items-center gap-1 shrink-0">
              <Calendar className="w-3.5 h-3.5 text-emerald-600" />
              <span>จากวันที่:</span>
            </span>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs text-slate-700 bg-white"
            />
          </div>

          <div className="flex items-center gap-2">
            <span className="text-slate-500 whitespace-nowrap text-[11px] font-medium flex items-center gap-1 shrink-0">
              <Calendar className="w-3.5 h-3.5 text-emerald-600" />
              <span>ถึงวันที่:</span>
            </span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs text-slate-700 bg-white"
            />
          </div>
        </div>

        {/* Clear filter */}
        {(searchTerm || selectedForm !== 'ALL' || selectedStatus !== 'ALL' || selectedDept !== 'ALL' || startDate || endDate) && (
          <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
            <span className="text-slate-500">
              พบข้อมูลที่ตรงกับเงื่อนไข: <strong className="text-slate-900">{filtered.length}</strong> รายการ
            </span>
            <button
              onClick={() => {
                setSearchTerm('');
                setSelectedForm('ALL');
                setSelectedStatus('ALL');
                setSelectedDept('ALL');
                setStartDate('');
                setEndDate('');
              }}
              className="text-emerald-700 hover:underline font-semibold cursor-pointer"
            >
              ล้างตัวกรองทั้งหมด
            </button>
          </div>
        )}
      </div>

      {/* 5. Main Audit Table & Mobile Card View */}
      <div className="bg-white rounded-xl border border-slate-200 print:border-none print:shadow-none shadow-xs overflow-hidden print:overflow-visible">
        {/* Mobile Card List (no-print md:hidden) */}
        <div className="md:hidden no-print divide-y divide-slate-100">
          {filtered.length === 0 ? (
            <div className="p-8 text-center text-slate-400 text-xs">
              ไม่พบรายการเอกสารที่ตรงกับเงื่อนไขการค้นหา
            </div>
          ) : (
            filtered.map((req) => (
              <div key={req.id} className="p-4 space-y-2.5 hover:bg-slate-50/70 transition-colors">
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-mono font-bold text-slate-900 text-xs">{req.id}</span>
                      <span className="font-mono text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                        {formatFormCode(req.formCode)}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {req.createdAt ? req.createdAt.split('T')[0] : '-'}
                    </div>
                  </div>
                  <StatusBadge status={req.status} />
                </div>

                <div>
                  <p className="text-xs font-semibold text-slate-800 line-clamp-2">{req.title}</p>
                  <div className="mt-1 flex items-center justify-between text-[11px] text-slate-500">
                    <span>ผู้ยื่น: <strong className="text-slate-700">{req.requesterName}</strong></span>
                    <span className="truncate max-w-[140px] text-right">{req.department}</span>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-end gap-2">
                  <button
                    onClick={() => onViewRequest(req.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 font-semibold text-xs transition-colors"
                  >
                    <span>เปิดดูเอกสาร</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => onViewRequest(req.id)}
                    className="p-1.5 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors"
                    title="พิมพ์เอกสาร A4 / PDF"
                  >
                    <Printer className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Desktop & Print Table View */}
        <div className="hidden md:block print:block overflow-x-auto no-scrollbar print:overflow-visible">
          <table className="w-full text-left text-xs print:text-[8pt] print:table-fixed">
            <thead className="bg-slate-100 print:bg-slate-200 text-slate-800 font-bold border-b border-slate-200 print:border-slate-700">
              <tr>
                <th className="hidden print:table-cell py-2 px-2 text-center print:w-[35px] print:px-1">ลำดับ</th>
                <th className="py-2 px-3 whitespace-nowrap print:w-[95px] print:px-1.5">รหัสคำขอ</th>
                <th className="py-2 px-3 whitespace-nowrap print:w-[85px] print:px-1.5">รหัสฟอร์ม</th>
                <th className="py-2 px-3 min-w-[160px] print:min-w-0 print:px-1.5">หัวข้อคำขอ / รายละเอียด</th>
                <th className="py-2 px-3 min-w-[110px] print:min-w-0 print:w-[110px] print:px-1.5">แผนก</th>
                <th className="py-2 px-3 min-w-[95px] whitespace-nowrap print:w-[95px] print:px-1.5">ผู้ยื่นคำขอ</th>
                <th className="py-2 px-3 whitespace-nowrap print:w-[75px] print:px-1.5">วันที่</th>
                <th className="py-2 px-3 whitespace-nowrap print:w-[85px] print:px-1.5 text-center">สถานะ</th>
                <th className="py-2 px-3 text-right whitespace-nowrap no-print">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 print:divide-slate-300">
              {filtered.map((req, idx) => (
                <tr key={req.id} className="hover:bg-slate-50 transition-colors">
                  <td className="hidden print:table-cell py-1.5 px-2 text-center font-mono text-slate-600 print:px-1">
                    {idx + 1}
                  </td>
                  <td className="py-2 px-3 font-mono font-bold text-slate-800 whitespace-nowrap print:px-1.5 print:text-[8pt]">
                    {req.id}
                  </td>
                  <td className="py-2 px-3 font-mono text-emerald-700 print:text-black font-semibold whitespace-nowrap print:px-1.5 print:text-[8pt]">
                    {formatFormCode(req.formCode)}
                  </td>
                  <td className="py-2 px-3 font-medium text-slate-900 max-w-[200px] print:max-w-none print:px-1.5 truncate print:text-[8pt]" title={req.title}>
                    {req.title}
                  </td>
                  <td className="py-2 px-3 text-slate-600 truncate max-w-[120px] print:max-w-none print:px-1.5 print:text-[8pt]" title={req.department}>
                    {req.department}
                  </td>
                  <td className="py-2 px-3 text-slate-700 whitespace-nowrap print:px-1.5 print:text-[8pt]">
                    {req.requesterName}
                  </td>
                  <td className="py-2 px-3 text-slate-500 whitespace-nowrap print:px-1.5 print:text-[8pt]">
                    {req.createdAt ? req.createdAt.split('T')[0] : '-'}
                  </td>
                  <td className="py-2 px-3 whitespace-nowrap print:px-1.5 text-center">
                    <StatusBadge status={req.status} />
                  </td>
                  <td className="py-2 px-3 text-right no-print whitespace-nowrap">
                    <div className="inline-flex items-center gap-1 justify-end">
                      <button
                        onClick={() => onViewRequest(req.id)}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 hover:bg-emerald-100 font-semibold text-[11px] transition-colors"
                        title="เปิดดูรายละเอียดคำขอ"
                      >
                        <span>เปิดดู</span>
                        <ExternalLink className="w-3 h-3" />
                      </button>
                      <button
                        onClick={() => onViewRequest(req.id)}
                        className="p-1 rounded-md bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors"
                        title="พิมพ์เอกสาร A4 / PDF"
                      >
                        <Printer className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={9} className="p-8 text-center text-slate-400">
                    ไม่พบรายการเอกสารที่ตรงกับเงื่อนไขการค้นหา
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
