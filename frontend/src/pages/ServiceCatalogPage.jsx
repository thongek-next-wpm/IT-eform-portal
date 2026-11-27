import React, { useState, useMemo } from 'react';
import { FORM_CATALOG, HOSPITAL_INFO, formatFormCode } from '../data/masterData';
import { useLanguage } from '../i18n/LanguageContext';
import {
  UserCheck,
  Wrench,
  FileText,
  Laptop,
  KeyRound,
  Trash2,
  ArrowRightLeft,
  CheckSquare,
  FileSpreadsheet,
  Search,
  X,
  HelpCircle,
} from 'lucide-react';

const ICON_MAP = {
  UserCheck,
  Wrench,
  FileText,
  Laptop,
  KeyRound,
  Trash2,
  ArrowRightLeft,
  CheckSquare,
};

const CATEGORY_THAI = {
  'ALL': 'ทั้งหมด',
  'User Access': 'ขอสิทธิ์และบัญชีผู้ใช้',
  'Helpdesk & Maintenance': 'แจ้งซ่อมและแก้ปัญหา',
  'Service Request': 'คำขอดำเนินการ IT',
  'Asset Management': 'จัดการทรัพย์สินไอที',
  'Security & Access': 'ความปลอดภัยและรหัสผ่าน',
  'Data Security & ITGC': 'ความปลอดภัยข้อมูล & ITGC',
  'Data Security & PDPA': 'โอนย้ายข้อมูล & PDPA',
  'Quality & Audit': 'การบำรุงรักษาเชิงป้องกัน (PM)',
};

const FILTER_GROUPS = [
  { id: 'ALL', label: 'ทั้งหมด' },
  {
    id: 'ACCESS',
    label: 'บัญชี & รหัสผ่าน',
    categories: ['User Access', 'Security & Access'],
  },
  {
    id: 'SUPPORT',
    label: 'แจ้งซ่อม & ขอใช้อุปกรณ์/โปรแกรม',
    categories: ['Helpdesk & Maintenance', 'Service Request', 'Asset Management'],
  },
  {
    id: 'SECURITY',
    label: 'ความปลอดภัยข้อมูล & ตรวจเช็ค (PM)',
    categories: ['Data Security & ITGC', 'Data Security & PDPA', 'Quality & Audit'],
  },
];

