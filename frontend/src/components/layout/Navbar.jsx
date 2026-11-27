import React, { useState, useEffect, useRef } from 'react';
import { HOSPITAL_INFO } from '../../data/masterData';
import { LogOut, Menu, X, Bell, CheckCheck, FileText, MessageSquare } from 'lucide-react';
import BrandMark from '../common/BrandMark';
import LanguageToggle from '../common/LanguageToggle';
import { useLanguage } from '../../i18n/LanguageContext';

export default function Navbar({
  currentUser = null,
  onLogout,
  onOpenProfile,
  notifications = [],
  unreadNotificationCount = 0,
  onNotificationClick,
  onMarkAllNotificationsRead,
  onToggleMobileMenu,
  isMobileMenuOpen = false,
}) {
  const { t, isEn } = useLanguage();
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const notifContainerRef = useRef(null);

  useEffect(() => {
    if (!isNotifOpen) return undefined;
    const handleOutside = (e) => {
      if (notifContainerRef.current && !notifContainerRef.current.contains(e.target)) {
        setIsNotifOpen(false);
      }
    };
    const handleEscape = (e) => {
      if (e.key === 'Escape') setIsNotifOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isNotifOpen]);

  const formatNotifTime = (iso) => {
    if (!iso) return '';
    try {
      const d = new Date(iso);
      if (Number.isNaN(d.getTime())) return String(iso);
      return d.toLocaleString('th-TH', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch (_e) {
      return '';
    }
  };
  const getRoleBadge = (user) => {
    if (!user) return null;
    const roleCode = user.role || user.roleCode || '';
    const label =
      user.roleLabel ||
      user.roleNameTh ||
      (roleCode === 'ADMIN'
        ? 'ผู้ดูแลระบบ'
        : roleCode === 'IT_MANAGER'
        ? 'ผู้จัดการ / ผู้บริหาร'
        : roleCode === 'IT_HEAD'
        ? 'หัวหน้าฝ่ายไอที'
        : roleCode === 'IT_OFFICER'
        ? 'เจ้าหน้าที่ไอที'
        : roleCode === 'HR'
        ? 'ฝ่ายทรัพยากรบุคคล (HR)'
        : roleCode === 'DEPT_HEAD'
        ? 'หัวหน้าหน่วยงาน'
        : 'พนักงานทั่วไป');

    return (
      <span className="text-[10.5px] font-bold px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200">
        {label}
      </span>
    );
  };

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-xs no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-3">
          {/* Brand Logo & Name */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Mobile Menu Button (< md) */}
            <button
              type="button"
              onClick={onToggleMobileMenu}
              className="md:hidden p-1.5 -ml-1 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
              aria-label={isMobileMenuOpen ? t('nav.closeMenu') : t('nav.openMenu')}
              title={isMobileMenuOpen ? t('nav.closeMenu') : t('nav.openMenu')}
            >
              {isMobileMenuOpen ? (
                <X className="w-5 h-5 text-slate-700" />
              ) : (
                <Menu className="w-5 h-5 text-slate-700" />
              )}
            </button>

            <BrandMark size="sm" />
            <div>
              <div className="flex items-center gap-1.5 sm:gap-2">
                <span className="font-bold text-slate-900 text-sm sm:text-base leading-tight">
                  {t('common.appName')}
                </span>
              </div>
              <p className="text-xs text-slate-500 hidden sm:block">
                {t('common.portalTitle')}
              </p>
            </div>
          </div>

          {/* Right Action: Language Switcher, Notification Bell, User Profile & Logout */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            <LanguageToggle />
            {currentUser && (
              <div className="relative" ref={notifContainerRef}>
                <button
                  type="button"
                  onClick={() => setIsNotifOpen((prev) => !prev)}
                  title={t('nav.notifications')}
                  aria-label={t('nav.notifications')}
                  className="relative inline-flex items-center justify-center p-2 rounded-lg text-slate-600 hover:text-emerald-700 hover:bg-emerald-50 border border-slate-200 hover:border-emerald-200 transition-colors cursor-pointer"
                >
                  <Bell className="w-4 h-4" />
                  {unreadNotificationCount > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center shadow-xs">
                      {unreadNotificationCount > 99 ? '99+' : unreadNotificationCount}
                    </span>
                  )}
                </button>

                {isNotifOpen && (
                  <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-xl border border-slate-200 shadow-xl z-50 overflow-hidden">
                    <div className="px-3.5 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-900">{t('nav.notifications')}</span>
                        <span className="text-[10.5px] font-semibold px-2 py-0.5 rounded-full bg-slate-200 text-slate-700">
                          {notifications.length} {isEn ? 'items' : 'รายการ'}
                        </span>
                      </div>
                      {notifications.length > 0 && (
                        <button
                          type="button"
                          onClick={() => onMarkAllNotificationsRead?.()}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 hover:text-emerald-900 hover:bg-emerald-50 px-2 py-1 rounded-md transition-colors cursor-pointer"
                        >
                          <CheckCheck className="w-3.5 h-3.5" />
                          <span>{t('nav.markAllRead')}</span>
                        </button>
                      )}
                    </div>

                    <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                      {notifications.length === 0 ? (
                        <div className="py-8 px-4 text-center text-xs text-slate-500">
                          {t('nav.noNotifications')}
                        </div>
                      ) : (
                        notifications.map((item) => (
                          <button
                            key={item.key}
                            type="button"
                            onClick={() => {
                              onNotificationClick?.(item);
                              setIsNotifOpen(false);
                            }}
                            className={`w-full text-left px-3.5 py-2.5 hover:bg-slate-50 transition-colors flex items-start gap-2.5 cursor-pointer ${
                              item.unread ? 'bg-emerald-50/50' : 'bg-white'
                            }`}
                          >
                            <div
                              className={`mt-0.5 p-1.5 rounded-lg shrink-0 ${
                                item.kind === 'message'
                                  ? 'bg-rose-50 text-rose-600'
                                  : 'bg-emerald-50 text-emerald-700'
                              }`}
                            >
                              {item.kind === 'message' ? (
                                <MessageSquare className="w-3.5 h-3.5" />
                              ) : (
                                <FileText className="w-3.5 h-3.5" />
                              )}
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-1.5">
                                <span className="text-[11px] font-bold text-slate-800 truncate">
                                  {item.title}
                                </span>
                                {item.unread && (
                                  <span className="w-2 h-2 rounded-full bg-rose-500 shrink-0" />
                                )}
                              </div>
                              <p className="text-[11.5px] text-slate-600 line-clamp-2 mt-0.5 leading-snug">
                                {item.subtitle}
                              </p>
                              <div className="flex items-center justify-between gap-2 mt-1">
                                <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-100 text-slate-700">
                                  {item.badgeLabel}
                                </span>
                                <span className="text-[10px] text-slate-400">
                                  {formatNotifTime(item.time)}
                                </span>
                              </div>
                            </div>
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* User Profile & Logout */}
            {currentUser && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onOpenProfile?.()}
                  title="คลิกเพื่อแก้ไขข้อมูลส่วนตัวและรูปโปรไฟล์"
                  className="flex items-center gap-2.5 px-2 py-1 -my-1 rounded-xl hover:bg-slate-100/90 transition-colors text-left group cursor-pointer focus:outline-emerald-500"
                >
                  <div className="relative shrink-0">
                    <div className="w-8 h-8 rounded-full overflow-hidden bg-emerald-100 border border-emerald-300 flex items-center justify-center text-emerald-800 font-bold text-xs shadow-2xs group-hover:border-emerald-500 group-hover:ring-2 group-hover:ring-emerald-200 transition-all">
                      {currentUser.avatar ? (
                        <img
                          src={currentUser.avatar}
                          alt={currentUser.firstNameTh || 'โปรไฟล์'}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span>
                          {(currentUser.firstNameTh?.[0] || currentUser.empId?.[0] || 'U').toUpperCase()}
                        </span>
                      )}
                    </div>
                    <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-white" />
                  </div>

                  <div className="text-right hidden sm:block">
                    <div className="text-xs font-bold text-slate-900 leading-tight group-hover:text-emerald-700 transition-colors">
                      {currentUser.title || ''}{currentUser.firstNameTh || currentUser.empId} {currentUser.lastNameTh || ''}
                    </div>
                    <div className="text-[10.5px] text-slate-500 leading-none mt-1 group-hover:text-slate-700 transition-colors">
                      {currentUser.department || currentUser.position || 'พนักงาน'}
                    </div>
                  </div>
                </button>

                <button
                  onClick={onLogout}
                  title={t('common.logout')}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-rose-700 hover:bg-rose-50 rounded-lg border border-slate-200 hover:border-rose-200 transition-colors cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden md:inline">{t('common.logout')}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
