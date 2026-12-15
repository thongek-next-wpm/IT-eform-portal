import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  User,
  Camera,
  Trash2,
  Save,
  AlertCircle,
  Building2,
  Briefcase,
  ShieldCheck,
  Phone,
  Mail,
  Lock,
} from 'lucide-react';

import { useLanguage } from '../../i18n/LanguageContext';

export default function UserProfileModal({
  isOpen,
  onClose,
  currentUser,
  onSave,
}) {
  const { t, isEn } = useLanguage();
  const [formData, setFormData] = useState({
    title: '',
    firstNameTh: '',
    lastNameTh: '',
    nickname: '',
    firstNameEn: '',
    lastNameEn: '',
    phone: '',
    email: '',
    avatar: '',
  });
  const [previewAvatar, setPreviewAvatar] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (isOpen && currentUser) {
      setFormData({
        title: currentUser.title || 'นาย',
        firstNameTh: currentUser.firstNameTh || '',
        lastNameTh: currentUser.lastNameTh || '',
        nickname: currentUser.nickname || '',
        firstNameEn: currentUser.firstNameEn || '',
        lastNameEn: currentUser.lastNameEn || '',
        phone: currentUser.phone || '',
        email: currentUser.email || '',
        avatar: currentUser.avatar || '',
      });
      setPreviewAvatar(currentUser.avatar || '');
      setErrorMsg('');
      setIsSaving(false);
    }
  }, [isOpen, currentUser]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !currentUser) return null;

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setErrorMsg(t('modals.userProfile.errInvalidImage'));
      return;
    }

    if (file.size > 8 * 1024 * 1024) {
      setErrorMsg(t('modals.userProfile.errFileTooLarge'));
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxDim = 256;
        let { width, height } = img;
        if (width > height) {
          if (width > maxDim) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          }
        } else {
          if (height > maxDim) {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          const compressed = canvas.toDataURL('image/jpeg', 0.82);
          setPreviewAvatar(compressed);
          setFormData((prev) => ({ ...prev, avatar: compressed }));
          setErrorMsg('');
        }
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleRemoveAvatar = () => {
    setPreviewAvatar('');
    setFormData((prev) => ({ ...prev, avatar: '' }));
  };

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.firstNameTh.trim() || !formData.lastNameTh.trim()) {
      setErrorMsg(t('modals.userProfile.errNameRequired'));
      return;
    }

    setIsSaving(true);
    setErrorMsg('');
    try {
      const updated = {
        ...currentUser,
        title: formData.title.trim(),
        firstNameTh: formData.firstNameTh.trim(),
        lastNameTh: formData.lastNameTh.trim(),
        nickname: formData.nickname.trim(),
        firstNameEn: formData.firstNameEn.trim(),
        lastNameEn: formData.lastNameEn.trim(),
        phone: formData.phone.trim(),
        email: formData.email.trim(),
        avatar: formData.avatar || '',
      };
      await onSave?.(updated);
      onClose();
    } catch (err) {
      setErrorMsg(err.message || t('modals.userProfile.errSaveFailed'));
    } finally {
      setIsSaving(false);
    }
  };

  const roleCode = currentUser.role || currentUser.roleCode || '';
  const roleFallback =
    roleCode === 'ADMIN'
      ? t('modals.userProfile.roleFallbacks.ADMIN')
      : roleCode === 'IT_MANAGER'
      ? t('modals.userProfile.roleFallbacks.IT_MANAGER')
      : roleCode === 'IT_HEAD'
      ? t('modals.userProfile.roleFallbacks.IT_HEAD')
      : roleCode === 'IT_OFFICER'
      ? t('modals.userProfile.roleFallbacks.IT_OFFICER')
      : roleCode === 'DEPT_HEAD'
      ? t('modals.userProfile.roleFallbacks.DEPT_HEAD')
      : t('modals.userProfile.roleFallbacks.DEFAULT');
  const roleLabel = isEn
    ? t(`roles.${roleCode}`, roleFallback)
    : currentUser.roleLabel || currentUser.roleNameTh || roleFallback;

  const initials = (formData.firstNameTh?.[0] || currentUser.empId?.[0] || 'U').toUpperCase();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto no-scrollbar animate-in fade-in duration-200">
      <div
        className="relative w-full max-w-xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden my-auto"
        role="dialog"
        aria-modal="true"
        aria-labelledby="user-profile-title"
      >
        {/* Header - Clean White Theme matching Modal Body */}
        <div className="px-5 py-4 bg-white border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-xs">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h2 id="user-profile-title" className="text-base font-bold text-slate-800 leading-tight">
                {t('modals.userProfile.title')}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {t('modals.userProfile.subtitle')}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label={t('modals.userProfile.closeLabel')}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 sm:p-5 space-y-3 max-h-[90vh] overflow-y-auto no-scrollbar">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Avatar Section */}
          <div className="p-4 bg-slate-50/80 rounded-xl border border-slate-200 flex flex-col sm:flex-row items-center gap-4">
            <div className="relative group shrink-0">
              <div className="w-20 h-20 sm:w-22 sm:h-22 rounded-full overflow-hidden bg-emerald-100 border-2 border-emerald-500/40 shadow-sm flex items-center justify-center text-emerald-800 font-bold text-2xl">
                {previewAvatar ? (
                  <img
                    src={previewAvatar}
                    alt={t('modals.userProfile.avatarAlt')}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span>{initials}</span>
                )}
              </div>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                title={t('modals.userProfile.changePhotoTitle')}
                className="absolute bottom-0 right-0 p-1.5 rounded-full bg-emerald-600 text-white hover:bg-emerald-700 shadow-md border-2 border-white transition-transform hover:scale-105 cursor-pointer"
              >
                <Camera className="w-3.5 h-3.5" />
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>

            <div className="flex-1 text-center sm:text-left space-y-1">
              <div className="text-xs font-bold text-slate-700">{t('modals.userProfile.avatarHeading')}</div>
              <p className="text-[11px] text-slate-500">
                {t('modals.userProfile.avatarHint')}
              </p>
              <div className="flex items-center justify-center sm:justify-start gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 transition-colors cursor-pointer"
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>{t('modals.userProfile.choosePhotoBtn')}</span>
                </button>
                {previewAvatar && (
                  <button
                    type="button"
                    onClick={handleRemoveAvatar}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-lg text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-200 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{t('modals.userProfile.removePhotoBtn')}</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Read-Only System Info Strip */}
          <div className="p-3 bg-slate-100/70 rounded-xl border border-slate-200 text-xs grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-slate-600">
            <div>
              <div className="text-[10.5px] text-slate-400 font-medium flex items-center gap-1">
                <Lock className="w-3 h-3 text-slate-400" />
                {t('modals.userProfile.empCodeLabel')}
              </div>
              <div className="font-bold text-slate-800 font-mono mt-0.5">
                {currentUser.empId || currentUser.empCode || '-'}
              </div>
            </div>
            <div>
              <div className="text-[10.5px] text-slate-400 font-medium flex items-center gap-1">
                <Lock className="w-3 h-3 text-slate-400" />
                {t('modals.userProfile.usernameLabel')}
              </div>
              <div className="font-bold text-slate-800 font-mono mt-0.5">
                {currentUser.username || '-'}
              </div>
            </div>
            <div>
              <div className="text-[10.5px] text-slate-400 font-medium flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-emerald-600" />
                {t('modals.userProfile.roleLabel')}
              </div>
              <div className="mt-0.5">
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800">
                  {roleLabel}
                </span>
              </div>
            </div>
            <div className="col-span-2 sm:col-span-3 pt-1 border-t border-slate-200/60 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-600">
              <span className="flex items-center gap-1">
                <Building2 className="w-3 h-3 text-slate-400" />
                {t('modals.userProfile.departmentPrefix')} <strong className="text-slate-800">{currentUser.department || '-'}</strong>
              </span>
              <span className="flex items-center gap-1">
                <Briefcase className="w-3 h-3 text-slate-400" />
                {t('modals.userProfile.positionPrefix')} <strong className="text-slate-800">{currentUser.position || '-'}</strong>
              </span>
            </div>
          </div>

          {/* Form Editable Fields */}
          <div className="space-y-3">
            <div className="text-xs font-bold text-slate-800 border-b border-slate-100 pb-1 flex items-center gap-1.5">
              <span>{t('modals.userProfile.thaiNameSection')}</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
              <div className="sm:col-span-3">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t('modals.userProfile.titleLabel')}
                </label>
                <select
                  value={formData.title}
                  onChange={(e) => handleChange('title', e.target.value)}
                  className="w-full text-xs px-2.5 py-2 rounded-lg border border-slate-300 bg-white focus:outline-emerald-500"
                >
                  <option value="นาย">{t('modals.userProfile.titleMr')}</option>
                  <option value="นาง">{t('modals.userProfile.titleMrs')}</option>
                  <option value="นางสาว">{t('modals.userProfile.titleMiss')}</option>
                </select>
              </div>
              <div className="sm:col-span-5">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t('modals.userProfile.firstNameThLabel')}
                </label>
                <input
                  type="text"
                  required
                  value={formData.firstNameTh}
                  onChange={(e) => handleChange('firstNameTh', e.target.value)}
                  placeholder={t('modals.userProfile.firstNameThPlaceholder')}
                  className="w-full text-xs px-3 py-2 rounded-lg border border-slate-300 focus:outline-emerald-500"
                />
              </div>
              <div className="sm:col-span-4">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t('modals.userProfile.lastNameThLabel')}
                </label>
                <input
                  type="text"
                  required
                  value={formData.lastNameTh}
                  onChange={(e) => handleChange('lastNameTh', e.target.value)}
                  placeholder={t('modals.userProfile.lastNameThPlaceholder')}
                  className="w-full text-xs px-3 py-2 rounded-lg border border-slate-300 focus:outline-emerald-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t('modals.userProfile.nicknameLabel')}
                </label>
                <input
                  type="text"
                  value={formData.nickname}
                  onChange={(e) => handleChange('nickname', e.target.value)}
                  placeholder={t('modals.userProfile.nicknamePlaceholder')}
                  className="w-full text-xs px-3 py-2 rounded-lg border border-slate-300 focus:outline-emerald-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t('modals.userProfile.firstNameEnLabel')}
                </label>
                <input
                  type="text"
                  value={formData.firstNameEn}
                  onChange={(e) => handleChange('firstNameEn', e.target.value)}
                  placeholder={t('modals.userProfile.firstNameEnPlaceholder')}
                  className="w-full text-xs px-3 py-2 rounded-lg border border-slate-300 focus:outline-emerald-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t('modals.userProfile.lastNameEnLabel')}
                </label>
                <input
                  type="text"
                  value={formData.lastNameEn}
                  onChange={(e) => handleChange('lastNameEn', e.target.value)}
                  placeholder={t('modals.userProfile.lastNameEnPlaceholder')}
                  className="w-full text-xs px-3 py-2 rounded-lg border border-slate-300 focus:outline-emerald-500"
                />
              </div>
            </div>

            <div className="text-xs font-bold text-slate-800 border-b border-slate-100 pb-1 pt-2 flex items-center gap-1.5">
              <span>{t('modals.userProfile.contactSection')}</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1">
                  <Phone className="w-3 h-3 text-slate-500" />
                  {t('modals.userProfile.phoneLabel')}
                </label>
                <input
                  type="text"
                  value={formData.phone}
                  onChange={(e) => handleChange('phone', e.target.value)}
                  placeholder={t('modals.userProfile.phonePlaceholder')}
                  className="w-full text-xs px-3 py-2 rounded-lg border border-slate-300 focus:outline-emerald-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1">
                  <Mail className="w-3 h-3 text-slate-500" />
                  {t('modals.userProfile.emailLabel')}
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                  placeholder={t('modals.userProfile.emailPlaceholder')}
                  className="w-full text-xs px-3 py-2 rounded-lg border border-slate-300 focus:outline-emerald-500"
                />
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
            >
              {t('modals.userProfile.cancelBtn')}
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-xs transition-colors cursor-pointer disabled:opacity-60"
            >
              {isSaving ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>{t('modals.userProfile.savingBtn')}</span>
                </>
              ) : (
                <>
                  <Save className="w-3.5 h-3.5" />
                  <span>{t('modals.userProfile.saveBtn')}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
