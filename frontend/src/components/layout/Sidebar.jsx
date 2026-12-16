import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  FileSpreadsheet,
  ShieldCheck,
  Inbox,
  ChevronDown,
  ClipboardCheck,
  Users,
  Activity,
  ClipboardList,
  FileSearch,
} from 'lucide-react';
import { FORM_CATALOG, HOSPITAL_INFO, formatFormCode } from '../../data/masterData';
import { useLanguage } from '../../i18n/LanguageContext';

const FORM_SHORT_NAMES = {
  'IMH-IT-001': 'ขอใช้ User & Password',
  'IMH-IT-002': 'แจ้งซ่อม / ปัญหาไอที',
  'IMH-IT-003': 'ร้องขอดำเนินการ IT',
  'IMH-IT-004': 'รับ-คืนอุปกรณ์ไอที',
  'IMH-IT-005': 'Reset Password',
  'IMH-IT-006': 'ทำลายสื่อบันทึกข้อมูล',
  'IMH-IT-007': 'โอนย้ายข้อมูล',
  'IMH-IT-008': 'ตรวจเช็คคอมฯ (PM)',
};

export const LineIcon = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M19.365 9.864c0-4.043-3.957-7.334-8.82-7.334-4.864 0-8.82 3.291-8.82 7.334 0 3.623 3.14 6.666 7.388 7.218.288.062.68.19.78.436.09.222.059.57.029.794l-.128.77c-.039.236-.182.923.808.503.99-.42 5.34-3.145 7.288-5.385 1.01-1.162 1.485-2.384 1.485-3.336z" />
  </svg>
);

