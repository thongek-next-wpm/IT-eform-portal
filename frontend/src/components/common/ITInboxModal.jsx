import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  CheckCircle2,
  Clock,
  AlertCircle,
  Phone,
  Mail,
  User,
  Building,
  ArrowRight,
  FileText,
  Search,
  MessageSquare,
  Check,
  Send,
  Trash2,
  Plus,
  ShieldCheck,
  ChevronRight,
  Sparkles,
} from 'lucide-react';
import { DEPARTMENTS } from '../../data/masterData';
import ConfirmDialog from './ConfirmDialog';

// Authentic LINE Speech Bubble SVG
export const LineIcon = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M19.365 9.864c0-4.043-3.957-7.334-8.82-7.334-4.864 0-8.82 3.291-8.82 7.334 0 3.623 3.14 6.666 7.388 7.218.288.062.68.19.78.436.09.222.059.57.029.794l-.128.77c-.039.236-.182.923.808.503.99-.42 5.34-3.145 7.288-5.385 1.01-1.162 1.485-2.384 1.485-3.336z" />
  </svg>
);

const CATEGORY_COLORS = {
  'แจ้งปัญหาการเข้าสู่ระบบ (Login Issue)': 'bg-rose-50 text-rose-700 border-rose-200',
  'ขอรีเซ็ตรหัสผ่านใหม่ (Password Reset)': 'bg-amber-50 text-amber-700 border-amber-200',
  'ขอสิทธิ์ใช้งานคอมพิวเตอร์ / อีเมล (Account Request)': 'bg-indigo-50 text-indigo-700 border-indigo-200',
  'แจ้งเครื่องคอมพิวเตอร์มีปัญหา / เน็ตเวิร์ก (Hardware / Network)': 'bg-blue-50 text-blue-700 border-blue-200',
  'สอบถามข้อมูลทั่วไปด้านไอที (General IT Inquiry)': 'bg-emerald-50 text-emerald-700 border-emerald-200',
};

const MESSAGE_CATEGORIES = [
  'แจ้งปัญหาการเข้าสู่ระบบ (Login Issue)',
  'ขอรีเซ็ตรหัสผ่านใหม่ (Password Reset)',
  'ขอสิทธิ์ใช้งานคอมพิวเตอร์ / อีเมล (Account Request)',
  'แจ้งเครื่องคอมพิวเตอร์มีปัญหา / เน็ตเวิร์ก (Hardware / Network)',
  'สอบถามข้อมูลทั่วไปด้านไอที (General IT Inquiry)',
];

const CATEGORY_FORM_MAP = {
  'แจ้งปัญหาการเข้าสู่ระบบ (Login Issue)': 'IMH-IT-005',
  'ขอรีเซ็ตรหัสผ่านใหม่ (Password Reset)': 'IMH-IT-005',
  'ขอสิทธิ์ใช้งานคอมพิวเตอร์ / อีเมล (Account Request)': 'IMH-IT-001',
  'แจ้งเครื่องคอมพิวเตอร์มีปัญหา / เน็ตเวิร์ก (Hardware / Network)': 'IMH-IT-002',
};

function parseReplies(itNote, defaultSender = 'ฝ่ายบริหารสารสนเทศ (IT Support)', defaultTime = null) {
  if (!itNote || !String(itNote).trim()) return [];
  const raw = String(itNote).trim();
  if (raw.startsWith('[') && raw.endsWith(']')) {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    } catch (_e) {
      // fallback
    }
  }
  return [
    {
      id: 'legacy-1',
      text: raw,
      sender: defaultSender || 'ฝ่ายบริหารสารสนเทศ (IT Support)',
      createdAt: defaultTime || null,
    },
  ];
}

const QUICK_PRESETS = [
  'รับเรื่องแล้วครับ กำลังเข้าตรวจสอบให้ที่หน้างาน',
  'รีเซ็ตรหัสผ่านเป็น Imh@2569 ให้เรียบร้อยแล้วครับ',
  'ประสานงานช่างไอทีเข้าตรวจสอบระบบเครือข่ายแล้วครับ',
  'ดำเนินการแก้ไขปัญหาและทดสอบการใช้งานเรียบร้อยครับ',
];

