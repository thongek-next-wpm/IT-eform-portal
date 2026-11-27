import React from 'react';
import { Clock, CheckCircle2, XCircle, AlertCircle, FileEdit, RefreshCw } from 'lucide-react';

const STATUS_CONFIG = {
  DRAFT: {
    label: 'แบบร่าง',
    fullLabel: 'แบบร่าง (Draft)',
    bg: 'bg-slate-100',
    text: 'text-slate-700',
    border: 'border-slate-300',
    icon: FileEdit,
  },
  PENDING_HEAD: {
    label: 'รอหัวหน้าอนุมัติ',
    fullLabel: 'รอหัวหน้าแผนกอนุมัติ',
    bg: 'bg-amber-50',
    text: 'text-amber-800',
    border: 'border-amber-200',
    icon: Clock,
  },
  PENDING_IT: {
    label: 'รอฝ่าย IT ตรวจ',
    fullLabel: 'รอฝ่าย IT ตรวจสอบ',
    bg: 'bg-blue-50',
    text: 'text-blue-700',
    border: 'border-blue-200',
    icon: AlertCircle,
  },
  IN_PROGRESS: {
    label: 'กำลังดำเนินการ',
    fullLabel: 'กำลังดำเนินการ (In Progress)',
    bg: 'bg-indigo-50',
    text: 'text-indigo-700',
    border: 'border-indigo-200',
    icon: RefreshCw,
  },
  COMPLETED: {
    label: 'เสร็จสมบูรณ์',
    fullLabel: 'เสร็จสมบูรณ์ (Approved & Closed)',
    bg: 'bg-emerald-50',
    text: 'text-emerald-700',
    border: 'border-emerald-200',
    icon: CheckCircle2,
  },
  REJECTED: {
    label: 'ไม่อนุมัติ',
    fullLabel: 'ไม่อนุมัติ (Rejected)',
    bg: 'bg-rose-50',
    text: 'text-rose-700',
    border: 'border-rose-200',
    icon: XCircle,
  },
};

export default function StatusBadge({ status, className = '' }) {
  const config = STATUS_CONFIG[status] || STATUS_CONFIG.DRAFT;
  const Icon = config.icon;

  return (
    <span
      title={config.fullLabel}
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium border whitespace-nowrap ${config.bg} ${config.text} ${config.border} ${className}`}
    >
      <Icon className="w-3 h-3 shrink-0" />
      <span>{config.label}</span>
    </span>
  );
}
