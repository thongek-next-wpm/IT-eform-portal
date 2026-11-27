import React, { useState, useEffect, useMemo, useRef } from 'react';
import BrandMark from '../components/common/BrandMark';
import { useLanguage } from '../i18n/LanguageContext';
import {
  ClipboardList,
  Plus,
  Printer,
  Search,
  Filter,
  Calendar,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Server,
  Thermometer,
  HardDrive,
  Wrench,
  Shield,
  Activity,
  Archive,
  Headphones,
  ArrowLeft,
  Edit2,
  Trash2,
  RefreshCw,
  X,
  FileText,
  UserCheck,
} from 'lucide-react';
import { F_COM_CATALOG, HOSPITAL_INFO } from '../data/masterData';
import ConfirmDialog from '../components/common/ConfirmDialog';
import {
  fetchRoutineLogsApi,
  fetchRoutineSummaryApi,
  createRoutineLogApi,
  updateRoutineLogApi,
  deleteRoutineLogApi,
} from '../utils/api';

const ICON_MAP = {
  Server,
  Thermometer,
  HardDrive,
  Wrench,
  Shield,
  Activity,
  Archive,
  Headphones,
};

function SignaturePad({ value, onChange, label, required }) {
  const canvasRef = useRef(null);
  const isDrawing = useRef(false);
  const [hasDrawn, setHasDrawn] = useState(Boolean(value));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 2;
    canvas.width = Math.max(rect.width * dpr, 260);
    canvas.height = Math.max(rect.height * dpr, 110);
    ctx.scale(dpr, dpr);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.2;

    if (value && String(value).startsWith('data:image')) {
      const img = new Image();
      img.onload = () => {
        ctx.clearRect(0, 0, rect.width, rect.height);
        ctx.drawImage(img, 0, 0, rect.width, rect.height);
        setHasDrawn(true);
      };
      img.src = value;
    } else {
      ctx.clearRect(0, 0, rect.width, rect.height);
      setHasDrawn(false);
    }
  }, [value]);

  const getCoordinates = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    if (e.touches && e.touches[0]) {
      return {
        x: e.touches[0].clientX - rect.left,
        y: e.touches[0].clientY - rect.top,
      };
    }
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const startDrawing = (e) => {
    e.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const { x, y } = getCoordinates(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    isDrawing.current = true;
  };

  const draw = (e) => {
    if (!isDrawing.current) return;
    e.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const { x, y } = getCoordinates(e);
    ctx.lineTo(x, y);
    ctx.stroke();
    setHasDrawn(true);
  };

  const stopDrawing = (e) => {
    if (!isDrawing.current) return;
    isDrawing.current = false;
    const canvas = canvasRef.current;
    if (canvas) {
      const dataUrl = canvas.toDataURL('image/png');
      onChange(dataUrl);
    }
  };

  const handleClear = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const rect = canvas.getBoundingClientRect();
    ctx.clearRect(0, 0, rect.width, rect.height);
    setHasDrawn(false);
    onChange('');
  };

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-1">
        <label className="block font-bold text-slate-700">
          {label} {required && <span className="text-rose-500">*</span>}
        </label>
        {hasDrawn && (
          <button
            type="button"
            onClick={handleClear}
            className="text-[10.5px] text-slate-400 hover:text-rose-600 hover:underline transition-colors cursor-pointer"
          >
            ล้างลายเซ็น
          </button>
        )}
      </div>

      <div className="relative h-28 sm:h-32 w-full rounded-2xl border border-slate-300 bg-white overflow-hidden shadow-2xs hover:border-slate-400 transition-colors">
        <canvas
          ref={canvasRef}
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          onTouchStart={startDrawing}
          onTouchMove={draw}
          onTouchEnd={stopDrawing}
          style={{ touchAction: 'none' }}
          className="w-full h-full cursor-crosshair touch-none"
        />
        {!hasDrawn && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none text-slate-300 text-xs">
            <span>ลงลายมือชื่อที่นี่</span>
          </div>
        )}
      </div>
    </div>
  );
}

