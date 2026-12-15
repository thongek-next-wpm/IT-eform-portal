import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  X,
  Send,
  MessageSquare,
  Phone,
  User,
  RotateCcw,
  FileText,
  RefreshCw,
  Image as ImageIcon,
} from 'lucide-react';
import { DEPARTMENTS } from '../../data/masterData';
import { fetchGuestMessage, replyGuestMessageApi, sendMessage } from '../../utils/api';
import { useLanguage } from '../../i18n/LanguageContext';

const GUEST_CHAT_STORAGE_KEY = 'imh_guest_chat_session_v1';

const GUEST_CATEGORIES = [
  'ขอสิทธิ์ใช้งานคอมพิวเตอร์ / อีเมล (Account Request)',
  'ขอรีเซ็ตรหัสผ่านใหม่ (Password Reset)',
  'แจ้งปัญหาการเข้าสู่ระบบ (Login Issue)',
  'แจ้งเครื่องคอมพิวเตอร์มีปัญหา / เน็ตเวิร์ก (Hardware / Network)',
  'สอบถามข้อมูลทั่วไปด้านไอที (General IT Inquiry)',
];

const GUEST_CATEGORY_KEY_MAP = {
  'ขอสิทธิ์ใช้งานคอมพิวเตอร์ / อีเมล (Account Request)': 'accountRequest',
  'ขอรีเซ็ตรหัสผ่านใหม่ (Password Reset)': 'passwordReset',
  'แจ้งปัญหาการเข้าสู่ระบบ (Login Issue)': 'loginIssue',
  'แจ้งเครื่องคอมพิวเตอร์มีปัญหา / เน็ตเวิร์ก (Hardware / Network)': 'hardwareNetwork',
  'สอบถามข้อมูลทั่วไปด้านไอที (General IT Inquiry)': 'generalInquiry',
};

function parseReplies(itNote, defaultSender = 'เจ้าหน้าที่ IT', defaultTime = null) {
  if (!itNote || !String(itNote).trim()) return [];
  const raw = String(itNote).trim();
  if (raw.startsWith('[') && raw.endsWith(']')) {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    } catch {
      // fall through
    }
  }
  return [
    {
      id: 'legacy-1',
      text: raw,
      sender: defaultSender || 'เจ้าหน้าที่ IT',
      senderRole: 'IT',
      createdAt: defaultTime || null,
    },
  ];
}

export function loadGuestChatSession() {
  try {
    const raw = localStorage.getItem(GUEST_CHAT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.id && parsed.guestToken) return parsed;
  } catch {
    // ignore storage errors
  }
  return null;
}

function saveGuestChatSession(session) {
  try {
    if (!session) {
      localStorage.removeItem(GUEST_CHAT_STORAGE_KEY);
    } else {
      localStorage.setItem(GUEST_CHAT_STORAGE_KEY, JSON.stringify(session));
    }
  } catch {
    // ignore storage errors
  }
}

