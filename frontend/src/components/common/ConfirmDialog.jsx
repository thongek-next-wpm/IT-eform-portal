import React, { useEffect } from 'react';
import { AlertTriangle, CheckCircle, Info, X } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';

/**
 * Reusable modal confirmation dialog to eliminate window.confirm / alert.
 *
 * @param {Object} props
 * @param {boolean} props.isOpen
 * @param {string} [props.title]
 * @param {string|React.ReactNode} props.message
 * @param {string} [props.confirmText]
 * @param {string} [props.cancelText]
 * @param {'danger'|'warning'|'info'|'success'} [props.type]
 * @param {() => void} props.onConfirm
 * @param {() => void} props.onCancel
 * @param {boolean} [props.isLoading]
 */
export default function ConfirmDialog({
  isOpen,
  title,
  message,
  confirmText,
  cancelText,
  type = 'warning',
  onConfirm,
  onCancel,
  isLoading = false,
}) {
  const { t } = useLanguage();
  const resolvedTitle = title ?? t('modals.confirmDialog.defaultTitle');
  const resolvedConfirmText = confirmText ?? t('common.confirm');
  const resolvedCancelText = cancelText ?? t('common.cancel');
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !isLoading) {
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isLoading, onCancel]);

  if (!isOpen) return null;

  const styleConfig = {
    danger: {
      icon: AlertTriangle,
      iconBg: 'bg-rose-100 text-rose-600',
      confirmBtn: 'bg-rose-600 hover:bg-rose-700 text-white',
    },
    warning: {
      icon: AlertTriangle,
      iconBg: 'bg-amber-100 text-amber-600',
      confirmBtn: 'bg-amber-600 hover:bg-amber-700 text-white',
    },
    info: {
      icon: Info,
      iconBg: 'bg-emerald-100 text-emerald-600',
      confirmBtn: 'bg-emerald-600 hover:bg-emerald-700 text-white',
    },
    blue: {
      icon: Info,
      iconBg: 'bg-blue-100 text-blue-600',
      confirmBtn: 'bg-blue-600 hover:bg-blue-700 text-white',
    },
    success: {
      icon: CheckCircle,
      iconBg: 'bg-emerald-100 text-emerald-600',
      confirmBtn: 'bg-emerald-600 hover:bg-emerald-700 text-white',
    },
  };

  const currentStyle = styleConfig[type] || styleConfig.warning;
  const IconComponent = currentStyle.icon;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs no-print animate-fade-in"
    >
      <div className="bg-white rounded-2xl max-w-md w-full p-5 sm:p-6 shadow-2xl border border-slate-200 transform transition-all">
        <div className="flex items-start gap-3.5">
          <div className={`p-2.5 rounded-full shrink-0 ${currentStyle.iconBg}`}>
            <IconComponent className="w-5 h-5" />
          </div>

          <div className="flex-1 min-w-0">
            <h3 className="text-base font-bold text-slate-900 leading-tight">
              {resolvedTitle}
            </h3>
            <div className="text-xs sm:text-sm text-slate-600 mt-2 leading-relaxed">
              {message}
            </div>
          </div>

          {!isLoading && (
            <button
              type="button"
              onClick={onCancel}
              className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition-colors"
              aria-label={t('common.close')}
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex items-center justify-end gap-2.5 mt-6 pt-3 border-t border-slate-100">
          <button
            type="button"
            onClick={onCancel}
            disabled={isLoading}
            className="px-4 py-2 rounded-xl text-xs sm:text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50 transition-colors cursor-pointer"
          >
            {resolvedCancelText}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isLoading}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold shadow-xs transition-colors cursor-pointer disabled:opacity-50 ${currentStyle.confirmBtn}`}
          >
            {isLoading ? t('modals.confirmDialog.processing') : resolvedConfirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
