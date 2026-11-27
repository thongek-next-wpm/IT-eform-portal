import React from 'react';
import { HOSPITAL_INFO } from '../../data/masterData';
import imhLogo from '../../assets/logo.png';

export default function PrintHeader({ formCode, titleTh, titleEn, docNo }) {
  return (
    <div className="border-b-2 border-slate-800 pb-3 mb-4">
      <div className="flex items-start justify-between">
        {/* Left: Hospital Name & Department */}
        <div className="flex items-center gap-3">
          <img
            src={imhLogo}
            alt="IMH Hospital Logo"
            className="h-11 w-auto object-contain rounded shadow-2xs print:shadow-none print:h-9"
          />
          <div>
            <h1 className="text-lg font-bold text-slate-900 leading-tight">
              {HOSPITAL_INFO.nameTh}
            </h1>
            <p className="text-xs text-slate-600 font-medium">
              {HOSPITAL_INFO.organization} | {HOSPITAL_INFO.departmentIt}
            </p>
            <p className="text-[11px] text-slate-500">
              มาตรฐานการควบคุมทั่วไปด้านเทคโนโลยีสารสนเทศ ({HOSPITAL_INFO.standardCode}) ประจำปี {HOSPITAL_INFO.year}
            </p>
          </div>
        </div>

        {/* Right: Form Document Code Box */}
        <div className="text-right">
          <div className="inline-block border-2 border-slate-900 px-3 py-1 bg-slate-50 rounded text-center">
            <span className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider">รหัสเอกสาร</span>
            <span className="text-sm font-black text-slate-900">{formCode}</span>
          </div>
          {docNo && (
            <p className="text-xs text-slate-600 mt-1 font-mono">
              เลขที่: <span className="font-semibold text-slate-800">{docNo}</span>
            </p>
          )}
        </div>
      </div>

      {/* Main Title Center */}
      <div className="text-center mt-3 pt-2 border-t border-slate-200">
        <h2 className="text-base font-bold text-slate-900 tracking-wide">
          {titleTh}
        </h2>
        {titleEn && (
          <p className="text-xs text-slate-600 font-medium italic">
            ({titleEn})
          </p>
        )}
      </div>
    </div>
  );
}