const FORM_META = {
  'IMH-IT-001': {
    approvals: '3 ฝ่าย (ผู้ขอ, หัวหน้า, IT)',
    whenToUse: 'พนักงานใหม่ / ย้ายแผนก ขอ User คอมพิวเตอร์, อีเมล, VPN',
    keywords: 'พนักงานใหม่ เปิด user อีเมล email vpn smart health คอมพิวเตอร์ บัญชีผู้ใช้',
  },
  'IMH-IT-002': {
    approvals: '3 ฝ่าย (ผู้แจ้ง, ช่าง IT, ผู้ตรวจรับ)',
    whenToUse: 'คอมพัง โปรแกรมค้าง เน็ตหลุด ปริ้นเตอร์ไม่ออก โทรศัพท์เสีย',
    keywords: 'แจ้งซ่อม เสีย พัง ค้าง เน็ต ปริ้นเตอร์ printer โทรศัพท์ ปัญหา',
  },
  'IMH-IT-003': {
    approvals: '3 ฝ่าย (หัวหน้า, IT, ผู้บริหาร)',
    whenToUse: 'ขอซื้ออุปกรณ์ ขอลงโปรแกรมเพิ่ม ขอเปิดสิทธิ์ระบบงาน/โฟลเดอร์',
    keywords: 'ซื้อ อุปกรณ์ เมาส์ คีย์บอร์ด ลงโปรแกรม ติดตั้ง ขอสิทธิ์ โฟลเดอร์ เบอร์โทร',
  },
  'IMH-IT-004': {
    approvals: '2 ฝ่าย (ผู้รับมอบ, เจ้าหน้าที่ IT)',
    whenToUse: 'เบิก/รับเครื่องใหม่ หรือส่งคืนอุปกรณ์ไอทีเมื่อลาออก/เปลี่ยนเครื่อง',
    keywords: 'รับมอบ คืนเครื่อง ทรัพย์สิน โน้ตบุ๊ก notebook ยืมอุปกรณ์ ลาออก',
  },
  'IMH-IT-005': {
    approvals: '3 ฝ่าย (ผู้ขอ, หัวหน้า, IT)',
    whenToUse: 'ลืมรหัสผ่าน บัญชีถูกล็อค เข้า Windows / Email / Smart Health ไม่ได้',
    keywords: 'ลืมรหัส password reset รีเซ็ต ล็อค เข้าไม่ได้ ปลดล็อค',
  },
  'IMH-IT-006': {
    approvals: '2 ฝ่าย (ผู้ดำเนินการ, ผู้บริหาร)',
    whenToUse: 'ทำลายฮาร์ดดิสก์ แฟลชไดรฟ์ แผ่นซีดี ที่เสื่อมสภาพหรือมีข้อมูลสำคัญ',
    keywords: 'ทำลาย hdd ssd flash drive usb สื่อบันทึก ลบข้อมูลถาวร',
  },
  'IMH-IT-007': {
    approvals: '3 ฝ่าย (ผู้ดำเนินการ, ผู้ดูแล, ผู้บริหาร)',
    whenToUse: 'ขอโอนย้ายข้อมูลสำคัญข้ามเครื่อง/เซิร์ฟเวอร์ ตามเกณฑ์ PDPA',
    keywords: 'โอนย้ายข้อมูล ย้ายไฟล์ pdpa server copy ข้อมูลสำคัญ',
  },
  'IMH-IT-008': {
    approvals: '2 ฝ่าย (ช่าง IT, ผู้รับการตรวจ)',
    whenToUse: 'ตรวจเช็คบำรุงรักษาคอมพิวเตอร์ประจำรอบ (PM) โดยฝ่าย IT',
    keywords: 'ตรวจเช็ค บำรุงรักษา pm checklist ประจำปี สภาพเครื่อง',
  },
};

