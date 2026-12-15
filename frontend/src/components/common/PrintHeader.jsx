import React from 'react';
import { HOSPITAL_INFO, formatFormCode } from '../../data/masterData';
import BrandMark from './BrandMark';
import { useLanguage } from '../../i18n/LanguageContext';

export default function PrintHeader({ formCode, titleTh, titleEn, docNo }) {
  const { t, isEn } = useLanguage();
  const primaryTitle = isEn && titleEn ? titleEn : titleTh;
  const secondaryTitle = isEn && titleEn ? titleTh : titleEn;
  return (
    <div className="border-b-2 border-slate-800 pb-3 mb-4">
      <div className="flex items-start justify-between">
        {/* Left: Hospital Name & Department */}
        <div className="flex items-center gap-3">
          <BrandMark variant="print" />
          <div>
            <h1 className="text-lg font-bold text-slate-900 leading-tight">
              {isEn ? t('common.itDept') : HOSPITAL_INFO.departmentIt}
            </h1>
            <p className="text-xs text-slate-600 font-medium">
              {HOSPITAL_INFO.organization ? `${HOSPITAL_INFO.organization} | ` : ''}{t('common.portalTitle')}
            </p>
            <p className="text-[11px] text-slate-500">
              {t('common.standardLabel')} ({HOSPITAL_INFO.standardCode}) {t('common.yearPrefix')} {HOSPITAL_INFO.year}
            </p>
          </div>
        </div>

        {/* Right: Form Document Code Box */}
        <div className="text-right">
          <div className="inline-block border-2 border-slate-900 px-3 py-1 bg-slate-50 rounded text-center">
            <span className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider">{t('common.formCode')}</span>
            <span className="text-sm font-black text-slate-900">{formatFormCode(formCode)}</span>
          </div>
          {docNo && (
            <p className="text-xs text-slate-600 mt-1 font-mono">
              {t('modals.printHeader.docNoShort')} <span className="font-semibold text-slate-800">{docNo}</span>
            </p>
          )}
        </div>
      </div>

      {/* Main Title Center */}
      <div className="text-center mt-3 pt-2 border-t border-slate-200">
        <h2 className="text-base font-bold text-slate-900 tracking-wide">
          {primaryTitle}
        </h2>
        {secondaryTitle && (
          <p className="text-xs text-slate-600 font-medium italic">
            ({secondaryTitle})
          </p>
        )}
      </div>
    </div>
  );
}