export default function Sidebar({
  activeTab,
  selectedFormCode,
  onSelectTab,
  onSelectForm,
  unreadMessageCount = 0,
  pendingApprovalCount = 0,
  canUseItTools = false,
  canManageUsers = false,
  canApproveRequests = false,
  canViewAdminShowcase = false,
  canViewAuditTracker = false,
  isMobileOpen = false,
  onCloseMobile,
}) {
  const { t, isEn } = useLanguage();
  const [isFormsDropdownOpen, setIsFormsDropdownOpen] = useState(
    activeTab === 'catalog' || activeTab === 'form_detail'
  );

  const handleSelectTab = (tabId) => {
    onSelectTab(tabId);
    onCloseMobile?.();
  };

  const handleSelectForm = (formCode) => {
    onSelectForm(formCode);
    onCloseMobile?.();
  };

  // Auto-expand dropdown when entering catalog or viewing a form detail
  useEffect(() => {
    if (activeTab === 'catalog' || activeTab === 'form_detail') {
      setIsFormsDropdownOpen(true);
    }
  }, [activeTab]);

  const navItems = [
    { id: 'dashboard', label: t('nav.dashboard'), icon: LayoutDashboard },
    { id: 'catalog', label: t('nav.catalog'), icon: FileSpreadsheet, isFormsDropdown: true },
    {
      id: 'inbox',
      label: canUseItTools ? t('nav.inboxStaff') : t('nav.inboxUser'),
      icon: Inbox,
      badge: unreadMessageCount,
    },
  ];

  const renderSidebarContent = () => (
    <>
      <div className="p-4 space-y-5 overflow-y-auto flex-1">
        {/* Main Navigation */}
        <div className="space-y-1">
          <p className="px-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
            {t('nav.mainMenu')}
          </p>

            {navItems.map((item) => {
              const Icon = item.icon;

              // 1. Handle "รายการแบบฟอร์ม" as an expandable dropdown
              if (item.isFormsDropdown) {
                const isCatalogActive = activeTab === 'catalog';
                const isAnyFormActive = activeTab === 'form_detail' || isCatalogActive;

                return (
                  <div key={item.id} className="space-y-1">
                    <div
                      onClick={() => {
                        if (activeTab !== 'catalog') {
                          handleSelectTab('catalog');
                          setIsFormsDropdownOpen(true);
                        } else {
                          setIsFormsDropdownOpen((prev) => !prev);
                        }
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-[13px] font-medium transition-colors text-left whitespace-nowrap cursor-pointer ${
                        isCatalogActive
                          ? 'bg-emerald-50 text-emerald-800 font-semibold border border-emerald-100'
                          : isAnyFormActive
                          ? 'bg-emerald-50/50 text-emerald-800 font-semibold border border-emerald-100/50'
                          : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 truncate">
                        <Icon className={`w-4 h-4 shrink-0 ${isAnyFormActive ? 'text-emerald-700' : 'text-slate-400'}`} />
                        <span className="truncate">{item.label}</span>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setIsFormsDropdownOpen((prev) => !prev);
                        }}
                        title={isFormsDropdownOpen ? t('nav.collapseForms') : t('nav.expandForms')}
                        className="p-0.5 rounded hover:bg-emerald-100/60 transition-colors"
                      >
                        <ChevronDown
                          className={`w-4 h-4 transition-transform duration-200 ${
                            isFormsDropdownOpen ? 'rotate-180 text-emerald-700' : 'text-slate-400'
                          }`}
                        />
                      </button>
                    </div>

                    {/* Dropdown Menu of 8 Forms (IMH-IT-001 to IMH-IT-008) */}
                    {isFormsDropdownOpen && (
                      <div className="ml-3 pl-2.5 border-l-2 border-emerald-100 space-y-0.5 py-1">
                        {FORM_CATALOG.map((f) => {
                          const isSelected = activeTab === 'form_detail' && selectedFormCode === f.code;
                          return (
                            <button
                              key={f.code}
                              type="button"
                              onClick={() => handleSelectForm(f.code)}
                              title={isEn ? f.titleEn || f.title : f.title}
                              className={`w-full text-left px-2 py-1.5 rounded-lg text-xs transition-colors flex items-center gap-2 group cursor-pointer ${
                                isSelected
                                  ? 'bg-emerald-100/80 text-emerald-900 font-bold border border-emerald-200'
                                  : 'text-slate-700 hover:bg-slate-100 hover:text-emerald-700'
                              }`}
                            >
                              <span
                                className={`font-mono text-[11px] font-bold shrink-0 whitespace-nowrap ${
                                  isSelected ? 'text-emerald-800' : 'text-slate-500 group-hover:text-emerald-700'
                                }`}
                              >
                                {formatFormCode(f.code)}
                              </span>
                              <span
                                className={`text-[11.5px] truncate ${
                                  isSelected ? 'text-emerald-900 font-bold' : 'text-slate-600 group-hover:text-slate-900'
                                }`}
                              >
                                {t(`formShortNames.${f.code}`, FORM_SHORT_NAMES[f.code] || f.title)}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              }

              // 2. Handle "LINE IT Helpdesk" as a compact light-green menu item
              if (item.id === 'inbox') {
                const isInboxActive = activeTab === 'inbox';
                return (
                  <button
                    key={item.id}
                    onClick={() => handleSelectTab('inbox')}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-[13px] font-medium transition-colors text-left whitespace-nowrap cursor-pointer border ${
                      isInboxActive
                        ? 'bg-emerald-100/90 text-emerald-950 font-bold border-emerald-300 shadow-2xs'
                        : 'bg-emerald-50/70 hover:bg-emerald-100/60 text-emerald-800 border-emerald-200/80 hover:border-emerald-300'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 truncate">
                      <div className="relative shrink-0">
                        <div className="w-5 h-5 rounded-md bg-emerald-600 text-white flex items-center justify-center">
                          <LineIcon className="w-3.5 h-3.5 fill-white" />
                        </div>
                        <span className="absolute -bottom-0.5 -right-0.5 w-1.5 h-1.5 rounded-full bg-emerald-500 ring-1 ring-white" />
                      </div>
                      <span className="truncate font-semibold">
                        {canUseItTools ? t('nav.inboxStaff') : t('nav.inboxUser')}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {item.badge > 0 ? (
                        <span className="bg-rose-500 text-white text-[10px] font-bold px-1.5 py-0.2 rounded-full animate-pulse shadow-xs">
                          {item.badge}
                        </span>
                      ) : (
                        <span className="text-[10px] font-medium text-emerald-700 bg-emerald-100/90 border border-emerald-200 px-1.5 py-0.2 rounded">
                          Online
                        </span>
                      )}
                    </div>
                  </button>
                );
              }

              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleSelectTab(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-[13px] font-medium transition-colors text-left whitespace-nowrap cursor-pointer ${
                    isActive
                      ? 'bg-emerald-50 text-emerald-800 font-semibold border border-emerald-100'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <div className="flex items-center gap-2.5 truncate">
                    <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-emerald-700' : 'text-slate-400'}`} />
                    <span className="truncate">{item.label}</span>
                  </div>
                  {item.badge > 0 && (
                    <span className="ml-1.5 bg-rose-600 text-white text-[10px] font-bold px-1.5 py-0.2 rounded-full animate-pulse shrink-0">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {canApproveRequests && (
            <div className="space-y-1 pt-2 border-t border-slate-100">
              <p className="px-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                {t('nav.approvals')}
              </p>
              <button
                type="button"
                onClick={() => handleSelectTab('approvals')}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-[13px] font-medium transition-colors text-left whitespace-nowrap cursor-pointer border ${
                  activeTab === 'approvals'
                    ? 'bg-amber-50 text-amber-900 font-bold border-amber-200 shadow-2xs'
                    : 'text-slate-700 border-transparent hover:bg-amber-50/60 hover:text-amber-900 hover:border-amber-200/70'
                }`}
              >
                <div className="flex items-center gap-2.5 truncate">
                  <ClipboardCheck
                    className={`w-4 h-4 shrink-0 ${
                      activeTab === 'approvals' ? 'text-amber-600' : 'text-amber-500'
                    }`}
                  />
                  <span className="truncate">{t('nav.approvals')}</span>
                </div>
                {pendingApprovalCount > 0 ? (
                  <span className="ml-1.5 bg-amber-500 text-white text-[10px] font-bold px-1.5 py-0.2 rounded-full shrink-0">
                    {pendingApprovalCount}
                  </span>
                ) : (
                  <span className="text-[10px] font-semibold text-slate-400 bg-slate-100 px-1.5 py-0.2 rounded-full shrink-0">
                    0
                  </span>
                )}
              </button>
            </div>
          )}

          {(canViewAdminShowcase || canUseItTools || canViewAuditTracker || canManageUsers) && (
            <div className="space-y-1 pt-2 border-t border-slate-100">
              <p className="px-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                {t('nav.itAndAdmin')}
              </p>

              {canViewAdminShowcase && (
                <button
                  type="button"
                  data-testid="nav-admin-showcase"
                  onClick={() => handleSelectTab('admin_showcase')}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-[13px] font-medium transition-colors text-left whitespace-nowrap cursor-pointer border ${
                    activeTab === 'admin_showcase'
                      ? 'bg-purple-50 text-purple-900 font-bold border-purple-200 shadow-2xs'
                      : 'text-slate-700 border-transparent hover:bg-purple-50/60 hover:text-purple-900 hover:border-purple-200/70'
                  }`}
                >
                  <div className="flex items-center gap-2.5 truncate">
                    <Activity
                      className={`w-4 h-4 shrink-0 ${
                        activeTab === 'admin_showcase' ? 'text-purple-600' : 'text-purple-500'
                      }`}
                    />
                    <span className="truncate">{t('nav.adminShowcase')}</span>
                  </div>
                </button>
              )}

              {canUseItTools && (
                <button
                  type="button"
                  data-testid="nav-routine-logs"
                  onClick={() => handleSelectTab('routine_logs')}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-[13px] font-medium transition-colors text-left whitespace-nowrap cursor-pointer border ${
                    activeTab === 'routine_logs'
                      ? 'bg-emerald-50 text-emerald-900 font-bold border-emerald-200 shadow-2xs'
                      : 'text-slate-700 border-transparent hover:bg-emerald-50/60 hover:text-emerald-900 hover:border-emerald-200/70'
                  }`}
                >
                  <div className="flex items-center gap-2.5 truncate">
                    <ClipboardList
                      className={`w-4 h-4 shrink-0 ${
                        activeTab === 'routine_logs' ? 'text-emerald-600' : 'text-emerald-500'
                      }`}
                    />
                    <span className="truncate">{t('nav.routineLogs')}</span>
                  </div>
                </button>
              )}

              {canViewAuditTracker && (
                <button
                  type="button"
                  data-testid="nav-audit-tracker"
                  onClick={() => handleSelectTab('audit_tracker')}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-[13px] font-medium transition-colors text-left whitespace-nowrap cursor-pointer border ${
                    activeTab === 'audit_tracker'
                      ? 'bg-teal-50 text-teal-900 font-bold border-teal-200 shadow-2xs'
                      : 'text-slate-700 border-transparent hover:bg-teal-50/60 hover:text-teal-900 hover:border-teal-200/70'
                  }`}
                >
                  <div className="flex items-center gap-2.5 truncate">
                    <FileSearch
                      className={`w-4 h-4 shrink-0 ${
                        activeTab === 'audit_tracker' ? 'text-teal-600' : 'text-teal-500'
                      }`}
                    />
                    <span className="truncate">{t('nav.auditTracker')}</span>
                  </div>
                </button>
              )}

              {canManageUsers && (
                <button
                  type="button"
                  onClick={() => handleSelectTab('permissions')}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-[13px] font-medium transition-colors text-left whitespace-nowrap cursor-pointer border ${
                    activeTab === 'permissions'
                      ? 'bg-pink-50 text-pink-900 font-bold border-pink-200 shadow-2xs'
                      : 'text-slate-700 border-transparent hover:bg-pink-50/60 hover:text-pink-900 hover:border-pink-200/70'
                  }`}
                >
                  <div className="flex items-center gap-2.5 truncate">
                    <Users
                      className={`w-4 h-4 shrink-0 ${
                        activeTab === 'permissions' ? 'text-pink-600' : 'text-pink-500'
                      }`}
                    />
                    <span className="truncate">{t('nav.permissions')}</span>
                  </div>
                </button>
              )}
            </div>
          )}
        </div>

      {/* Hospital Footer Card */}
      <div className="p-4 border-t border-slate-100 bg-slate-50/50">
        <div className="flex items-center gap-2 text-xs text-slate-600">
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
          <div>
            <p className="font-semibold text-slate-800">{t('nav.auditCompliance')}</p>
            <p className="text-[11px] text-slate-500">{t('nav.effectiveYear')} {HOSPITAL_INFO.year}</p>
          </div>
        </div>
      </div>
    </>
  );

  return (
    <>
      {/* 1. Desktop Static Sidebar (md:flex, hidden on mobile) */}
      <aside className="hidden md:flex w-64 bg-white border-r border-slate-200 shrink-0 min-h-[calc(100vh-4rem)] flex-col justify-between no-print">
        {renderSidebarContent()}
      </aside>

      {/* 2. Mobile Off-canvas Drawer (< md only, strictly below Navbar at top-16) */}
      {isMobileOpen && (
        <div className="fixed inset-0 top-16 z-40 md:hidden no-print">
          {/* Backdrop overlay below Navbar */}
          <div
            className="fixed inset-0 top-16 bg-slate-900/40 backdrop-blur-xs transition-opacity duration-200"
            onClick={onCloseMobile}
            aria-hidden="true"
          />

          {/* Off-canvas Drawer under Navbar */}
          <aside className="fixed top-16 left-0 bottom-0 w-72 max-w-[85vw] bg-white shadow-2xl flex flex-col justify-between z-40 border-r border-slate-200 overflow-hidden animate-in slide-in-from-left duration-200">
            {renderSidebarContent()}
          </aside>
        </div>
      )}
    </>
  );
}
