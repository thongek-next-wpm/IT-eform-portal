import React, { useState, useEffect, useRef } from "react";
import { HOSPITAL_INFO } from "../data/masterData";
import { fetchMasterBootstrap, loginWithBackend } from "../utils/authApi";
import GuestHelpdeskChatModal, { loadGuestChatSession } from "../components/common/GuestHelpdeskChatModal";
import BrandMark from "../components/common/BrandMark";
import LanguageToggle from "../components/common/LanguageToggle";
import { useLanguage } from "../i18n/LanguageContext";
import { Lock, User, Eye, EyeOff, LogIn, MessageSquare } from "lucide-react";
import ConfirmDialog from "../components/common/ConfirmDialog";

export default function LoginPage({
  onLogin,
  onSendMessage,
  onOpenGuestForm,
  reopenGuestChatKey = 0,
}) {
  const { t, isEn } = useLanguage();
  const [identifierInput, setIdentifierInput] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGuestChatOpen, setIsGuestChatOpen] = useState(false);
  const [guestChatCategory, setGuestChatCategory] = useState(
    "ขอสิทธิ์ใช้งานคอมพิวเตอร์ / อีเมล (Account Request)",
  );
  const [guestSession, setGuestSession] = useState(() => loadGuestChatSession());
  const passwordInputRef = useRef(null);

  useEffect(() => {
    if (reopenGuestChatKey > 0) {
      setGuestSession(loadGuestChatSession());
      setIsGuestChatOpen(true);
    }
  }, [reopenGuestChatKey]);

  useEffect(() => {
    let active = true;
    fetchMasterBootstrap().catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    const identifier = identifierInput.trim();
    if (!identifier) {
      setErrorMsg("กรุณากรอกรหัสพนักงาน หรือ ชื่อผู้ใช้ (User)");
      return;
    }

    if (!password) {
      setErrorMsg("กรุณากรอกรหัสผ่าน");
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await loginWithBackend({ identifier, password });
      onLogin(result.user);
    } catch (err) {
      setErrorMsg(
        err.message || "รหัสพนักงาน ชื่อผู้ใช้ หรือรหัสผ่านไม่ถูกต้อง",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between font-['Sarabun'] antialiased">
      {/* Main Login Area */}
      <main className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
          {/* Card Header */}
          <div className="relative bg-gradient-to-b from-emerald-50 via-emerald-50/80 to-emerald-100/50 p-6 text-center border-b border-emerald-100">
            <div className="absolute top-3 right-3">
              <LanguageToggle />
            </div>
            <BrandMark size="lg" className="mx-auto mb-3" />
            <h2 className="text-lg font-bold text-slate-900 leading-tight">
              {t("auth.loginTitle")}
            </h2>
            <p className="text-xs text-emerald-800 font-medium mt-1">
              {t("auth.loginSubtitle")}
            </p>
          </div>

          <div className="p-6 space-y-4">
            {errorMsg && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs">
                {errorMsg}
              </div>
            )}

            {/* Login Form */}
            <form onSubmit={handleFormSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t("auth.identifierLabel")}
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={identifierInput}
                    onChange={(e) => setIdentifierInput(e.target.value)}
                    placeholder={t("auth.identifierPlaceholder")}
                    className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all bg-white"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-semibold text-slate-700">
                    {t("auth.passwordLabel")}
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowForgotModal(true)}
                    className="text-[11px] text-emerald-700 hover:underline cursor-pointer"
                  >
                    {t("auth.forgotPassword")}
                  </button>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    ref={passwordInputRef}
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={t("auth.passwordPlaceholder")}
                    className="w-full pl-9 pr-9 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all bg-white"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-slate-600">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="rounded text-emerald-600 focus:ring-emerald-500 w-3.5 h-3.5"
                  />
                  <span>{isEn ? "Remember session" : "จดจำการเข้าสู่ระบบ"}</span>
                </label>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-2.5 px-4 rounded-xl font-bold text-xs bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white shadow-xs hover:shadow transition-all flex items-center justify-center gap-2 mt-2 cursor-pointer"
              >
                <LogIn className="w-4 h-4" />
                <span>
                  {isSubmitting ? t("auth.loggingIn") : t("auth.loginBtn")}
                </span>
              </button>
            </form>

            {/* Guest Helpdesk Chat Trigger for Users Without an Account */}
            <div className="pt-3 border-t border-slate-100 text-center space-y-2">
              <p className="text-[11.5px] text-slate-500">
                {isEn
                  ? "Don't have an account or unable to sign in?"
                  : "ยังไม่มี User เข้าใช้งาน หรือเข้าสู่ระบบไม่ได้?"}
              </p>
              <button
                type="button"
                onClick={() => {
                  setGuestChatCategory("ขอสิทธิ์ใช้งานคอมพิวเตอร์ / อีเมล (Account Request)");
                  setIsGuestChatOpen(true);
                }}
                className="w-full py-2 px-3 rounded-xl border border-emerald-200 bg-emerald-50/70 hover:bg-emerald-100/80 text-emerald-800 font-semibold text-xs inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <MessageSquare className="w-4 h-4 text-emerald-600" />
                <span>
                  {guestSession
                    ? isEn
                      ? "Open IT Chat (Active session)"
                      : "เปิดแชทฝ่าย IT (มีห้องสนทนาค้างอยู่)"
                    : t("auth.guestChatBtn")}
                </span>
              </button>
            </div>
          </div>
        </div>
      </main>

      <GuestHelpdeskChatModal
        isOpen={isGuestChatOpen}
        onClose={() => setIsGuestChatOpen(false)}
        initialCategory={guestChatCategory}
        onSendMessage={onSendMessage}
        onSessionChange={setGuestSession}
        onOpenGuestForm={onOpenGuestForm}
      />

      {/* Footer */}
      <footer className="py-4 text-center text-xs text-slate-500 border-t border-slate-200 bg-white">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p>
            © {HOSPITAL_INFO.year} {HOSPITAL_INFO.organization || HOSPITAL_INFO.departmentIt}.
            สงวนลิขสิทธิ์ทั้งหมด
          </p>
          <div className="flex items-center gap-4 text-[11px] text-slate-500">
            <span>IT E-Service Portal</span>
          </div>
        </div>
      </footer>

      {/* Forgot Password Modal */}
      <ConfirmDialog
        isOpen={showForgotModal}
        title="ติดต่อรีเซ็ตรหัสผ่าน"
        message="หากท่านลืมรหัสผ่าน กรุณาติดต่อเจ้าหน้าที่ฝ่ายไอที (IT Helpdesk) เบอร์ต่อภายใน 101, 102 หรือยื่นแบบฟอร์มขอรีเซ็ตรหัสผ่าน (IMH-IT-005) ผ่านหัวหน้าแผนกของท่าน"
        type="info"
        confirmText="รับทราบ"
        cancelText="ปิด"
        onConfirm={() => setShowForgotModal(false)}
        onCancel={() => setShowForgotModal(false)}
      />
    </div>
  );
}
