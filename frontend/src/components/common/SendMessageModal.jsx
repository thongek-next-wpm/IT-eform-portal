import React, { useState } from 'react';
import { X, Send, MessageSquare, Phone, User, AlertCircle } from 'lucide-react';
import { DEPARTMENTS } from '../../data/masterData';
import { useLanguage } from '../../i18n/LanguageContext';

const MESSAGE_CATEGORIES = [
  'แจ้งปัญหาการเข้าสู่ระบบ (Login Issue)',
  'ขอรีเซ็ตรหัสผ่านใหม่ (Password Reset)',
  'ขอสิทธิ์ใช้งานคอมพิวเตอร์ / อีเมล (Account Request)',
  'แจ้งเครื่องคอมพิวเตอร์มีปัญหา / เน็ตเวิร์ก (Hardware / Network)',
  'สอบถามข้อมูลทั่วไปด้านไอที (General IT Inquiry)',
];

const CATEGORY_KEY_MAP = {
  'แจ้งปัญหาการเข้าสู่ระบบ (Login Issue)': 'loginIssue',
  'ขอรีเซ็ตรหัสผ่านใหม่ (Password Reset)': 'passwordReset',
  'ขอสิทธิ์ใช้งานคอมพิวเตอร์ / อีเมล (Account Request)': 'accountRequest',
  'แจ้งเครื่องคอมพิวเตอร์มีปัญหา / เน็ตเวิร์ก (Hardware / Network)': 'hardwareNetwork',
  'สอบถามข้อมูลทั่วไปด้านไอที (General IT Inquiry)': 'generalInquiry',
};

export default function SendMessageModal({
  isOpen,
  onClose,
  currentUser = null,
  onSendMessage,
}) {
  const { t } = useLanguage();
  const [category, setCategory] = useState(MESSAGE_CATEGORIES[0]);
  const [senderName, setSenderName] = useState(
    currentUser
      ? `${currentUser.title || ''} ${currentUser.firstNameTh || ''} ${currentUser.lastNameTh || ''}`.trim()
      : ''
  );
  const [empCode, setEmpCode] = useState(currentUser?.empId || '');
  const [department, setDepartment] = useState(currentUser?.department || DEPARTMENTS[0]);
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const email = currentUser?.email || '';
  const [message, setMessage] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const getCategoryLabel = (cat) => {
    const key = CATEGORY_KEY_MAP[cat];
    return key ? t(`modals.sendMessage.categories.${key}`, cat) : cat;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!senderName.trim()) {
      setErrorMsg(t('modals.sendMessage.errSenderRequired'));
      return;
    }
    if (!message.trim()) {
      setErrorMsg(t('modals.sendMessage.errMessageRequired'));
      return;
    }

    const payload = {
      category,
      senderName: senderName.trim(),
      empCode: empCode.trim(),
      department,
      phone: phone.trim(),
      email: email.trim(),
      message: message.trim(),
    };

    onSendMessage(payload);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs no-print">
      <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-slate-900 via-emerald-950 to-slate-900 p-4 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 border border-emerald-400/30 flex items-center justify-center">
              <MessageSquare className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold leading-tight">
                {t('modals.sendMessage.title')}
              </h3>
              <p className="text-[11px] text-slate-300">
                {t('modals.sendMessage.subtitle')}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label={t('modals.sendMessage.closeLabel')}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleSubmit} className="p-4 sm:p-5 space-y-3.5 overflow-y-auto flex-1 text-xs">
          {errorMsg && (
            <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Category */}
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              {t('modals.sendMessage.categoryLabel')} <span className="text-rose-500">*</span>
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full border border-slate-300 rounded-lg p-2 text-xs bg-slate-50 focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
            >
              {MESSAGE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {getCategoryLabel(cat)}
                </option>
              ))}
            </select>
          </div>

          {/* Name & Emp ID */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                {t('modals.sendMessage.senderNameLabel')} <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <User className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                <input
                  type="text"
                  placeholder={t('modals.sendMessage.senderNamePlaceholder')}
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  className="w-full pl-8 pr-2.5 py-1.5 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                {t('modals.sendMessage.empCodeLabel')}
              </label>
              <input
                type="text"
                placeholder={t('modals.sendMessage.empCodePlaceholder')}
                value={empCode}
                onChange={(e) => setEmpCode(e.target.value)}
                className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg text-xs font-mono focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
              />
            </div>
          </div>

          {/* Department & Contact */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                {t('modals.sendMessage.departmentLabel')}
              </label>
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full border border-slate-300 rounded-lg p-1.5 text-xs bg-slate-50 focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
              >
                {DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                {t('modals.sendMessage.phoneLabel')}
              </label>
              <div className="relative">
                <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                <input
                  type="text"
                  placeholder={t('modals.sendMessage.phonePlaceholder')}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full pl-8 pr-2.5 py-1.5 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                />
              </div>
            </div>
          </div>

          {/* Message Content */}
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              {t('modals.sendMessage.messageLabel')} <span className="text-rose-500">*</span>
            </label>
            <textarea
              rows={4}
              placeholder={t('modals.sendMessage.messagePlaceholder')}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full border border-slate-300 rounded-lg p-2.5 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-hidden leading-relaxed"
            />
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1.5 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-100 font-medium transition-colors"
            >
              {t('modals.sendMessage.cancelBtn')}
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold shadow-xs transition-colors"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{t('modals.sendMessage.submitBtn')}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
