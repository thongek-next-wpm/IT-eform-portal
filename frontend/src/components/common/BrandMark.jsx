import React from 'react';
import { ShieldCheck } from 'lucide-react';

/**
 * Clean vector brand mark for screen headers, auth cards, and A4 print sheets.
 */
export default function BrandMark({ size = 'md', variant = 'screen', className = '' }) {
  if (variant === 'print') {
    return (
      <div
        className={`inline-flex items-center justify-center w-10 h-10 rounded-xl border-2 border-slate-900 bg-slate-100 text-slate-900 shrink-0 ${className}`}
        aria-label="IT E-Service Portal"
      >
        <ShieldCheck className="w-5 h-5" strokeWidth={2.2} />
      </div>
    );
  }

  const sizeClasses = {
    sm: 'w-9 h-9 rounded-xl',
    md: 'w-11 h-11 rounded-xl',
    lg: 'w-12 h-12 rounded-2xl',
  };

  const iconClasses = {
    sm: 'w-5 h-5',
    md: 'w-6 h-6',
    lg: 'w-6 h-6',
  };

  return (
    <div
      className={`inline-flex items-center justify-center bg-gradient-to-br from-emerald-600 to-teal-700 text-white shadow-sm ring-1 ring-emerald-700/20 shrink-0 ${
        sizeClasses[size] || sizeClasses.md
      } ${className}`}
      aria-label="IT E-Service Portal"
    >
      <ShieldCheck className={iconClasses[size] || iconClasses.md} strokeWidth={2.2} />
    </div>
  );
}
