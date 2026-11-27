import React from 'react';
import { Clock, CheckCircle2, XCircle, AlertCircle, FileEdit, RefreshCw } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';

const STATUS_CONFIG = {
  DRAFT: {
    bg: 'bg-slate-100',
    text: 'text-slate-700',
    border: 'border-slate-300',
    icon: FileEdit,
  },
  PENDING_HEAD: {
    bg: 'bg-amber-50',
    text: 'text-amber-800',
    border: 'border-amber-200',
    icon: Clock,
  },
  PENDING_IT: {
    bg: 'bg-blue-50',
    text: 'text-blue-700',
    border: 'border-blue-200',
    icon: AlertCircle,
  },
  IN_PROGRESS: {
    bg: 'bg-indigo-50',
    text: 'text-indigo-700',
    border: 'border-indigo-200',
    icon: RefreshCw,
  },
  COMPLETED: {
    bg: 'bg-emerald-50',
    text: 'text-emerald-700',
    border: 'border-emerald-200',
    icon: CheckCircle2,
  },
  REJECTED: {
    bg: 'bg-rose-50',
    text: 'text-rose-700',
    border: 'border-rose-200',
    icon: XCircle,
  },
};

export default function StatusBadge({ status, className = '' }) {
  const { t } = useLanguage();
  const key = STATUS_CONFIG[status] ? status : 'DRAFT';
  const config = STATUS_CONFIG[key];
  const Icon = config.icon;

  return (
    <span
      title={t(`status.${key}_FULL`)}
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium border whitespace-nowrap ${config.bg} ${config.text} ${config.border} ${className}`}
    >
      <Icon className="w-3 h-3 shrink-0" />
      <span>{t(`status.${key}`)}</span>
    </span>
  );
}