export default function GuestHelpdeskChatModal({
  isOpen,
  onClose,
  initialCategory = GUEST_CATEGORIES[0],
  onSendMessage,
  onSessionChange,
  onOpenGuestForm,
}) {
  const { t } = useLanguage();
  const [session, setSession] = useState(() => loadGuestChatSession());
  const [activeChat, setActiveChat] = useState(null);
  const [isLoadingChat, setIsLoadingChat] = useState(false);

  // New inquiry form state
  const [category, setCategory] = useState(initialCategory || GUEST_CATEGORIES[0]);
  const [senderName, setSenderName] = useState('');
  const [empCode, setEmpCode] = useState('');
  const [department, setDepartment] = useState(DEPARTMENTS[0] || 'เทคโนโลยีสารสนเทศ');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isSending, setIsSending] = useState(false);

  // Active thread reply state
  const [replyText, setReplyText] = useState('');
  const [selectedImage, setSelectedImage] = useState(null);
  const [zoomImage, setZoomImage] = useState(null);
  const fileInputRef = useRef(null);
  const chatEndRef = useRef(null);

  const processImageFile = (file) => {
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new window.Image();
      img.onload = () => {
        const maxDim = 1200;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
        setSelectedImage(dataUrl);
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  };

  const handlePaste = (e) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    for (const item of items) {
      if (item.type.startsWith('image/')) {
        const file = item.getAsFile();
        if (file) {
          processImageFile(file);
          e.preventDefault();
          break;
        }
      }
    }
  };

  useEffect(() => {
    if (isOpen && initialCategory && !session) {
      setCategory(initialCategory);
    }
  }, [isOpen, initialCategory, session]);

  const syncGuestChat = useCallback(
    async ({ silent = true } = {}) => {
      if (!session?.id || !session?.guestToken) return;
      if (!silent) setIsLoadingChat(true);
      try {
        const data = await fetchGuestMessage(session.id, session.guestToken);
        setActiveChat(data);
        setErrorMsg('');
      } catch (err) {
        if (err.status === 401 || err.status === 404) {
          saveGuestChatSession(null);
          setSession(null);
          setActiveChat(null);
          onSessionChange?.(null);
        } else if (!silent) {
          setErrorMsg(err.message || t('modals.guestChat.errSyncFailed'));
        }
      } finally {
        if (!silent) setIsLoadingChat(false);
      }
    },
    [session, onSessionChange, t],
  );

  useEffect(() => {
    if (!isOpen || !session?.id || !session?.guestToken) return undefined;
    syncGuestChat({ silent: false });
    const timer = setInterval(() => {
      if (!document.hidden) syncGuestChat({ silent: true });
    }, 3000);
    return () => clearInterval(timer);
  }, [isOpen, session, syncGuestChat]);

  const replies = activeChat
    ? parseReplies(activeChat.itNote, activeChat.resolvedBy || t('modals.guestChat.itStaffFallback'), activeChat.updatedAt)
    : [];

  useEffect(() => {
    if (isOpen && activeChat) {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [isOpen, activeChat?.id, replies.length]);

  if (!isOpen) return null;

  const getCategoryLabel = (cat) => {
    const key = GUEST_CATEGORY_KEY_MAP[cat];
    return key ? t(`modals.guestChat.categories.${key}`, cat) : cat;
  };

  const handleStartChat = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!senderName.trim()) {
      setErrorMsg(t('modals.guestChat.errSenderRequired'));
      return;
    }
    if (!message.trim()) {
      setErrorMsg(t('modals.guestChat.errMessageRequired'));
      return;
    }

    setIsSending(true);
    try {
      const payload = {
        category,
        senderName: senderName.trim(),
        empCode: empCode.trim(),
        department,
        phone: phone.trim(),
        message: message.trim(),
      };
      const created = onSendMessage ? await onSendMessage(payload) : await sendMessage(payload);
      if (created?.id && created?.guestToken) {
        const nextSession = { id: created.id, guestToken: created.guestToken };
        saveGuestChatSession(nextSession);
        setSession(nextSession);
        setActiveChat(created);
        onSessionChange?.(nextSession);
        setMessage('');
      } else {
        setErrorMsg(t('modals.guestChat.errSentWait'));
      }
    } catch (err) {
      setErrorMsg(err.message || t('modals.guestChat.errSendFailed'));
    } finally {
      setIsSending(false);
    }
  };

  const handleSendReply = async (e) => {
    if (e) e.preventDefault();
    const trimmed = replyText.trim();
    if ((!trimmed && !selectedImage) || !session?.id || !session?.guestToken || isSending) return;

    setIsSending(true);
    setErrorMsg('');
    try {
      const updated = await replyGuestMessageApi(session.id, {
        text: trimmed || (selectedImage ? t('modals.guestChat.imageAttachmentText') : ''),
        image: selectedImage,
        guestToken: session.guestToken,
      });
      setActiveChat(updated);
      setReplyText('');
      setSelectedImage(null);
    } catch (err) {
      setErrorMsg(err.message || t('modals.guestChat.errSendFailed'));
    } finally {
      setIsSending(false);
    }
  };

  const handleResetChat = () => {
    saveGuestChatSession(null);
    setSession(null);
    setActiveChat(null);
    setReplyText('');
    setSelectedImage(null);
    setErrorMsg('');
    onSessionChange?.(null);
  };

  const statusMeta = !activeChat
    ? null
    : activeChat.status === 'RESOLVED'
    ? { label: t('modals.guestChat.statusResolved'), cls: 'bg-emerald-100 text-emerald-800 border-emerald-200' }
    : activeChat.status === 'IN_PROGRESS'
    ? { label: t('modals.guestChat.statusInProgress'), cls: 'bg-sky-100 text-sky-800 border-sky-200' }
    : { label: t('modals.guestChat.statusWaiting'), cls: 'bg-amber-100 text-amber-800 border-amber-200' };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white rounded-2xl max-w-2xl sm:max-w-3xl w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-gradient-to-r from-emerald-50 via-teal-50 to-emerald-100 border-b border-emerald-200/80 px-4 py-3 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-white text-emerald-700 border border-emerald-200 shadow-2xs flex items-center justify-center shrink-0">
              <MessageSquare className="w-4.5 h-4.5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-bold leading-tight truncate text-emerald-950">
                {t('modals.guestChat.title')}
              </h3>
              <p className="text-[11px] text-emerald-700 font-medium truncate">
                {t('modals.guestChat.subtitle')}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-emerald-700/70 hover:text-emerald-950 hover:bg-emerald-200/50 transition-colors cursor-pointer shrink-0"
            title={t('modals.guestChat.closeTitle')}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {errorMsg && (
          <div className="mx-4 mt-3 px-3 py-2 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs shrink-0">
            {errorMsg}
          </div>
        )}

        {!session ? (
          /* New Guest Inquiry Form */
          <form onSubmit={handleStartChat} className="p-4 space-y-3 overflow-y-auto flex-1 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                {t('modals.guestChat.categoryLabel')}
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs bg-slate-50 focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
              >
                {GUEST_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {getCategoryLabel(cat)}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  {t('modals.guestChat.senderNameLabel')} <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <User className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                    placeholder={t('modals.guestChat.senderNamePlaceholder')}
                    className="w-full pl-8 pr-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                  />
                </div>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  {t('modals.guestChat.empCodeLabel')}
                </label>
                <input
                  type="text"
                  value={empCode}
                  onChange={(e) => setEmpCode(e.target.value)}
                  placeholder={t('modals.guestChat.empCodePlaceholder')}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-mono focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  {t('modals.guestChat.departmentLabel')}
                </label>
                <select
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs bg-slate-50 focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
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
                  {t('modals.guestChat.phoneLabel')}
                </label>
                <div className="relative">
                  <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder={t('modals.guestChat.phonePlaceholder')}
                    className="w-full pl-8 pr-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                  />
                </div>
              </div>
            </div>

            <div>
              <textarea
                rows={3}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={t('modals.guestChat.messagePlaceholder')}
                className="w-full border border-slate-300 rounded-xl p-2.5 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-hidden leading-relaxed"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-2 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-100 font-semibold cursor-pointer"
              >
                {t('modals.guestChat.closeBtn')}
              </button>
              <button
                type="submit"
                disabled={isSending}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white font-bold shadow-xs cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{isSending ? t('modals.guestChat.sendingBtn') : t('modals.guestChat.startChatBtn')}</span>
              </button>
            </div>
          </form>
        ) : (
          /* Live 2-Way Guest Chat Thread */
          <div className="flex-1 flex flex-col overflow-hidden">
            {/* Ticket Strip */}
            <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2 min-w-0 flex-wrap">
                {statusMeta && (
                  <span className={`text-[10.5px] font-bold px-2 py-0.5 rounded-full border ${statusMeta.cls}`}>
                    {statusMeta.label}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => syncGuestChat({ silent: false })}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold text-slate-600 hover:bg-slate-200/70 cursor-pointer"
                  title={t('modals.guestChat.refreshTitle')}
                >
                  <RefreshCw className={`w-3 h-3 ${isLoadingChat ? 'animate-spin' : ''}`} />
                  <span>{t('modals.guestChat.refreshBtn')}</span>
                </button>
                <button
                  type="button"
                  onClick={handleResetChat}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold text-slate-600 hover:bg-rose-50 hover:text-rose-700 cursor-pointer"
                  title={t('modals.guestChat.newTopicTitle')}
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>{t('modals.guestChat.newTopicBtn')}</span>
                </button>
              </div>
            </div>

            {/* Messages Thread */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-100/70 min-h-[360px]">
              {activeChat ? (
                <>
                  {/* Initial Guest Message (Right) */}
                  <div className="flex flex-col items-end ml-auto max-w-[85%]">
                    <span className="text-[10.5px] text-slate-500 font-semibold mb-1">
                      {activeChat.senderName || t('modals.guestChat.youLabel')} • {t('modals.guestChat.initialMessageTag')}
                    </span>
                    <div className="bg-emerald-600 text-white px-3.5 py-2.5 rounded-2xl rounded-tr-xs text-xs leading-relaxed whitespace-pre-wrap break-words shadow-xs">
                      {activeChat.message}
                    </div>
                  </div>

                  {replies.length === 0 ? (
                    <div className="text-center text-[11.5px] text-slate-500 bg-white border border-dashed border-slate-300 rounded-xl p-3 my-2">
                      {t('modals.guestChat.waitingNotice')}
                    </div>
                  ) : (
                    replies.map((rep, idx) => {
                      const isUser = String(rep.senderRole || 'IT').toUpperCase() === 'USER';
                      const formCode =
                        rep.formCode ||
                        (rep.text && rep.text.match(/\b(IMH-IT-00[1-8])\b/i)?.[1]?.toUpperCase()) ||
                        '';
                      return (
                        <div
                          key={rep.id || idx}
                          className={`flex flex-col max-w-[85%] ${
                            isUser ? 'items-end ml-auto' : 'items-start mr-auto'
                          }`}
                        >
                          <span className="text-[10.5px] text-slate-500 font-semibold mb-1">
                            {rep.sender || (isUser ? activeChat.senderName : t('modals.guestChat.itStaffFallback'))}
                          </span>
                          <div
                            className={`px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed whitespace-pre-wrap break-words shadow-xs ${
                              isUser
                                ? 'bg-emerald-600 text-white rounded-tr-xs'
                                : 'bg-white text-slate-900 border border-slate-200 rounded-tl-xs'
                            }`}
                          >
                            {rep.image && (
                              <img
                                src={rep.image}
                                alt={t('modals.guestChat.attachedImageAlt')}
                                onClick={() => setZoomImage(rep.image)}
                                className="mb-2 max-h-60 max-w-full rounded-xl object-contain cursor-zoom-in border border-black/10 hover:opacity-95 transition-opacity"
                              />
                            )}
                            {rep.text && <div>{rep.text}</div>}
                            {formCode && (
                              <button
                                type="button"
                                onClick={() => {
                                  if (onOpenGuestForm) {
                                    onClose?.();
                                    onOpenGuestForm(formCode, activeChat, session);
                                  }
                                }}
                                className="mt-2 w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 hover:border-sky-300 text-sky-900 text-[11.5px] font-bold transition-colors cursor-pointer text-left"
                              >
                                <span className="inline-flex items-center gap-1.5 min-w-0">
                                  <FileText className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                                  <span className="truncate">
                                    {rep.formTitle || `${t('modals.guestChat.formPrefix')} ${formCode}`}
                                  </span>
                                </span>
                                <span className="px-2 py-0.5 rounded-lg bg-sky-600 text-white text-[10.5px] font-bold shrink-0">
                                  {t('modals.guestChat.openFormBtn')}
                                </span>
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </>
              ) : (
                <div className="text-center text-xs text-slate-500 py-8">
                  {t('modals.guestChat.loadingHistory')}
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Reply Composer */}
            <form onSubmit={handleSendReply} className="p-3 bg-white border-t border-slate-200 shrink-0">
              {selectedImage && (
                <div className="relative inline-block mb-2 group">
                  <img
                    src={selectedImage}
                    alt={t('modals.guestChat.selectedImageAlt')}
                    className="w-20 h-20 object-cover rounded-xl border-2 border-emerald-500 shadow-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setSelectedImage(null)}
                    className="absolute -top-2 -right-2 bg-rose-600 text-white rounded-full p-1 hover:bg-rose-700 shadow-xs cursor-pointer"
                    title={t('modals.guestChat.removeImageTitle')}
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              )}

              <input
                type="file"
                ref={fileInputRef}
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) processImageFile(file);
                  e.target.value = '';
                }}
              />

              <div className="flex items-end gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="p-2.5 rounded-xl border border-slate-300 text-slate-500 hover:text-emerald-700 hover:bg-emerald-50 hover:border-emerald-300 transition-colors cursor-pointer shrink-0"
                  title={t('modals.guestChat.attachImageTitle')}
                >
                  <ImageIcon className="w-4 h-4" />
                </button>
                <textarea
                  rows={2}
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  onPaste={handlePaste}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent?.isComposing) {
                      e.preventDefault();
                      handleSendReply();
                    }
                  }}
                  placeholder={t('modals.guestChat.replyPlaceholder')}
                  className="flex-1 p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-emerald-500 resize-none"
                />
                <button
                  type="submit"
                  disabled={(!replyText.trim() && !selectedImage) || isSending}
                  className="px-3.5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{t('modals.guestChat.sendBtn')}</span>
                </button>
              </div>
              <p className="text-[10.5px] text-slate-400 mt-1.5 flex items-center justify-between">
                <span>{t('modals.guestChat.footerHintLeft')}</span>
                <span className="text-[10px] text-emerald-700/80 hidden sm:inline">{t('modals.guestChat.footerHintRight')}</span>
              </p>
            </form>
          </div>
        )}
      </div>

      {zoomImage && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-60 bg-black/80 flex items-center justify-center p-4 cursor-zoom-out"
          onClick={() => setZoomImage(null)}
        >
          <div className="relative max-w-4xl max-h-[90vh]">
            <img
              src={zoomImage}
              alt={t('modals.guestChat.zoomImageAlt')}
              className="max-w-full max-h-[85vh] rounded-xl object-contain shadow-2xl"
            />
            <button
              type="button"
              onClick={() => setZoomImage(null)}
              className="absolute top-2 right-2 bg-white/20 hover:bg-white/40 text-white p-2 rounded-full cursor-pointer"
              title={t('common.close')}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