export default function ServiceCatalogPage({ onSelectForm }) {
  const { t, isEn } = useLanguage();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeGroup, setActiveGroup] = useState('ALL');

  const filteredForms = useMemo(() => {
    const groupObj = FILTER_GROUPS.find((g) => g.id === activeGroup);
    const q = searchQuery.trim().toLowerCase();

    return FORM_CATALOG.filter((item) => {
      if (groupObj && groupObj.categories && !groupObj.categories.includes(item.category)) {
        return false;
      }
      if (!q) return true;
      const meta = FORM_META[item.code] || {};
      const haystack = [
        item.code,
        item.title,
        item.titleEn,
        item.description,
        CATEGORY_THAI[item.category] || item.category,
        meta.whenToUse,
        meta.keywords,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [searchQuery, activeGroup]);

  return (
    <div className="space-y-4">
      {/* =========================================================================
          1. HEADER CARD (Exact same layout & style as RoutineLogsPage)
          ========================================================================= */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-4 sm:p-5 space-y-3.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-emerald-100 border border-emerald-200 text-emerald-800 flex items-center justify-center shrink-0">
              <FileSpreadsheet className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900 mt-0.5">
                {t('catalog.title')}
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">
                {HOSPITAL_INFO.organization ? `${HOSPITAL_INFO.organization} — ` : ''}{t('common.itDept')}
              </p>
            </div>
          </div>

          {/* Search Bar by keyword / symptom */}
          <div className="relative w-full sm:w-72">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('catalog.searchPlaceholder')}
              className="w-full bg-slate-50 hover:bg-white focus:bg-white border border-slate-200 rounded-xl pl-8 pr-7 py-2 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-hidden transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                aria-label="ล้างคำค้นหา"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Category Filter Pills & Quick Guidance */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 pt-2 border-t border-slate-100">
          <div className="flex items-center gap-1.5 flex-wrap">
            {FILTER_GROUPS.map((group) => (
              <button
                key={group.id}
                type="button"
                onClick={() => setActiveGroup(group.id)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  activeGroup === group.id
                    ? 'bg-emerald-600 text-white shadow-2xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {group.label}
              </button>
            ))}
          </div>
          <p className="text-[11px] text-slate-500 inline-flex items-center gap-1">
            <HelpCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span>ไม่แน่ใจว่าใช้ฟอร์มไหน? ลองพิมพ์อาการหรือสิ่งที่ต้องการในช่องค้นหาได้เลย</span>
          </p>
        </div>
      </div>

      {/* =========================================================================
          2. MASTER TABLE VIEW (Matches RoutineLogsPage 100%)
          ========================================================================= */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 bg-slate-50/70 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileSpreadsheet className="w-4 h-4 text-emerald-700" />
            <h2 className="font-bold text-slate-800 text-xs sm:text-sm">
              รายการแบบฟอร์มมาตรฐานด้านไอทีทั้งหมด
            </h2>
          </div>
        </div>

        {/* Mobile Card View (< md) */}
        <div className="md:hidden divide-y divide-slate-100">
          {filteredForms.length === 0 ? (
            <div className="py-8 text-center text-slate-400">
              <FileText className="w-6 h-6 mx-auto mb-1.5 text-slate-300" />
              <span className="text-xs">ไม่พบแบบฟอร์มที่ตรงกับเงื่อนไขการค้นหา</span>
            </div>
          ) : (
            filteredForms.map((item, index) => {
              const Icon = ICON_MAP[item.icon] || FileText;
              const meta = FORM_META[item.code];
              const categoryThai = CATEGORY_THAI[item.category] || item.category;

              return (
                <div
                  key={item.code}
                  onClick={() => onSelectForm(item.code)}
                  className="p-3.5 hover:bg-emerald-50/50 active:bg-emerald-100/50 transition-colors cursor-pointer space-y-2.5"
                >
                  {/* Card Top: Code, Category, ITGC badge */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-100 flex items-center justify-center shrink-0">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono font-bold text-[11px] px-2 py-0.5 rounded border bg-emerald-50 text-emerald-800 border-emerald-200">
                            {formatFormCode(item.code)}
                          </span>
                        </div>
                        <h3 className="font-bold text-slate-900 text-xs sm:text-sm mt-1 truncate">
                          {isEn ? item.titleEn || item.title : item.title}
                        </h3>
                      </div>
                    </div>
                    <span className="text-[10px] font-medium text-slate-600 bg-slate-100 px-2 py-0.5 rounded shrink-0">
                      {isEn ? item.category : categoryThai}
                    </span>
                  </div>

                  {/* Card Description */}
                  <p className="text-[11.5px] text-slate-500 line-clamp-2 leading-relaxed">
                    {item.description}
                  </p>
                  {meta?.whenToUse && (
                    <p className="text-[11px] text-emerald-700 bg-emerald-50/70 border border-emerald-100 rounded-lg px-2 py-1">
                      <span className="font-bold">ใช้เมื่อ:</span> {meta.whenToUse}
                    </p>
                  )}

                  {/* Card Bottom: Workflow & Action Button */}
                  <div className="flex items-center justify-between pt-1 border-t border-slate-50">
                    <span className="text-[11px] text-slate-500 font-medium truncate max-w-[55%]">
                      สายอนุมัติ: {meta?.approvals}
                    </span>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectForm(item.code);
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-xs transition-colors cursor-pointer"
                    >
                      <span>{t('catalog.openFormBtn')}</span>
                      <span>→</span>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Desktop & Tablet Table View (>= md) */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-3 text-center w-12 text-[11px] font-bold text-slate-600 whitespace-nowrap">
                  {isEn ? '#' : 'ลำดับ'}
                </th>
                <th className="py-2.5 px-3 w-28 text-[11px] font-bold text-slate-600 whitespace-nowrap">
                  {t('common.formCode')}
                </th>
                <th className="py-2.5 px-3 text-[11px] font-bold text-slate-600">
                  {isEn ? 'Form Title / Description' : 'ชื่อแบบฟอร์มคำขอด้านไอที / รายละเอียด'}
                </th>
                <th className="py-2.5 px-3 w-36 text-[11px] font-bold text-slate-600 whitespace-nowrap">
                  {isEn ? 'Category' : 'หมวดหมู่งาน'}
                </th>
                <th className="py-2.5 px-3 w-44 text-[11px] font-bold text-slate-600 whitespace-nowrap">
                  {isEn ? 'Workflow' : 'สายการอนุมัติ (Workflow)'}
                </th>
                <th className="py-2.5 px-3 text-center w-20 text-[11px] font-bold text-slate-600 whitespace-nowrap">
                  {isEn ? 'Standard' : 'มาตรฐาน'}
                </th>
                <th className="py-2.5 px-3 text-right w-36 text-[11px] font-bold text-slate-600 whitespace-nowrap">
                  {t('common.actions')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredForms.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400">
                    <FileText className="w-6 h-6 mx-auto mb-1.5 text-slate-300" />
                    <span className="text-xs">ไม่พบแบบฟอร์มที่ตรงกับเงื่อนไขการค้นหา</span>
                  </td>
                </tr>
              ) : (
                filteredForms.map((item, index) => {
                  const Icon = ICON_MAP[item.icon] || FileText;
                  const meta = FORM_META[item.code];
                  const categoryThai = CATEGORY_THAI[item.category] || item.category;

                  return (
                    <tr
                      key={item.code}
                      onClick={() => onSelectForm(item.code)}
                      className="hover:bg-emerald-50/40 transition-colors group cursor-pointer"
                    >
                      {/* 1. ลำดับ */}
                      <td className="py-3 px-3 text-center font-mono text-slate-400 font-semibold text-[11px]">
                        {index + 1}
                      </td>

                      {/* 2. รหัสแบบฟอร์ม */}
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded border bg-emerald-50 text-emerald-800 border-emerald-200">
                          {formatFormCode(item.code)}
                        </span>
                      </td>

                      {/* 3. ชื่อแบบฟอร์ม / รายละเอียด */}
                      <td className="py-3 px-3">
                        <div className="flex items-start gap-2.5">
                          <div className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center justify-center shrink-0 mt-0.5 group-hover:scale-105 transition-transform">
                            <Icon className="w-3.5 h-3.5" />
                          </div>
                          <div className="min-w-0">
                            <p className="font-bold text-slate-900 group-hover:text-emerald-700 transition-colors text-xs leading-tight">
                              {isEn ? item.titleEn || item.title : item.title}
                            </p>
                            <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">
                              {isEn ? item.titleEn || item.description : meta?.whenToUse ? `ใช้เมื่อ: ${meta.whenToUse}` : item.description}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* 4. หมวดหมู่งาน */}
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span className="text-[11px] font-medium text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                          {isEn ? item.category : categoryThai}
                        </span>
                      </td>

                      {/* 5. สายการอนุมัติ */}
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span className="text-[11px] text-slate-600 font-medium">
                          {meta?.approvals}
                        </span>
                      </td>

                      {/* 6. มาตรฐาน */}
                      <td className="py-3 px-3 text-center whitespace-nowrap">
                        <span className="font-mono text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded">
                          ITGC-01
                        </span>
                      </td>

                      {/* 7. ปุ่มกรอกแบบฟอร์ม */}
                      <td className="py-3 px-3 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onSelectForm(item.code)}
                          className="inline-flex items-center gap-1 px-3 py-1 text-[11px] font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-xs transition-colors cursor-pointer"
                        >
                          <span>{t('catalog.openFormBtn')}</span>
                          <span>→</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