export default function RoutineLogsPage({
  currentUser,
  onShowToast,
  selectedRoutineCode = null,
  onSelectRoutineCode,
}) {
  const { t, isEn } = useLanguage();
  // Navigation: null = Master Checklist, or formCode string ('F-COM-001', etc.)
  const [activeFormCode, setActiveFormCode] = useState(selectedRoutineCode);
  const [summary, setSummary] = useState([]);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [summaryLoading, setSummaryLoading] = useState(true);

  // Sync with prop when selected from sidebar dropdown
  useEffect(() => {
    setActiveFormCode(selectedRoutineCode || null);
  }, [selectedRoutineCode]);

  const handleSelectFormCode = (code) => {
    setActiveFormCode(code);
    onSelectRoutineCode?.(code);
  };

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [deleteTargetItem, setDeleteTargetItem] = useState(null);

  // Print Mode State
  const [isPrinting, setIsPrinting] = useState(false);
  const printSheetRef = useRef(null);

  // Load summary for Master Checklist
  const loadSummary = async () => {
    setSummaryLoading(true);
    try {
      const data = await fetchRoutineSummaryApi();
      setSummary(data || []);
    } catch (err) {
      console.error('Failed to load summary:', err);
    } finally {
      setSummaryLoading(false);
    }
  };

  // Load logs for active form
  const loadLogs = async (formCode) => {
    if (!formCode) return;
    setLoading(true);
    try {
      const res = await fetchRoutineLogsApi({
        formCode,
        startDate,
        endDate,
        search: searchTerm,
      });
      setLogs(res.items || []);
    } catch (err) {
      console.error('Failed to load logs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSummary();
  }, []);

  useEffect(() => {
    if (activeFormCode) {
      loadLogs(activeFormCode);
    }
  }, [activeFormCode, startDate, endDate, searchTerm]);

  // Current active form meta
  const currentFormMeta = useMemo(() => {
    if (!activeFormCode) return null;
    return F_COM_CATALOG.find((f) => f.code === activeFormCode);
  }, [activeFormCode]);

  // Handle open add modal
  const handleOpenAdd = () => {
    if (!currentFormMeta) return;
    const initial = {
      logDate: new Date().toISOString().split('T')[0],
      logTime: new Date().toTimeString().substring(0, 5),
      operatorName: currentUser
        ? `${currentUser.title || ''}${currentUser.firstNameTh} ${currentUser.lastNameTh}`.trim()
        : 'เจ้าหน้าที่ฝ่ายไอที',
      remark: '',
    };

    // Set defaults from fields definition
    currentFormMeta.fields.forEach((f) => {
      if (f.type === 'signature') {
        initial[f.key] = '';
      } else if (f.default !== undefined) {
        initial[f.key] = f.default;
      } else if (!initial[f.key]) {
        initial[f.key] = '';
      }
    });

    setEditingItem(null);
    setFormData(initial);
    setIsModalOpen(true);
  };

  // Handle open edit modal
  const handleOpenEdit = (item) => {
    if (!currentFormMeta) return;
    const data = {
      id: item.id,
      logDate: item.logDate,
      logTime: item.logTime,
      operatorName: item.operatorName,
      remark: item.remark,
      ...item.details,
    };
    if (item.itemName) data.itemName = item.itemName;
    if (item.department) data.department = item.department;
    if (item.status) data.status = item.status;
    if (item.details?.operatorName) data.operatorName = item.details.operatorName;

    setEditingItem(item);
    setFormData(data);
    setIsModalOpen(true);
  };

  // Handle Save (Create or Update)
  const handleSave = async (e) => {
    e.preventDefault();
    if (!activeFormCode || !currentFormMeta) return;

    setSubmitting(true);
    try {
      // Separate top-level fields from details
      const operatorNameVal = formData.operatorName || '';
      const payload = {
        formCode: activeFormCode,
        logDate: formData.logDate,
        logTime: formData.logTime,
        operatorName: String(operatorNameVal).startsWith('data:image')
          ? (currentUser ? `${currentUser.title || ''}${currentUser.firstNameTh} ${currentUser.lastNameTh}`.trim() : 'เจ้าหน้าที่ไอที')
          : (operatorNameVal || 'เจ้าหน้าที่ไอที'),
        remark: formData.remark,
        itemName: formData.itemName || formData.job_name || formData.device_info || null,
        department: formData.department || null,
        status: formData.status || formData.service_status || formData.backup_status || formData.server_status || 'NORMAL',
        details: {},
      };

      currentFormMeta.fields.forEach((f) => {
        if (!['logDate', 'logTime', 'remark'].includes(f.key)) {
          payload.details[f.key] = formData[f.key] !== undefined ? formData[f.key] : '';
        }
      });

      let res;
      if (editingItem && editingItem.id) {
        res = await updateRoutineLogApi(editingItem.id, payload);
      } else {
        res = await createRoutineLogApi(payload);
      }

      if (res && res.success) {
        if (onShowToast) {
          onShowToast(editingItem ? 'อัปเดตบันทึกงานประจำสำเร็จ' : 'บันทึกงานประจำสำเร็จ');
        }
        setIsModalOpen(false);
        loadLogs(activeFormCode);
        loadSummary();
      } else {
        if (onShowToast) onShowToast(res?.error || 'เกิดข้อผิดพลาดในการบันทึก', 'error');
      }
    } catch (err) {
      if (onShowToast) onShowToast(`บันทึกไม่สำเร็จ: ${err.message}`, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  // Handle Delete
  const handleDelete = (item) => {
    setDeleteTargetItem(item);
  };

  const handleExecuteDelete = async () => {
    if (!deleteTargetItem) return;
    const item = deleteTargetItem;
    try {
      const res = await deleteRoutineLogApi(item.id);
      if (res && res.success) {
        if (onShowToast) onShowToast('ลบบันทึกเรียบร้อย');
        loadLogs(activeFormCode);
        loadSummary();
      } else {
        if (onShowToast) onShowToast(res?.error || 'ไม่สามารถลบได้', 'error');
      }
    } catch (err) {
      if (onShowToast) onShowToast(`เกิดข้อผิดพลาด: ${err.message}`, 'error');
    } finally {
      setDeleteTargetItem(null);
    }
  };

  // Handle Print Landscape
  const handlePrint = () => {
    setIsPrinting(true);
    document.body.classList.add('print-landscape');
    const styleTag = document.createElement('style');
    styleTag.id = 'dynamic-print-style';
    styleTag.innerHTML = `
      @page {
        size: A4 landscape !important;
        margin: 8mm 10mm 8mm 10mm !important;
      }
    `;
    document.head.appendChild(styleTag);

    setTimeout(() => {
      window.print();
      document.body.classList.remove('print-landscape');
      const existing = document.getElementById('dynamic-print-style');
      if (existing) existing.remove();
      setIsPrinting(false);
    }, 300);
  };

  // Helper to get summary item
  const getSummaryItem = (code) => {
    return summary.find((s) => s.formCode === code) || { count: 0, lastLogDate: null };
  };

  return (
    <div className="space-y-4">
      {/* =========================================================================
          VIEW 1: MASTER CHECKLIST (แบบฟอร์มบันทึกงานประจำในระบบ IT - หน้าแรกของ PDF)
          ========================================================================= */}
      {!activeFormCode && (
        <div className="space-y-4">
          {/* Header Card */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-4 sm:p-5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-xl bg-emerald-100 border border-emerald-200 text-emerald-700 flex items-center justify-center shrink-0">
                  <ClipboardList className="w-6 h-6" />
                </div>
                <div>
                  <h1 className="text-lg font-bold text-slate-900 mt-0.5">
                    {t('routineLogs.title')}
                  </h1>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {HOSPITAL_INFO.organization ? `${HOSPITAL_INFO.organization} — ` : ''}{t('common.itDept')}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Master Table of 8 Routine Forms (Strictly matches Page 1 checklist of PDF) */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-200 bg-slate-50/70 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-emerald-700" />
                <h2 className="font-bold text-slate-800 text-xs sm:text-sm">
                  {isEn ? 'All Routine Operations Forms (F-COM)' : 'รายการแบบฟอร์มบันทึกงานประจำทั้งหมด'}
                </h2>
              </div>

            </div>

            {/* Mobile Card View (< md) */}
            <div className="md:hidden divide-y divide-slate-100">
              {F_COM_CATALOG.map((fcom, idx) => {
                const sum = getSummaryItem(fcom.code);
                const IconComponent = ICON_MAP[fcom.icon] || FileText;

                return (
                  <div
                    key={fcom.code}
                    onClick={() => handleSelectFormCode(fcom.code)}
                    className="p-3.5 hover:bg-emerald-50/50 active:bg-emerald-100/50 transition-colors cursor-pointer space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-100 flex items-center justify-center shrink-0">
                          <IconComponent className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <span className="font-mono font-bold text-[11px] px-2 py-0.5 rounded bg-slate-100 text-slate-800 border border-slate-200">
                            {fcom.code}
                          </span>
                          <h3 className="font-bold text-slate-900 text-xs sm:text-sm mt-1 truncate">
                            {fcom.title}
                          </h3>
                        </div>
                      </div>
                      <span className="text-[10.5px] font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded border border-slate-200 shrink-0">
                        {fcom.frequency}
                      </span>
                    </div>

                    <p className="text-[11.5px] text-slate-500 line-clamp-2">
                      {fcom.description}
                    </p>

                    <div className="flex items-center justify-between pt-1">
                      <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-bold">
                        <span>{sum.count}</span>
                        <span className="text-[10px] text-emerald-600 font-normal">รายการบันทึก</span>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSelectFormCode(fcom.code);
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-xs transition-colors cursor-pointer"
                      >
                        <span>เปิดสมุดบันทึก</span>
                        <span>→</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop & Tablet Table View (>= md) */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200">
                  <tr>
                    <th className="py-2.5 px-3 text-center w-12 text-[11px] font-bold text-slate-600 whitespace-nowrap">
                      ลำดับ
                    </th>
                    <th className="py-2.5 px-3 w-28 text-[11px] font-bold text-slate-600 whitespace-nowrap">
                      รหัสแบบฟอร์ม
                    </th>
                    <th className="py-2.5 px-3 text-[11px] font-bold text-slate-600">
                      ชื่องานบันทึกประจำวัน / รายละเอียด
                    </th>
                    <th className="py-2.5 px-3 w-32 text-[11px] font-bold text-slate-600 whitespace-nowrap">
                      ความถี่ในการบันทึก
                    </th>
                    <th className="py-2.5 px-3 text-center w-20 text-[11px] font-bold text-slate-600 whitespace-nowrap">
                      ใช้งาน
                    </th>
                    <th className="py-2.5 px-3 text-center w-28 text-[11px] font-bold text-slate-600 whitespace-nowrap">
                      จำนวนบันทึก
                    </th>
                    <th className="py-2.5 px-3 text-right w-36 text-[11px] font-bold text-slate-600 whitespace-nowrap">
                      การดำเนินการ
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {F_COM_CATALOG.map((fcom, idx) => {
                    const sum = getSummaryItem(fcom.code);
                    const IconComponent = ICON_MAP[fcom.icon] || FileText;

                    return (
                      <tr
                        key={fcom.code}
                        onClick={() => handleSelectFormCode(fcom.code)}
                        className="hover:bg-emerald-50/40 transition-colors cursor-pointer group"
                      >
                        <td className="py-3 px-3 text-center font-bold text-slate-500 text-xs">
                          {idx + 1}
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap">
                          <span className="font-mono font-bold text-[11px] px-2 py-0.5 rounded bg-slate-100 text-slate-800 border border-slate-200 group-hover:bg-emerald-100 group-hover:text-emerald-800 group-hover:border-emerald-200 transition-colors">
                            {fcom.code}
                          </span>
                        </td>
                        <td className="py-3 px-3">
                          <div className="flex items-center gap-2.5">
                            <div className="w-7 h-7 rounded-lg bg-slate-100 text-slate-600 group-hover:bg-emerald-600 group-hover:text-white flex items-center justify-center transition-colors shrink-0">
                              <IconComponent className="w-3.5 h-3.5" />
                            </div>
                            <div>
                              <div className="font-bold text-slate-900 text-xs group-hover:text-emerald-700 transition-colors">
                                {fcom.title}
                              </div>
                              <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">
                                {fcom.description}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap">
                          <span className="text-[11px] font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                            {fcom.frequency}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-center whitespace-nowrap">
                          <span className="inline-flex items-center justify-center w-5 h-5 rounded bg-emerald-50 text-emerald-600 border border-emerald-200 font-bold text-xs">
                            ✓
                          </span>
                        </td>
                        <td className="py-3 px-3 text-center whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-bold">
                            <span>{sum.count}</span>
                            <span className="text-[10px] text-emerald-600 font-normal">รายการ</span>
                          </div>
                        </td>
                        <td className="py-3 px-3 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleSelectFormCode(fcom.code);
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-xs transition-colors"
                          >
                            <span>เปิดสมุดบันทึก</span>
                            <span>→</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          VIEW 2: INDIVIDUAL F-COM LOG SHEET (ตารางสมุดบันทึก และปุ่มพิมพ์รายงาน)
          ========================================================================= */}
      {activeFormCode && currentFormMeta && (
        <div className="space-y-4">
          {/* Subpage Header & Action Toolbar */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-4 sm:p-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="min-w-0 flex-1">
                <button
                  type="button"
                  onClick={() => handleSelectFormCode(null)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 hover:text-emerald-900 mb-1.5 transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>กลับหน้ารวมงานประจำ IT (Master Checklist)</span>
                </button>
                <div className="flex items-center gap-2.5 flex-wrap">
                  <span className="font-mono font-bold text-xs px-2.5 py-0.5 rounded bg-emerald-100 text-emerald-800 border border-emerald-200 shrink-0">
                    {currentFormMeta.code}
                  </span>
                  <h1 className="text-base sm:text-lg font-bold text-slate-900">
                    {currentFormMeta.title}
                  </h1>
                </div>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  ความถี่: <strong>{currentFormMeta.frequency}</strong> — {currentFormMeta.description}
                </p>
              </div>

              {/* Action Buttons - Always on a single row, no overflow */}
              <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0 self-start sm:self-center whitespace-nowrap">
                <button
                  onClick={handlePrint}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded-lg shadow-xs transition-colors cursor-pointer"
                  title="พิมพ์สมุดบันทึก A4 แนวนอน"
                >
                  <Printer className="w-3.5 h-3.5 text-slate-600" />
                  <span>พิมพ์รายงาน (A4)</span>
                </button>

                <button
                  onClick={handleOpenAdd}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-xs transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>เพิ่มบันทึกใหม่</span>
                </button>
              </div>
            </div>

            {/* Filter Bar */}
            <div className="mt-4 pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="ค้นหารายการ, ผู้ตรวจเช็ค, หมายเหตุ..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-8 pr-2.5 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-slate-50/50 focus:bg-white"
                />
              </div>

              <div>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full px-2.5 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-slate-50/50 focus:bg-white"
                  placeholder="ตั้งแต่วันที่"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full px-2.5 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-slate-50/50 focus:bg-white"
                  placeholder="ถึงวันที่"
                />
                {(searchTerm || startDate || endDate) && (
                  <button
                    onClick={() => {
                      setSearchTerm('');
                      setStartDate('');
                      setEndDate('');
                    }}
                    className="p-2 text-slate-400 hover:text-slate-600 rounded-lg border border-slate-200 cursor-pointer"
                    title="ล้างตัวกรอง"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Interactive Log Table */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200">
                  <tr>
                    <th className="py-2.5 px-3 text-center w-10 text-[11px] font-bold text-slate-600 whitespace-nowrap">
                      #
                    </th>
                    {currentFormMeta.fields.map((f) => (
                      <th
                        key={f.key}
                        className="py-2.5 px-3 text-[11px] font-bold text-slate-600 whitespace-nowrap"
                      >
                        {f.label}
                      </th>
                    ))}
                    <th className="py-2.5 px-3 text-right w-24 text-[11px] font-bold text-slate-600 whitespace-nowrap">
                      จัดการ
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {loading ? (
                    <tr>
                      <td
                        colSpan={currentFormMeta.fields.length + 2}
                        className="py-8 text-center text-slate-400"
                      >
                        <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-1.5 text-emerald-600" />
                        <span className="text-xs">กำลังโหลดบันทึกงานประจำ...</span>
                      </td>
                    </tr>
                  ) : logs.length === 0 ? (
                    <tr>
                      <td
                        colSpan={currentFormMeta.fields.length + 2}
                        className="py-8 text-center text-slate-400"
                      >
                        <FileText className="w-6 h-6 mx-auto mb-1.5 text-slate-300" />
                        <span className="text-xs">ยังไม่มีข้อมูลบันทึกในแบบฟอร์มนี้</span>
                      </td>
                    </tr>
                  ) : (
                    logs.map((item, idx) => (
                      <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-2.5 px-3 text-center font-bold text-slate-400 text-xs">
                          {idx + 1}
                        </td>
                        {currentFormMeta.fields.map((f) => {
                          const val =
                            item[f.key] !== undefined
                              ? item[f.key]
                              : item.details && item.details[f.key] !== undefined
                              ? item.details[f.key]
                              : '-';

                          // Status badges rendering
                          if (
                            f.key === 'server_status' ||
                            f.key === 'switch_status' ||
                            f.key === 'aircon_status' ||
                            f.key === 'link_status' ||
                            f.key === 'vpn_status'
                          ) {
                            const isNormal = val === 'ปกติ';
                            return (
                              <td key={f.key} className="py-2.5 px-3 whitespace-nowrap">
                                <span
                                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-bold border ${
                                    isNormal
                                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                      : 'bg-rose-50 text-rose-700 border-rose-200'
                                  }`}
                                >
                                  <span
                                    className={`w-1.5 h-1.5 rounded-full ${
                                      isNormal ? 'bg-emerald-600' : 'bg-rose-600'
                                    }`}
                                  ></span>
                                  <span>{val}</span>
                                </span>
                              </td>
                            );
                          }

                          if (f.key === 'backup_status' || f.key === 'service_status') {
                            const isSuccess = val === 'SUCCESS' || val === 'เรียบร้อย';
                            return (
                              <td key={f.key} className="py-2.5 px-3 whitespace-nowrap">
                                <span
                                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-bold border ${
                                    isSuccess
                                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                      : 'bg-amber-50 text-amber-700 border-amber-200'
                                  }`}
                                >
                                  <span>{val}</span>
                                </span>
                              </td>
                            );
                          }

                          if (String(val).startsWith('data:image')) {
                            return (
                              <td key={f.key} className="py-1 px-3 whitespace-nowrap">
                                <img
                                  src={val}
                                  alt={f.label}
                                  className="h-7 max-w-[90px] object-contain inline-block bg-white border border-slate-200 rounded p-0.5 shadow-2xs"
                                />
                              </td>
                            );
                          }

                          return (
                            <td key={f.key} className="py-2.5 px-3 text-slate-800 whitespace-nowrap">
                              {val || '-'}
                            </td>
                          );
                        })}

                        {/* Actions */}
                        <td className="py-2.5 px-3 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1">
                            <button
                              onClick={() => handleOpenEdit(item)}
                              className="p-1 text-slate-500 hover:text-emerald-700 hover:bg-emerald-50 rounded transition-colors"
                              title="แก้ไข"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDelete(item)}
                              className="p-1 text-slate-500 hover:text-rose-700 hover:bg-rose-50 rounded transition-colors"
                              title="ลบ"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* =======================================================================
              PRINTABLE CONTAINER (Visible during window.print())
              Strictly Formatted as Official A4 Landscape Hospital Sheet
              ======================================================================= */}
          <div className="print-only" ref={printSheetRef}>
            <div className="fcom-landscape-active p-4 bg-white text-black">
              {/* Hospital Header for Print */}
              <div className="flex items-center justify-between border-b-2 border-slate-900 pb-3 mb-3">
                <div className="flex items-center gap-3">
                  <BrandMark variant="print" />
                  <div>
                    <h2 className="text-sm font-bold uppercase tracking-wide">{HOSPITAL_INFO.organization || HOSPITAL_INFO.departmentIt}</h2>
                    <h1 className="text-base font-bold">{currentFormMeta.title}</h1>
                    <p className="text-[11px] text-slate-600">{HOSPITAL_INFO.departmentIt} — ความถี่: {currentFormMeta.frequency}</p>
                  </div>
                </div>
                <div className="text-right border border-slate-900 p-2 rounded">
                  <div className="text-[11px] font-bold">รหัสแบบฟอร์ม: {currentFormMeta.code}</div>
                  <div className="text-[10px]">มาตรฐาน: ITGC-01 ประจำปี {HOSPITAL_INFO.year}</div>
                  <div className="text-[10px]">พิมพ์เมื่อ: {new Date().toLocaleDateString('th-TH')}</div>
                </div>
              </div>

              {/* Landscape Print Table */}
              <table className="fcom-print-table">
                <thead>
                  <tr>
                    <th className="text-center w-8">#</th>
                    {currentFormMeta.fields.map((f) => (
                      <th key={f.key}>{f.label}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {logs.map((item, idx) => (
                    <tr key={item.id}>
                      <td className="text-center">{idx + 1}</td>
                      {currentFormMeta.fields.map((f) => {
                        const val =
                          item[f.key] !== undefined
                            ? item[f.key]
                            : item.details && item.details[f.key] !== undefined
                            ? item.details[f.key]
                            : '-';
                        if (String(val).startsWith('data:image')) {
                          return (
                            <td key={f.key} className="text-center py-1">
                              <img
                                src={val}
                                alt="signature"
                                className="h-5 max-w-[70px] object-contain inline-block"
                              />
                            </td>
                          );
                        }
                        return <td key={f.key}>{val || '-'}</td>;
                      })}
                    </tr>
                  ))}
                  {/* Fill empty dotted rows if less than 10 rows to mimic authentic hospital paper sheet */}
                  {Array.from({ length: Math.max(0, 10 - logs.length) }).map((_, i) => (
                    <tr key={`empty-${i}`} className="h-6">
                      <td className="text-center text-slate-300">{logs.length + i + 1}</td>
                      {currentFormMeta.fields.map((f) => (
                        <td key={f.key}>&nbsp;</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Sign-off Bottom Boxes for Print */}
              <div className="grid grid-cols-2 gap-8 mt-6 pt-4 border-t border-slate-300 text-xs">
                <div className="border border-slate-400 p-3 rounded text-center">
                  <p className="font-bold mb-8">ลงชื่อ .............................................................. ผู้ตรวจเช็ค / ผู้ดำเนินการ</p>
                  <p>( {currentUser?.title || ''}{currentUser?.firstNameTh || '................................'} {currentUser?.lastNameTh || '................................'} )</p>
                  <p className="text-[10.5px] text-slate-500 mt-1">ตำแหน่ง: เจ้าหน้าที่ระบบเครือข่ายและสารสนเทศ (IT Staff)</p>
                  <p className="text-[10.5px] text-slate-500">วันที่ .......... / .......... / .............</p>
                </div>

                <div className="border border-slate-400 p-3 rounded text-center">
                  <p className="font-bold mb-8">ลงชื่อ .............................................................. ผู้รับรอง / ผู้จัดการฝ่ายไอที</p>
                  <p>( นายกฤษณะ ยุทธการ )</p>
                  <p className="text-[10.5px] text-slate-500 mt-1">ตำแหน่ง: ผู้จัดการฝ่ายสารสนเทศ (IT Manager)</p>
                  <p className="text-[10.5px] text-slate-500">วันที่ .......... / .......... / .............</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL: ADD / EDIT ROUTINE LOG ENTRY
          ========================================================================= */}
      {isModalOpen && currentFormMeta && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-3 sm:p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-xl max-h-[92dvh] flex flex-col overflow-hidden my-auto animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="px-5 sm:px-6 py-3.5 sm:py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5">
                <ClipboardList className="w-5 h-5 text-emerald-700" />
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">
                    {editingItem ? 'แก้ไขบันทึกงานประจำ' : 'เพิ่มบันทึกงานประจำใหม่'}
                  </h3>
                  <span className="font-mono text-[10px] text-emerald-700 font-bold">
                    {currentFormMeta.code} — {currentFormMeta.title}
                  </span>
                </div>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                aria-label="ปิดหน้าต่าง"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSave} className="p-4 sm:p-6 space-y-3.5 text-xs overflow-y-auto flex-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {currentFormMeta.fields.map((f) => {
                  const isSelect = f.type === 'select';
                  const isDate = f.type === 'date';
                  const isTime = f.type === 'time';
                  const isNumber = f.type === 'number';
                  const isSignature = f.type === 'signature';

                  if (isSignature) {
                    return (
                      <div key={f.key} className="sm:col-span-2">
                        <SignaturePad
                          label={f.label}
                          required={f.required}
                          value={formData[f.key] || ''}
                          onChange={(val) =>
                            setFormData((prev) => ({ ...prev, [f.key]: val }))
                          }
                        />
                      </div>
                    );
                  }

                  return (
                    <div
                      key={f.key}
                      className={
                        f.key === 'inspection_details' ||
                        f.key === 'issue_description' ||
                        f.key === 'solution_description' ||
                        f.key === 'remark'
                          ? 'sm:col-span-2'
                          : ''
                      }
                    >
                      <label className="block font-bold text-slate-700 mb-1">
                        {f.label} {f.required && <span className="text-rose-500">*</span>}
                      </label>
                      {isSelect ? (
                        <select
                          value={formData[f.key] || ''}
                          onChange={(e) =>
                            setFormData((prev) => ({ ...prev, [f.key]: e.target.value }))
                          }
                          className="w-full border border-slate-300 rounded-lg py-2 px-2.5 focus:ring-2 focus:ring-emerald-500 focus:outline-none bg-white font-semibold text-slate-800 text-xs"
                        >
                          {f.options.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          type={isDate ? 'date' : isTime ? 'time' : isNumber ? 'number' : 'text'}
                          required={f.required}
                          placeholder={f.placeholder || ''}
                          value={formData[f.key] !== undefined ? formData[f.key] : ''}
                          onChange={(e) =>
                            setFormData((prev) => ({ ...prev, [f.key]: e.target.value }))
                          }
                          className="w-full border border-slate-300 rounded-lg py-2 px-2.5 focus:ring-2 focus:ring-emerald-500 focus:outline-none text-xs"
                        />
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Action Buttons */}
              <div className="pt-3.5 border-t border-slate-100 flex items-center justify-end gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 font-semibold cursor-pointer"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold shadow-xs cursor-pointer disabled:opacity-50"
                >
                  {submitting ? 'กำลังบันทึก...' : 'บันทึกข้อมูล'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmDialog
        isOpen={Boolean(deleteTargetItem)}
        title="ยืนยันการลบบันทึก"
        message={`คุณต้องการลบบันทึกการปฏิบัติงานวันที่ "${deleteTargetItem?.logDate || ''}" ใช่หรือไม่? เมื่อลบแล้วจะไม่สามารถกู้คืนได้`}
        type="danger"
        confirmText="ลบบันทึก"
        cancelText="ยกเลิก"
        onConfirm={handleExecuteDelete}
        onCancel={() => setDeleteTargetItem(null)}
      />
    </div>
  );
}