export default function ITInboxModal({
  isOpen,
  onClose,
  messages = [],
  onUpdateStatus,
  onDeleteMessage,
  onOpenForm,
  currentUser = null,
  onSendMessage,
}) {
  const [filterTab, setFilterTab] = useState('ALL'); // 'ALL' | 'NEW' | 'IN_PROGRESS' | 'RESOLVED'
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedChatId, setSelectedChatId] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [isComposing, setIsComposing] = useState(false);
  const [deleteMsgId, setDeleteMsgId] = useState(null);
  const [validationMsg, setValidationMsg] = useState(null);

  // New message form states
  const [newCategory, setNewCategory] = useState(MESSAGE_CATEGORIES[0]);
  const [newSenderName, setNewSenderName] = useState('');
  const [newEmpCode, setNewEmpCode] = useState('');
  const [newDepartment, setNewDepartment] = useState(DEPARTMENTS[0] || 'การเงิน');
  const [newPhone, setNewPhone] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newMessage, setNewMessage] = useState('');

  // Sync user info into compose state
  useEffect(() => {
    if (currentUser) {
      setNewSenderName(
        `${currentUser.title || ''} ${currentUser.firstNameTh || ''} ${currentUser.lastNameTh || ''}`.trim() ||
          currentUser.empId
      );
      setNewEmpCode(currentUser.empId || '');
      setNewDepartment(currentUser.department || DEPARTMENTS[0]);
      setNewPhone(currentUser.phone || '');
      setNewEmail(currentUser.email || '');
    }
  }, [currentUser]);

  // Filter messages
  const filteredMessages = messages.filter((msg) => {
    const matchTab =
      filterTab === 'ALL'
        ? true
        : filterTab === 'NEW'
        ? msg.status === 'NEW'
        : filterTab === 'IN_PROGRESS'
        ? msg.status === 'IN_PROGRESS'
        : msg.status === 'RESOLVED';

    const q = searchQuery.toLowerCase().trim();
    const matchSearch =
      !q ||
      msg.senderName?.toLowerCase().includes(q) ||
      msg.empCode?.toLowerCase().includes(q) ||
      msg.department?.toLowerCase().includes(q) ||
      msg.message?.toLowerCase().includes(q) ||
      msg.category?.toLowerCase().includes(q);

    return matchTab && matchSearch;
  });

  // Default active chat
  useEffect(() => {
    if (filteredMessages.length > 0 && !selectedChatId && !isComposing) {
      setSelectedChatId(filteredMessages[0].id);
    }
  }, [filteredMessages, selectedChatId, isComposing]);

  const activeMsg = messages.find((m) => m.id === selectedChatId) || filteredMessages[0] || null;

  const chatScrollEndRef = useRef(null);

  // Parse all reply bubbles for the active chat
  const replies = activeMsg
    ? parseReplies(
        activeMsg.itNote || (activeMsg.status === 'IN_PROGRESS' ? 'เจ้าหน้าที่รับเรื่องและกำลังดำเนินการตรวจสอบ' : ''),
        activeMsg.resolvedBy,
        activeMsg.updatedAt
      )
    : [];

  // Reset reply input when activeMsg changes
  useEffect(() => {
    setReplyText('');
  }, [activeMsg?.id]);

  // Auto scroll to latest message
  useEffect(() => {
    chatScrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeMsg?.id, replies.length]);

  if (!isOpen) return null;

  const newCount = messages.filter((m) => m.status === 'NEW').length;
  const inProgressCount = messages.filter((m) => m.status === 'IN_PROGRESS').length;
  const resolvedCount = messages.filter((m) => m.status === 'RESOLVED').length;

  const handleSetInProgress = (msgId) => {
    const actorName = currentUser
      ? `${currentUser.firstNameTh || currentUser.fullNameTh || currentUser.empId} (ฝ่ายไอที)`
      : 'เจ้าหน้าที่ไอที';
    const currentReplies = parseReplies(activeMsg?.itNote, activeMsg?.resolvedBy, activeMsg?.updatedAt);
    const trimmed = replyText.trim();
    let nextReplies = currentReplies;
    if (trimmed) {
      nextReplies = [
        ...currentReplies,
        {
          id: Date.now(),
          text: trimmed,
          sender: actorName,
          createdAt: new Date().toISOString(),
        },
      ];
    } else if (currentReplies.length === 0) {
      nextReplies = [
        {
          id: Date.now(),
          text: 'เจ้าหน้าที่รับเรื่องและกำลังดำเนินการตรวจสอบ',
          sender: actorName,
          createdAt: new Date().toISOString(),
        },
      ];
    }
    onUpdateStatus(msgId, 'IN_PROGRESS', JSON.stringify(nextReplies), actorName);
    setReplyText('');
  };

  const handleSendReply = () => {
    if (!activeMsg || !replyText.trim()) return;
    const actorName = currentUser
      ? `${currentUser.firstNameTh || currentUser.fullNameTh || currentUser.empId} (ฝ่ายไอที)`
      : 'เจ้าหน้าที่ไอที';
    const currentReplies = parseReplies(activeMsg.itNote, activeMsg.resolvedBy, activeMsg.updatedAt);
    const nextReplies = [
      ...currentReplies,
      {
        id: Date.now(),
        text: replyText.trim(),
        sender: actorName,
        createdAt: new Date().toISOString(),
      },
    ];
    onUpdateStatus(
      activeMsg.id,
      activeMsg.status === 'NEW' ? 'IN_PROGRESS' : activeMsg.status,
      JSON.stringify(nextReplies),
      actorName
    );
    setReplyText('');
  };

  const handleConfirmResolve = (msgId) => {
    const actorName = currentUser
      ? `${currentUser.firstNameTh || currentUser.fullNameTh || currentUser.empId} (ฝ่ายไอที)`
      : 'เจ้าหน้าที่ไอที';
    const currentReplies = parseReplies(activeMsg?.itNote, activeMsg?.resolvedBy, activeMsg?.updatedAt);
    const trimmed = replyText.trim();
    let nextReplies = currentReplies;
    if (trimmed) {
      nextReplies = [
        ...currentReplies,
        {
          id: Date.now(),
          text: trimmed,
          sender: actorName,
          createdAt: new Date().toISOString(),
        },
      ];
    } else if (currentReplies.length === 0) {
      nextReplies = [
        {
          id: Date.now(),
          text: 'ดำเนินการแก้ไขปัญหาและปิดงานเรียบร้อยแล้ว',
          sender: actorName,
          createdAt: new Date().toISOString(),
        },
      ];
    }
    onUpdateStatus(msgId, 'RESOLVED', JSON.stringify(nextReplies), actorName);
    setReplyText('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (activeMsg?.status === 'NEW') {
        handleSetInProgress(activeMsg.id);
      } else {
        handleSendReply();
      }
    }
  };

  const handleSendNewChat = (e) => {
    e.preventDefault();
    if (!newSenderName.trim()) {
      setValidationMsg('กรุณาระบุชื่อผู้ส่ง');
      return;
    }
    if (!newMessage.trim()) {
      setValidationMsg('กรุณาระบุข้อความที่ต้องการติดต่อฝ่ายไอที');
      return;
    }

    if (onSendMessage) {
      onSendMessage({
        category: newCategory,
        senderName: newSenderName.trim(),
        empCode: newEmpCode.trim(),
        department: newDepartment,
        phone: newPhone.trim(),
        email: newEmail.trim(),
        message: newMessage.trim(),
      });
    }

    setNewMessage('');
    setIsComposing(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-900/60 backdrop-blur-xs no-print">
      <div className="bg-white rounded-2xl max-w-5xl w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col h-[90vh] max-h-[850px]">
        {/* LINE Official Messenger Header */}
        <div className="bg-[#06C755] px-4 py-3 text-white flex items-center justify-between shrink-0 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-white text-[#06C755] flex items-center justify-center shadow-xs">
              <LineIcon className="w-5 h-5 fill-[#06C755]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm sm:text-base font-bold leading-tight flex items-center gap-1.5">
                  <span>IMH IT Helpdesk Official</span>
                  <span className="bg-white/20 text-white text-[10px] font-semibold px-2 py-0.5 rounded-full inline-flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3 text-white" />
                    LINE Connect
                  </span>
                </h3>
                {newCount > 0 && (
                  <span className="bg-[#FF334B] text-white text-[10px] font-bold px-2 py-0.5 rounded-full animate-pulse shadow-xs">
                    {newCount} ข้อความใหม่
                  </span>
                )}
              </div>
              <p className="text-[11px] text-white/90 font-medium">
                โรงพยาบาล อินเตอร์เมดฯ | บริการตอบข้อความและรับแจ้งปัญหาไอทีตลอดเวลาทำการ (Online)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsComposing(true)}
              className="inline-flex items-center gap-1.5 bg-white text-[#06C755] hover:bg-emerald-50 px-3 py-1.5 rounded-xl font-bold text-xs shadow-xs transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">ทักแชทใหม่</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-white/80 hover:text-white hover:bg-white/20 transition-colors cursor-pointer"
              title="ปิดหน้าต่างแชท"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* 2-Column LINE Messenger Body */}
        <div className="flex-1 flex overflow-hidden">
          {/* Left Panel: Chat List (LINE Chat Room List) */}
          <div className="w-72 sm:w-80 bg-slate-50 border-r border-slate-200 flex flex-col shrink-0">
            {/* Search Bar */}
            <div className="p-3 border-b border-slate-200 bg-white">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                <input
                  type="text"
                  placeholder="ค้นหาข้อความ, ชื่อ, หรือแผนก..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-100 hover:bg-slate-50 focus:bg-white border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-[#06C755]"
                />
              </div>
            </div>

            {/* Filter Tabs */}
            <div className="px-3 py-2 border-b border-slate-200 bg-slate-50 flex items-center gap-1 overflow-x-auto text-[11px] shrink-0">
              <button
                type="button"
                onClick={() => setFilterTab('ALL')}
                className={`px-2 py-1 rounded-md font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  filterTab === 'ALL'
                    ? 'bg-[#06C755] text-white shadow-2xs'
                    : 'text-slate-600 hover:bg-slate-200/60'
                }`}
              >
                ทั้งหมด ({messages.length})
              </button>
              <button
                type="button"
                onClick={() => setFilterTab('NEW')}
                className={`px-2 py-1 rounded-md font-semibold transition-colors whitespace-nowrap flex items-center gap-1 cursor-pointer ${
                  filterTab === 'NEW'
                    ? 'bg-rose-600 text-white shadow-2xs'
                    : 'text-slate-600 hover:bg-slate-200/60'
                }`}
              >
                <span>รอไอที</span>
                {newCount > 0 && (
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
                )}
              </button>
              <button
                type="button"
                onClick={() => setFilterTab('IN_PROGRESS')}
                className={`px-2 py-1 rounded-md font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  filterTab === 'IN_PROGRESS'
                    ? 'bg-amber-600 text-white shadow-2xs'
                    : 'text-slate-600 hover:bg-slate-200/60'
                }`}
              >
                กำลังทำ ({inProgressCount})
              </button>
              <button
                type="button"
                onClick={() => setFilterTab('RESOLVED')}
                className={`px-2 py-1 rounded-md font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  filterTab === 'RESOLVED'
                    ? 'bg-emerald-700 text-white shadow-2xs'
                    : 'text-slate-600 hover:bg-slate-200/60'
                }`}
              >
                เสร็จ ({resolvedCount})
              </button>
            </div>

            {/* Chat Room Threads List */}
            <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
              {filteredMessages.length === 0 ? (
                <div className="py-12 px-4 text-center text-slate-400">
                  <LineIcon className="w-8 h-8 mx-auto text-slate-300 fill-slate-300 mb-2" />
                  <p className="text-xs font-semibold text-slate-600">ไม่มีข้อความในหมวดนี้</p>
                  <p className="text-[11px] text-slate-400 mt-1">
                    สามารถกดปุ่ม &quot;ทักแชทใหม่&quot; เพื่อส่งข้อความได้
                  </p>
                </div>
              ) : (
                filteredMessages.map((msg) => {
                  const isSelected = !isComposing && activeMsg?.id === msg.id;

                  return (
                    <div
                      key={msg.id}
                      onClick={() => {
                        setSelectedChatId(msg.id);
                        setIsComposing(false);
                      }}
                      className={`p-3 transition-colors cursor-pointer flex items-start gap-2.5 relative ${
                        isSelected
                          ? 'bg-emerald-50/80 border-l-4 border-l-[#06C755]'
                          : 'hover:bg-slate-100/70 bg-white'
                      }`}
                    >
                      {/* Avatar */}
                      <div className="relative shrink-0">
                        <div
                          className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs ${
                            msg.status === 'NEW'
                              ? 'bg-rose-100 text-rose-700 ring-2 ring-rose-300'
                              : msg.status === 'IN_PROGRESS'
                              ? 'bg-amber-100 text-amber-700 ring-1 ring-amber-300'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {msg.senderName?.slice(0, 2) || 'IM'}
                        </div>
                        {msg.status === 'NEW' && (
                          <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-rose-500 ring-2 ring-white" />
                        )}
                      </div>

                      {/* Content */}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1 mb-0.5">
                          <h4 className="text-xs font-bold text-slate-900 truncate">
                            {msg.senderName}
                          </h4>
                          <span className="text-[10px] text-slate-400 shrink-0">
                            {new Date(msg.createdAt).toLocaleTimeString('th-TH', {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        </div>

                        <p className="text-[10.5px] text-slate-500 truncate mb-1">
                          {msg.department || 'ไม่ระบุแผนก'}
                        </p>

                        <p className="text-[11px] text-slate-600 line-clamp-1 leading-snug">
                          {msg.message}
                        </p>

                        {/* Status Badge */}
                        <div className="mt-1.5 flex items-center justify-between gap-1">
                          <span
                            className={`text-[9.5px] font-semibold px-1.5 py-0.2 rounded ${
                              msg.status === 'NEW'
                                ? 'bg-rose-50 text-rose-700 border border-rose-200'
                                : msg.status === 'IN_PROGRESS'
                                ? 'bg-amber-50 text-amber-800 border border-amber-200'
                                : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                            }`}
                          >
                            {msg.status === 'NEW'
                              ? 'รอไอที'
                              : msg.status === 'IN_PROGRESS'
                              ? 'กำลังทำ'
                              : 'เสร็จสิ้น'}
                          </span>
                          <span className="text-[9.5px] text-slate-400 font-mono">
                            {msg.id}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Bottom New Chat Trigger */}
            <div className="p-2.5 border-t border-slate-200 bg-white">
              <button
                type="button"
                onClick={() => setIsComposing(true)}
                className="w-full py-2 bg-emerald-50 hover:bg-emerald-100 text-[#06C755] hover:text-emerald-800 font-bold text-xs rounded-xl border border-emerald-200 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>ทักแชท / ส่งข้อความใหม่</span>
              </button>
            </div>
          </div>

          {/* Right Panel: Active Chat Window or New Chat Form */}
          <div className="flex-1 flex flex-col bg-[#F2F4F7]">
            {isComposing ? (
              /* New Chat Form (LINE Message Style) */
              <div className="flex-1 flex flex-col bg-white overflow-y-auto p-4 sm:p-6">
                <div className="max-w-xl w-full mx-auto space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-xl bg-[#06C755] text-white flex items-center justify-center">
                        <LineIcon className="w-4.5 h-4.5 fill-white" />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-slate-900">
                          ส่งข้อความใหม่ถึงฝ่ายไอที
                        </h4>
                        <p className="text-[11px] text-slate-500">
                          ข้อความจะถูกส่งตรงถึงเจ้าหน้าที่ไอทีเพื่อดำเนินการช่วยเหลือ
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsComposing(false)}
                      className="text-xs text-slate-500 hover:text-slate-800"
                    >
                      ยกเลิก
                    </button>
                  </div>

                  <form onSubmit={handleSendNewChat} className="space-y-3.5 text-xs">
                    {/* Category */}
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">
                        ประเภทเรื่องที่ต้องการติดต่อ <span className="text-rose-500">*</span>
                      </label>
                      <select
                        value={newCategory}
                        onChange={(e) => setNewCategory(e.target.value)}
                        className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:ring-1 focus:ring-[#06C755]"
                      >
                        {MESSAGE_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Sender Info Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">
                          ชื่อผู้ส่ง <span className="text-rose-500">*</span>
                        </label>
                        <input
                          type="text"
                          value={newSenderName}
                          onChange={(e) => setNewSenderName(e.target.value)}
                          placeholder="ชื่อ-นามสกุล ผู้แจ้ง"
                          className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:ring-1 focus:ring-[#06C755]"
                          required
                        />
                      </div>
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">
                          รหัสพนักงาน
                        </label>
                        <input
                          type="text"
                          value={newEmpCode}
                          onChange={(e) => setNewEmpCode(e.target.value)}
                          placeholder="เช่น IMH-5012"
                          className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:ring-1 focus:ring-[#06C755]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">
                          แผนก / ฝ่าย
                        </label>
                        <select
                          value={newDepartment}
                          onChange={(e) => setNewDepartment(e.target.value)}
                          className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:ring-1 focus:ring-[#06C755]"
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
                          เบอร์โทรติดต่อภายใน / มือถือ
                        </label>
                        <input
                          type="text"
                          value={newPhone}
                          onChange={(e) => setNewPhone(e.target.value)}
                          placeholder="เช่น ต่อ 101, 081-xxx-xxxx"
                          className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:ring-1 focus:ring-[#06C755]"
                        />
                      </div>
                    </div>

                    {/* Message Area */}
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">
                        ข้อความที่ต้องการแจ้ง / ปัญหาที่พบ <span className="text-rose-500">*</span>
                      </label>
                      <textarea
                        rows={4}
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        placeholder="อธิบายรายละเอียดปัญหา หรือสิ่งที่ต้องการให้ฝ่ายไอทีช่วยเหลือ..."
                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:ring-1 focus:ring-[#06C755]"
                        required
                      />
                    </div>

                    <div className="pt-2 flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setIsComposing(false)}
                        className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 text-xs font-semibold cursor-pointer"
                      >
                        ยกเลิก
                      </button>
                      <button
                        type="submit"
                        className="px-5 py-2 bg-[#06C755] hover:bg-[#05b34c] text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-xs cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>ส่งข้อความ (LINE Send)</span>
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            ) : activeMsg ? (
              /* Active Chat Conversation View */
              <div className="flex-1 flex flex-col overflow-hidden">
                {/* Active Chat Header */}
                <div className="p-3 sm:px-4 bg-white border-b border-slate-200 flex items-center justify-between gap-3 shrink-0 shadow-2xs">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-9 h-9 rounded-full bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center text-xs shrink-0">
                      {activeMsg.senderName?.slice(0, 2) || 'IM'}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h4 className="font-bold text-xs sm:text-sm text-slate-900 truncate">
                          {activeMsg.senderName}
                        </h4>
                        {activeMsg.empCode && (
                          <span className="font-mono text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.2 rounded border border-slate-200 shrink-0">
                            {activeMsg.empCode}
                          </span>
                        )}
                        <span
                          className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border shrink-0 ${
                            activeMsg.status === 'NEW'
                              ? 'bg-rose-50 text-rose-700 border-rose-200'
                              : activeMsg.status === 'IN_PROGRESS'
                              ? 'bg-amber-50 text-amber-800 border-amber-200'
                              : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          }`}
                        >
                          {activeMsg.status === 'NEW'
                            ? 'มาใหม่ (รอไอที)'
                            : activeMsg.status === 'IN_PROGRESS'
                            ? 'กำลังดำเนินการ'
                            : 'ปิดงานเรียบร้อย'}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 truncate">
                        {activeMsg.department || 'ไม่ระบุแผนก'}
                        {activeMsg.phone && ` • โทร: ${activeMsg.phone}`}
                        {activeMsg.email && ` • อีเมล: ${activeMsg.email}`}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                    {/* Status Action: รับเรื่อง (เมื่อสถานะ NEW) */}
                    {activeMsg.status === 'NEW' && (
                      <button
                        type="button"
                        onClick={() => handleSetInProgress(activeMsg.id)}
                        className="px-2.5 py-1.5 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-lg text-xs flex items-center gap-1 shadow-2xs transition-colors cursor-pointer whitespace-nowrap"
                        title="เปลี่ยนสถานะเป็นกำลังดำเนินการ"
                      >
                        <Clock className="w-3.5 h-3.5" />
                        <span>รับเรื่อง</span>
                      </button>
                    )}

                    {/* Status Action: ปิดงาน (เมื่อยังไม่ RESOLVED) */}
                    {activeMsg.status !== 'RESOLVED' && (
                      <button
                        type="button"
                        onClick={() => handleConfirmResolve(activeMsg.id)}
                        className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-lg text-xs flex items-center gap-1 shadow-2xs transition-colors cursor-pointer whitespace-nowrap"
                        title="บันทึกคำตอบและปิดงาน"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                        <span>ปิดงาน</span>
                      </button>
                    )}

                    {/* Suggested E-Form Launcher */}
                    {CATEGORY_FORM_MAP[activeMsg.category] && onOpenForm && (
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenForm(CATEGORY_FORM_MAP[activeMsg.category], activeMsg);
                        }}
                        className="hidden sm:inline-flex items-center gap-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer"
                        title={`เปิดฟอร์มคำขอ ${CATEGORY_FORM_MAP[activeMsg.category]} ที่เกี่ยวข้อง`}
                      >
                        <FileText className="w-3.5 h-3.5 text-emerald-700" />
                        <span>เปิดฟอร์ม {CATEGORY_FORM_MAP[activeMsg.category]}</span>
                      </button>
                    )}

                    {/* Delete Message Button */}
                    {onDeleteMessage && (
                      <button
                        type="button"
                        onClick={() => setDeleteMsgId(activeMsg.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                        title="ลบข้อความนี้"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Message Scroll Area (LINE Chat Bubbles) */}
                <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
                  {/* Date Divider (LINE Style) */}
                  <div className="flex items-center justify-center">
                    <span className="bg-slate-200/80 text-slate-600 text-[10.5px] font-semibold px-3 py-1 rounded-full shadow-2xs">
                      📅 วันที่ส่งข้อความ:{' '}
                      {new Date(activeMsg.createdAt).toLocaleDateString('th-TH', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </span>
                  </div>

                  {/* 1. User Message (Left - White Bubble) */}
                  <div className="flex items-start gap-2.5 max-w-[90%] sm:max-w-[78%]">
                    <div className="w-8 h-8 rounded-full bg-slate-200 text-slate-700 font-bold flex items-center justify-center text-xs shrink-0 mt-0.5">
                      {activeMsg.senderName?.slice(0, 2) || 'IM'}
                    </div>

                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-bold text-xs text-slate-800">
                          {activeMsg.senderName}
                        </span>
                        <span
                          className={`text-[10px] font-semibold px-2 py-0.2 rounded-full border ${
                            CATEGORY_COLORS[activeMsg.category] ||
                            'bg-slate-100 text-slate-700 border-slate-200'
                          }`}
                        >
                          {activeMsg.category}
                        </span>
                      </div>

                      {/* White Chat Bubble (w-fit hugging content) */}
                      <div>
                        <div className="inline-block bg-white text-slate-900 px-3.5 py-2.5 rounded-2xl rounded-tl-xs shadow-xs border border-slate-200 text-xs sm:text-[13px] leading-relaxed whitespace-pre-wrap break-words max-w-full">
                          {activeMsg.message}
                        </div>
                      </div>

                      <span className="text-[10px] text-slate-400 mt-1 block">
                        {new Date(activeMsg.createdAt).toLocaleTimeString('th-TH', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}{' '}
                        น.
                      </span>
                    </div>
                  </div>

                  {/* 2. IT Officer Response Bubbles (Right - LINE Green Bubbles) */}
                  {replies.map((reply, idx) => (
                    <div
                      key={reply.id || idx}
                      className="flex items-start justify-end gap-2 max-w-[90%] sm:max-w-[78%] ml-auto"
                    >
                      <div className="text-right">
                        <div className="flex items-center justify-end gap-1.5 mb-1">
                          <span className="text-[10px] text-emerald-800 font-bold">
                            {reply.sender || 'ฝ่ายบริหารสารสนเทศ (IT Support)'}
                          </span>
                        </div>

                        {/* LINE Green Bubble (w-fit hugging content) */}
                        <div>
                          <div className="inline-block text-left bg-[#06C755] text-white px-3.5 py-2.5 rounded-2xl rounded-tr-xs shadow-xs text-xs sm:text-[13px] leading-relaxed whitespace-pre-wrap break-words max-w-full">
                            {reply.text}
                          </div>
                        </div>

                        <div className="flex items-center justify-end gap-1.5 text-[10px] text-slate-400 mt-1">
                          <span className="text-[#06C755] font-bold">อ่านแล้ว</span>
                          <span>•</span>
                          <span>
                            {reply.createdAt
                              ? new Date(reply.createdAt).toLocaleTimeString('th-TH', {
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })
                              : new Date().toLocaleTimeString('th-TH', {
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}{' '}
                            น.
                          </span>
                        </div>
                      </div>

                      <div className="w-8 h-8 rounded-full bg-[#06C755] text-white flex items-center justify-center shrink-0 mt-0.5 shadow-xs">
                        <LineIcon className="w-4 h-4 fill-white" />
                      </div>
                    </div>
                  ))}

                  <div ref={chatScrollEndRef} />
                </div>

                {/* Bottom Action & Reply Bar (LINE Style) */}
                <div className="p-2 sm:p-2.5 bg-white border-t border-slate-200 shrink-0 min-w-0 w-full overflow-hidden">
                  {/* Reply Input Box */}
                  <div className="flex items-center gap-2 w-full min-w-0">
                    <textarea
                      rows={1}
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      onKeyDown={handleKeyDown}
                      placeholder="พิมพ์ข้อความตอบกลับ (กด Enter เพื่อส่ง)..."
                      className="flex-1 min-w-0 h-9 py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-[#06C755] resize-none leading-snug"
                    />

                    <button
                      type="button"
                      onClick={handleSendReply}
                      disabled={!replyText.trim()}
                      className="h-9 px-3.5 bg-[#06C755] hover:bg-[#05b34c] disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-2xs transition-colors cursor-pointer shrink-0 whitespace-nowrap"
                      title="ส่งข้อความตอบกลับ (Enter)"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>ส่งข้อความ</span>
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              /* Empty state if no chat selected */
              <div className="flex-1 flex flex-col items-center justify-center p-6 text-center text-slate-400">
                <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-[#06C755] flex items-center justify-center mb-3">
                  <LineIcon className="w-8 h-8 fill-[#06C755]" />
                </div>
                <h4 className="text-sm font-bold text-slate-700">LINE IT Helpdesk</h4>
                <p className="text-xs text-slate-500 max-w-xs mt-1 mb-4">
                  เลือกห้องแชทจากแถบด้านซ้ายเพื่อเปิดดูบทสนทนา หรือเริ่มส่งข้อความใหม่
                </p>
                <button
                  type="button"
                  onClick={() => setIsComposing(true)}
                  className="px-4 py-2 bg-[#06C755] hover:bg-[#05b34c] text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-xs cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>ทักแชทใหม่</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-4 py-2 bg-slate-50 border-t border-slate-200 text-[11px] text-slate-500 flex items-center justify-between shrink-0">
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-[#06C755]" />
            <span>เชื่อมต่อระบบแชทอัตโนมัติ โรงพยาบาล อินเตอร์เมดฯ</span>
          </span>
          <button
            onClick={onClose}
            className="px-3 py-1 bg-white hover:bg-slate-100 text-slate-600 font-semibold rounded-lg border border-slate-200 transition-colors text-xs cursor-pointer"
          >
            ปิดหน้าต่างแชท
          </button>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <ConfirmDialog
        isOpen={Boolean(deleteMsgId)}
        title="ยืนยันการลบข้อความ"
        message="คุณต้องการลบข้อความติดต่อนี้ใช่หรือไม่? เมื่อลบแล้วข้อมูลจะหายไปจากระบบอย่างถาวร"
        type="danger"
        confirmText="ลบข้อความ"
        cancelText="ยกเลิก"
        onConfirm={() => {
          onDeleteMessage(deleteMsgId);
          setDeleteMsgId(null);
        }}
        onCancel={() => setDeleteMsgId(null)}
      />

      {/* Validation Warning Dialog */}
      <ConfirmDialog
        isOpen={Boolean(validationMsg)}
        title="กรุณากรอกข้อมูลให้ครบถ้วน"
        message={validationMsg}
        type="warning"
        confirmText="เข้าใจแล้ว"
        cancelText="ปิด"
        onConfirm={() => setValidationMsg(null)}
        onCancel={() => setValidationMsg(null)}
      />
    </div>
  );
}
