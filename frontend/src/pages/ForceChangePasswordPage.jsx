import React, { useState } from 'react';
import { KeyRound, Lock, Eye, EyeOff, ShieldCheck, LogOut, CheckCircle2, XCircle } from 'lucide-react';
import imhLogo from '../assets/logo.png';
import { HOSPITAL_INFO } from '../data/masterData';
import { changeMyPasswordApi } from '../utils/api';

const DEFAULT_SYSTEM_PASSWORD = 'Imh@2569';

/**
 * หน้าบังคับตั้งรหัสผ่านใหม่ (Force Password Change)
 * แสดงเมื่อบัญชีถูกสร้างใหม่หรือถูกรีเซ็ตรหัสผ่านโดย IT/Admin (mustChangePassword = true)
 * ผู้ใช้ต้องตั้งรหัสผ่านใหม่ของตนเองก่อนจึงจะเข้าใช้งานระบบได้
 */
export default function ForceChangePasswordPage({ currentUser, onPasswordChanged, onLogout }) {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const rules = [
    { ok: newPassword.length >= 6, label: 'อย่างน้อย 6 ตัวอักษร' },
    { ok: newPassword.length > 0 && newPassword !== DEFAULT_SYSTEM_PASSWORD, label: `ห้ามใช้รหัสเริ่มต้นของระบบ (${DEFAULT_SYSTEM_PASSWORD})` },
    { ok: confirmPassword.length > 0 && newPassword === confirmPassword, label: 'ยืนยันรหัสผ่านตรงกัน' },
  ];
  const allValid = rules.every((r) => r.ok);

  const displayName =
    currentUser?.fullNameTh ||
    `${currentUser?.title || ''}${currentUser?.firstNameTh || ''} ${currentUser?.lastNameTh || ''}`.trim() ||
    currentUser?.username ||
    currentUser?.empCode;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!allValid) {
      setErrorMsg('กรุณาตั้งรหัสผ่านให้ตรงตามเงื่อนไขทั้งหมด');
      return;
    }
    setSubmitting(true);
    try {
      const result = await changeMyPasswordApi({ newPassword });
      onPasswordChanged(result.user || null);
    } catch (err) {
      if (currentUser?.isMockPreview) {
        onPasswordChanged({ ...currentUser, mustChangePassword: false });
        return;
      }
      setErrorMsg(err.message || 'ตั้งรหัสผ่านใหม่ไม่สำเร็จ');
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    'w-full pl-9 pr-9 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all bg-white';

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between font-['Sarabun'] antialiased">
      <main className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
          <div className="bg-gradient-to-b from-emerald-50 via-emerald-50/80 to-emerald-100/50 p-6 text-center border-b border-emerald-100">
            <img src={imhLogo} alt="IMH Logo" className="h-12 w-auto object-contain mx-auto mb-3" />
            <div className="w-11 h-11 rounded-full bg-emerald-100 text-emerald-700 mx-auto flex items-center justify-center mb-2">
              <KeyRound className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-bold text-slate-900 leading-tight">ตั้งรหัสผ่านใหม่ก่อนเข้าใช้งาน</h2>
            <p className="text-xs text-emerald-800 font-medium mt-1">
              บัญชีของคุณใช้รหัสผ่านชั่วคราวที่ฝ่าย IT กำหนดให้ กรุณาตั้งรหัสผ่านใหม่ของคุณเอง
            </p>
          </div>

          <div className="p-6 space-y-4">
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-700">
              <div className="font-bold text-slate-900">{displayName}</div>
              <div className="text-slate-500 mt-0.5 font-mono">
                {currentUser?.empCode || currentUser?.empId}
                {currentUser?.username ? ` • ${currentUser.username}` : ''}
              </div>
            </div>

            {errorMsg && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs">{errorMsg}</div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">รหัสผ่านใหม่</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type={showNew ? 'text' : 'password'}
                    autoComplete="new-password"
                    autoFocus
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="ตั้งรหัสผ่านใหม่ของคุณ"
                    className={inputClass}
                  />
                  <button
                    type="button"
                    onClick={() => setShowNew((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">ยืนยันรหัสผ่านใหม่</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type={showConfirm ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="พิมพ์รหัสผ่านใหม่อีกครั้ง"
                    className={inputClass}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <ul className="space-y-1 text-[11px]">
                {rules.map((r) => (
                  <li key={r.label} className={`flex items-center gap-1.5 ${r.ok ? 'text-emerald-700' : 'text-slate-500'}`}>
                    {r.ok ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5 text-slate-300" />}
                    <span>{r.label}</span>
                  </li>
                ))}
              </ul>

              <button
                type="submit"
                disabled={submitting || !allValid}
                className="w-full py-2.5 px-4 rounded-xl font-bold text-xs bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white shadow-xs transition-all flex items-center justify-center gap-2 mt-2 cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>{submitting ? 'กำลังบันทึก...' : 'บันทึกรหัสผ่านใหม่และเข้าสู่ระบบ'}</span>
              </button>

              <button
                type="button"
                onClick={onLogout}
                disabled={submitting}
                className="w-full py-2 px-4 rounded-xl font-semibold text-xs text-slate-600 hover:text-rose-700 hover:bg-rose-50 border border-slate-200 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>ออกจากระบบ</span>
              </button>
            </form>
          </div>
        </div>
      </main>

      <footer className="py-4 text-center text-xs text-slate-500 border-t border-slate-200 bg-white">
        © {HOSPITAL_INFO.year} {HOSPITAL_INFO.organization}. สงวนลิขสิทธิ์ทั้งหมด
      </footer>
    </div>
  );
}
