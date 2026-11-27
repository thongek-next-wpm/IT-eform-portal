import React, { useState, useEffect, useRef } from "react";
import {
  CheckCircle2,
  Clock,
  AlertCircle,
  Phone,
  Mail,
  User,
  Building,
  ArrowRight,
  ArrowLeft,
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
  RefreshCw,
} from "lucide-react";
import { DEPARTMENTS } from "../data/masterData";
import ConfirmDialog from "../components/common/ConfirmDialog";
import { useLanguage } from "../i18n/LanguageContext";

// Authentic LINE Speech Bubble SVG
export const LineIcon = ({ className = "w-4 h-4" }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M19.365 9.864c0-4.043-3.957-7.334-8.82-7.334-4.864 0-8.82 3.291-8.82 7.334 0 3.623 3.14 6.666 7.388 7.218.288.062.68.19.78.436.09.222.059.57.029.794l-.128.77c-.039.236-.182.923.808.503.99-.42 5.34-3.145 7.288-5.385 1.01-1.162 1.485-2.384 1.485-3.336z" />
  </svg>
);

const CATEGORY_COLORS = {
  "แจ้งปัญหาการเข้าสู่ระบบ (Login Issue)":
    "bg-rose-50 text-rose-700 border-rose-200",
  "ขอรีเซ็ตรหัสผ่านใหม่ (Password Reset)":
    "bg-amber-50 text-amber-700 border-amber-200",
  "ขอสิทธิ์ใช้งานคอมพิวเตอร์ / อีเมล (Account Request)":
    "bg-indigo-50 text-indigo-700 border-indigo-200",
  "แจ้งเครื่องคอมพิวเตอร์มีปัญหา / เน็ตเวิร์ก (Hardware / Network)":
    "bg-blue-50 text-blue-700 border-blue-200",
  "สอบถามข้อมูลทั่วไปด้านไอที (General IT Inquiry)":
    "bg-emerald-50 text-emerald-700 border-emerald-200",
};

const MESSAGE_CATEGORIES = [
  "แจ้งปัญหาการเข้าสู่ระบบ (Login Issue)",
  "ขอรีเซ็ตรหัสผ่านใหม่ (Password Reset)",
  "ขอสิทธิ์ใช้งานคอมพิวเตอร์ / อีเมล (Account Request)",
  "แจ้งเครื่องคอมพิวเตอร์มีปัญหา / เน็ตเวิร์ก (Hardware / Network)",
  "สอบถามข้อมูลทั่วไปด้านไอที (General IT Inquiry)",
];

const CATEGORY_FORM_MAP = {
  "แจ้งปัญหาการเข้าสู่ระบบ (Login Issue)": "IMH-IT-005",
  "ขอรีเซ็ตรหัสผ่านใหม่ (Password Reset)": "IMH-IT-005",
  "ขอสิทธิ์ใช้งานคอมพิวเตอร์ / อีเมล (Account Request)": "IMH-IT-001",
  "แจ้งเครื่องคอมพิวเตอร์มีปัญหา / เน็ตเวิร์ก (Hardware / Network)":
    "IMH-IT-002",
};

function parseReplies(
  itNote,
  defaultSender = "ฝ่ายสารสนเทศ (IT Support)",
  defaultTime = null,
) {
  if (!itNote || !String(itNote).trim()) return [];
  const raw = String(itNote).trim();
  if (raw.startsWith("[") && raw.endsWith("]")) {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    } catch (_e) {
      // not json
    }
  }
  return [
    {
      id: "legacy-1",
      text: raw,
      sender: defaultSender || "ฝ่ายสารสนเทศ (IT Support)",
      createdAt: defaultTime || null,
    },
  ];
}

export default function ITChatPage({
  currentUser = null,
  messages = [],
  isItUser = true,
  onUpdateStatus,
  onReplyMessage,
  onDeleteMessage,
  onOpenForm,
  onSendMessage,
}) {
  const { t, isEn } = useLanguage();
  const [filterTab, setFilterTab] = useState("ALL"); // 'ALL' | 'NEW' | 'IN_PROGRESS' | 'RESOLVED'
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedChatId, setSelectedChatId] = useState(null);
  const [replyText, setReplyText] = useState("");
  const [isComposing, setIsComposing] = useState(false);
  const [deleteMsgId, setDeleteMsgId] = useState(null);
  const [validationMsg, setValidationMsg] = useState(null);
  const [mobileView, setMobileView] = useState("list"); // 'list' | 'detail' | 'compose'

  // New message form states
  const [newCategory, setNewCategory] = useState(MESSAGE_CATEGORIES[0]);
  const [newSenderName, setNewSenderName] = useState("");
  const [newEmpCode, setNewEmpCode] = useState("");
  const [newDepartment, setNewDepartment] = useState(
    DEPARTMENTS[0] || "การเงิน",
  );
  const [newPhone, setNewPhone] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newMessage, setNewMessage] = useState("");

  // Sync user info into compose state
  useEffect(() => {
    if (currentUser) {
      setNewSenderName(
        `${currentUser.title || ""} ${currentUser.firstNameTh || ""} ${currentUser.lastNameTh || ""}`.trim() ||
          currentUser.empId,
      );
      setNewEmpCode(currentUser.empCode || currentUser.empId || "");
      setNewDepartment(currentUser.department || DEPARTMENTS[0]);
      setNewPhone(currentUser.phone || "");
      setNewEmail(currentUser.email || "");
    }
  }, [currentUser]);

  // Filter messages
  const filteredMessages = messages.filter((msg) => {
    const matchTab =
      filterTab === "ALL"
        ? true
        : filterTab === "NEW"
          ? msg.status === "NEW"
          : filterTab === "IN_PROGRESS"
            ? msg.status === "IN_PROGRESS"
            : msg.status === "RESOLVED";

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

  const activeMsg =
    messages.find((m) => m.id === selectedChatId) ||
    filteredMessages[0] ||
    null;

  const chatScrollEndRef = useRef(null);

  // Parse all reply bubbles for the active chat
  const replies = activeMsg
    ? parseReplies(
        activeMsg.itNote ||
          (activeMsg.status === "IN_PROGRESS"
            ? "เจ้าหน้าที่รับเรื่องและกำลังดำเนินการตรวจสอบ"
            : ""),
        activeMsg.resolvedBy,
        activeMsg.updatedAt,
      )
    : [];

  // Reset reply input when activeMsg changes
  useEffect(() => {
    setReplyText("");
  }, [activeMsg?.id]);

  // Auto scroll to latest message when replies change or chat switches
  useEffect(() => {
    chatScrollEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeMsg?.id, replies.length]);

  const newCount = messages.filter((m) => m.status === "NEW").length;
  const inProgressCount = messages.filter(
    (m) => m.status === "IN_PROGRESS",
  ).length;
  const resolvedCount = messages.filter((m) => m.status === "RESOLVED").length;

  const handleSetInProgress = (msgId) => {
    const actorName = currentUser
      ? `${currentUser.firstNameTh || currentUser.fullNameTh || currentUser.empId} (ฝ่ายไอที)`
      : "เจ้าหน้าที่ไอที";
    const currentReplies = parseReplies(
      activeMsg?.itNote,
      activeMsg?.resolvedBy,
      activeMsg?.updatedAt,
    );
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
          text: "เจ้าหน้าที่รับเรื่องและกำลังดำเนินการตรวจสอบ",
          sender: actorName,
          createdAt: new Date().toISOString(),
        },
      ];
    }
    onUpdateStatus(
      msgId,
      "IN_PROGRESS",
      JSON.stringify(nextReplies),
      actorName,
    );
    setReplyText("");
  };

  const handleSendReply = async () => {
    if (!activeMsg || !replyText.trim()) return;
    const textToSend = replyText.trim();
    const actorName = currentUser
      ? `${currentUser.firstNameTh || currentUser.fullNameTh || currentUser.empCode || currentUser.empId}${isItUser ? " (ฝ่ายไอที)" : ""}`
      : isItUser
        ? "เจ้าหน้าที่ไอที"
        : activeMsg.senderName || "ผู้แจ้ง";

    setReplyText("");
    if (onReplyMessage) {
      await onReplyMessage(
        activeMsg.id,
        textToSend,
        actorName,
        isItUser && activeMsg.status === "NEW" ? "IN_PROGRESS" : undefined,
      );
      return;
    }

    const currentReplies = parseReplies(
      activeMsg.itNote,
      activeMsg.resolvedBy,
      activeMsg.updatedAt,
    );
    const nextReplies = [
      ...currentReplies,
      {
        id: Date.now(),
        text: textToSend,
        sender: actorName,
        senderRole: isItUser ? "IT" : "USER",
        createdAt: new Date().toISOString(),
      },
    ];
    onUpdateStatus(
      activeMsg.id,
      activeMsg.status === "NEW" && isItUser ? "IN_PROGRESS" : activeMsg.status,
      JSON.stringify(nextReplies),
      actorName,
    );
  };

  const handleConfirmResolve = (msgId) => {
    const actorName = currentUser
      ? `${currentUser.firstNameTh || currentUser.fullNameTh || currentUser.empId} (ฝ่ายไอที)`
      : "เจ้าหน้าที่ไอที";
    const currentReplies = parseReplies(
      activeMsg?.itNote,
      activeMsg?.resolvedBy,
      activeMsg?.updatedAt,
    );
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
          text: "ดำเนินการแก้ไขปัญหาและปิดงานเรียบร้อยแล้ว",
          sender: actorName,
          createdAt: new Date().toISOString(),
        },
      ];
    }
    onUpdateStatus(msgId, "RESOLVED", JSON.stringify(nextReplies), actorName);
    setReplyText("");
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (isItUser && activeMsg?.status === "NEW") {
        handleSetInProgress(activeMsg.id);
      } else {
        handleSendReply();
      }
    }
  };

  const handleSendNewChat = (e) => {
    e.preventDefault();
    if (!newSenderName.trim()) {
      setValidationMsg("กรุณาระบุชื่อผู้ส่ง");
      return;
    }
    if (!newMessage.trim()) {
      setValidationMsg("กรุณาระบุข้อความที่ต้องการติดต่อฝ่ายไอที");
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

    setNewMessage("");
    setIsComposing(false);
    setMobileView("list");
  };

  return (
    <div className="h-[calc(100dvh-5.5rem)] sm:h-[calc(100vh-6.5rem)] min-h-125 w-full min-w-0 max-w-full bg-white rounded-2xl border border-slate-200 shadow-xs flex flex-col overflow-hidden">
      {/* 2-Column LINE Messenger Workspace */}
      <div className="flex-1 flex overflow-hidden w-full min-w-0">
        {/* Left Panel: LINE Chat Room Threads (w-full md:w-72 lg:w-80) */}
        <div
          className={`${
            mobileView !== "list" ? "hidden md:flex" : "flex"
          } w-full md:w-72 lg:w-80 bg-slate-50 border-r border-slate-200 flex-col shrink-0 min-w-0`}
        >
          {/* Search Box */}
          <div className="p-3 border-b border-slate-200 bg-white">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
              <input
                type="text"
                placeholder="ค้นหาข้อความ, ชื่อ, หรือแผนก..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-100 hover:bg-slate-50 focus:bg-white border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-emerald-500"
              />
            </div>
          </div>

          {/* Filter Status Tabs */}
          <div className="px-3 py-2 border-b border-slate-200 bg-slate-50 flex items-center gap-1 overflow-x-auto text-[11px] shrink-0">
            <button
              type="button"
              onClick={() => setFilterTab("ALL")}
              className={`px-2.5 py-1 rounded-md font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                filterTab === "ALL"
                  ? "bg-emerald-600 text-white shadow-2xs"
                  : "text-slate-600 hover:bg-slate-200/60"
              }`}
            >
              {t('common.all')} ({messages.length})
            </button>
            <button
              type="button"
              onClick={() => setFilterTab("NEW")}
              className={`px-2.5 py-1 rounded-md font-semibold transition-colors whitespace-nowrap flex items-center gap-1 cursor-pointer ${
                filterTab === "NEW"
                  ? "bg-rose-600 text-white shadow-2xs"
                  : "text-slate-600 hover:bg-slate-200/60"
              }`}
            >
              <span>{isEn ? 'Pending IT' : 'รอไอที'}</span>
              {newCount > 0 && (
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
              )}
            </button>
            <button
              type="button"
              onClick={() => setFilterTab("IN_PROGRESS")}
              className={`px-2.5 py-1 rounded-md font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                filterTab === "IN_PROGRESS"
                  ? "bg-amber-600 text-white shadow-2xs"
                  : "text-slate-600 hover:bg-slate-200/60"
              }`}
            >
              {isEn ? `In Progress (${inProgressCount})` : `กำลังทำ (${inProgressCount})`}
            </button>
            <button
              type="button"
              onClick={() => setFilterTab("RESOLVED")}
              className={`px-2.5 py-1 rounded-md font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                filterTab === "RESOLVED"
                  ? "bg-emerald-700 text-white shadow-2xs"
                  : "text-slate-600 hover:bg-slate-200/60"
              }`}
            >
              {isEn ? `Resolved (${resolvedCount})` : `เสร็จ (${resolvedCount})`}
            </button>
          </div>

          {/* Chat List Items */}
          <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
            {filteredMessages.length === 0 ? (
              <div className="py-16 px-4 text-center text-slate-400">
                <LineIcon className="w-10 h-10 mx-auto text-slate-300 fill-slate-300 mb-2" />
                <p className="text-xs font-semibold text-slate-600">
                  {isEn ? 'No messages in this category' : 'ไม่มีข้อความในหมวดนี้'}
                </p>
                <p className="text-[11px] text-slate-400 mt-1">
                  {isEn ? 'Click "New Chat" to send a message anytime.' : 'สามารถกดปุ่ม "ทักแชทใหม่" เพื่อส่งข้อความได้ตลอดเวลา'}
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
                      setMobileView("detail");
                    }}
                    className={`p-3 sm:p-3.5 transition-colors cursor-pointer flex items-start gap-2.5 relative min-w-0 ${
                      isSelected
                        ? "bg-emerald-50/80 border-l-4 border-l-emerald-600"
                        : "hover:bg-slate-100/70 bg-white"
                    }`}
                  >
                    {/* User Avatar Circle */}
                    <div className="relative shrink-0">
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-xs ${
                          msg.status === "NEW"
                            ? "bg-rose-100 text-rose-700 ring-2 ring-rose-300"
                            : msg.status === "IN_PROGRESS"
                              ? "bg-amber-100 text-amber-700 ring-1 ring-amber-300"
                              : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {msg.senderName?.slice(0, 2) || "IM"}
                      </div>
                      {msg.status === "NEW" && (
                        <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-rose-500 ring-2 ring-white" />
                      )}
                    </div>

                    {/* Chat Item Snippet */}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1 mb-0.5">
                        <h4 className="text-xs sm:text-[13px] font-bold text-slate-900 truncate">
                          {msg.senderName}
                        </h4>
                        <span className="text-[10px] text-slate-400 shrink-0">
                          {new Date(msg.createdAt).toLocaleTimeString("th-TH", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </div>

                      <p className="text-[11px] text-slate-500 truncate">
                        {msg.department || "ไม่ระบุแผนก"}
                      </p>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Bottom New Chat Trigger */}
          <div className="p-3 border-t border-slate-200 bg-white">
            <button
              type="button"
              onClick={() => {
                setIsComposing(true);
                setMobileView("compose");
              }}
              className="w-full py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-xs rounded-xl border border-emerald-200 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>ทักแชท / แจ้งปัญหาใหม่</span>
            </button>
          </div>
        </div>

        {/* Right Panel: LINE Chat Conversation Area */}
        <div
          className={`${
            mobileView === "list" && !isComposing ? "hidden md:flex" : "flex"
          } flex-1 min-w-0 flex-col bg-[#F2F4F7] overflow-hidden`}
        >
          {isComposing ? (
            /* New Chat Form */
            <div className="flex-1 flex flex-col bg-white overflow-y-auto p-4 sm:p-8">
              <div className="max-w-xl w-full mx-auto space-y-5">
                <div className="flex items-center justify-between pb-3.5 border-b border-slate-100">
                  <div className="flex items-center gap-2 sm:gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        setIsComposing(false);
                        setMobileView("list");
                      }}
                      className="md:hidden p-1.5 -ml-1 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer shrink-0"
                      aria-label="ย้อนกลับ"
                      title="ย้อนกลับ"
                    >
                      <ArrowLeft className="w-5 h-5 text-slate-700" />
                    </button>
                    <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center shadow-2xs shrink-0">
                      <LineIcon className="w-4.5 h-4.5 fill-white" />
                    </div>
                    <div>
                      <h3 className="text-sm sm:text-base font-bold text-slate-900">
                        เริ่มการสนทนาใหม่ถึงฝ่ายไอที (Chat IThelpdesk)
                      </h3>
                      <p className="text-xs text-slate-500">
                        ข้อความจะถูกส่งตรงถึงเจ้าหน้าที่ไอทีเพื่อเริ่มดำเนินการทันที
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setIsComposing(false);
                      setMobileView("list");
                    }}
                    className="text-xs text-slate-500 hover:text-slate-800"
                  >
                    ยกเลิก
                  </button>
                </div>

                <form
                  onSubmit={handleSendNewChat}
                  className="space-y-4 text-xs"
                >
                  {/* Category */}
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      ประเภทเรื่องที่ต้องการติดต่อ{" "}
                      <span className="text-rose-500">*</span>
                    </label>
                    <select
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value)}
                      className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:ring-1 focus:ring-emerald-500"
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
                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:ring-1 focus:ring-emerald-500"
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
                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:ring-1 focus:ring-emerald-500"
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
                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:ring-1 focus:ring-emerald-500"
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
                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:ring-1 focus:ring-emerald-500"
                      />
                    </div>
                  </div>

                  {/* Message Area */}
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      ข้อความที่ต้องการแจ้ง / ปัญหาที่พบ{" "}
                      <span className="text-rose-500">*</span>
                    </label>
                    <textarea
                      rows={4}
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      placeholder="อธิบายรายละเอียดปัญหา หรือสิ่งที่ต้องการให้ฝ่ายไอทีช่วยเหลือ..."
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:ring-1 focus:ring-emerald-500"
                      required
                    />
                  </div>

                  <div className="pt-2 flex items-center justify-end gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        setIsComposing(false);
                        setMobileView("list");
                      }}
                      className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 text-xs font-semibold cursor-pointer"
                    >
                      ยกเลิก
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-2xs cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>ส่งข้อความ (LINE Send)</span>
                    </button>
                  </div>
                </form>
              </div>
            </div>
          ) : activeMsg ? (
            /* Active Chat Conversation Area */
            <div className="flex-1 min-w-0 flex flex-col overflow-hidden">
              {/* Active Chat Top Bar */}
              <div className="p-2.5 sm:p-3 sm:px-4 bg-white border-b border-slate-200 flex items-center justify-between gap-2 shrink-0 shadow-2xs min-w-0">
                <div className="flex items-center gap-2 sm:gap-2.5 min-w-0 flex-1">
                  {/* Back to Chat List on Mobile (< md) */}
                  <button
                    type="button"
                    onClick={() => setMobileView("list")}
                    className="md:hidden p-1.5 -ml-1 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer shrink-0"
                    aria-label="ย้อนกลับไปหน้ารายชื่อแชท"
                    title="ย้อนกลับไปหน้ารายชื่อแชท"
                  >
                    <ArrowLeft className="w-5 h-5 text-slate-700" />
                  </button>

                  <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center text-xs shrink-0">
                    {activeMsg.senderName?.slice(0, 2) || "IM"}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <h3 className="font-bold text-xs sm:text-sm text-slate-900 truncate">
                        {activeMsg.senderName}
                      </h3>
                      {activeMsg.empCode && (
                        <span className="font-mono text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.2 rounded border border-slate-200 shrink-0">
                          {activeMsg.empCode}
                        </span>
                      )}
                      <span
                        className={`text-[9.5px] font-semibold px-2 py-0.5 rounded-full border shrink-0 ${
                          activeMsg.status === "NEW"
                            ? "bg-rose-50 text-rose-700 border-rose-200"
                            : activeMsg.status === "IN_PROGRESS"
                              ? "bg-amber-50 text-amber-800 border-amber-200"
                              : "bg-emerald-50 text-emerald-800 border-emerald-200"
                        }`}
                      >
                        {activeMsg.status === "NEW"
                          ? "มาใหม่ (รอไอที)"
                          : activeMsg.status === "IN_PROGRESS"
                            ? "กำลังดำเนินการ"
                            : "ปิดงานเรียบร้อย"}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 truncate">
                      {activeMsg.department || "ไม่ระบุแผนก"}
                      {activeMsg.phone && ` • โทร: ${activeMsg.phone}`}
                      {activeMsg.email && ` • อีเมล: ${activeMsg.email}`}
                    </p>
                  </div>
                </div>

                {isItUser && (
                  <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                    {/* Status Action: รับเรื่อง (เมื่อเป็น NEW) */}
                    {activeMsg.status === "NEW" && (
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
                    {activeMsg.status !== "RESOLVED" && (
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
                        onClick={() =>
                          onOpenForm(
                            CATEGORY_FORM_MAP[activeMsg.category],
                            activeMsg,
                          )
                        }
                        className="inline-flex items-center gap-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 px-2 sm:px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer"
                        title={`เปิดฟอร์มคำขอ ${CATEGORY_FORM_MAP[activeMsg.category]} ที่เกี่ยวข้อง`}
                      >
                        <FileText className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                        <span className="hidden sm:inline">เปิดฟอร์ม </span>
                        <span>{CATEGORY_FORM_MAP[activeMsg.category]}</span>
                      </button>
                    )}

                    {/* Delete Message Button */}
                    {onDeleteMessage && (
                      <button
                        type="button"
                        onClick={() => setDeleteMsgId(activeMsg.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-amber-600 hover:bg-amber-50 transition-colors cursor-pointer"
                        title="เก็บถาวรและล้างออกจากหน้าแชท (ไม่ลบข้อมูลในระบบหลังบ้าน)"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Message Scroll Area (LINE Chat Stream) */}
              <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 min-w-0 w-full overflow-x-hidden">
                {/* Date Divider (LINE Style) */}
                <div className="flex items-center justify-center">
                  <span className="bg-slate-200/80 text-slate-600 text-[10.5px] font-semibold px-3 py-1 rounded-full shadow-2xs">
                    📅 วันที่ส่งข้อความ:{" "}
                    {new Date(activeMsg.createdAt).toLocaleDateString("th-TH", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </span>
                </div>

                {/* 1. Initial Inquiry Bubble (Left for IT view, Right for Requester view) */}
                {!isItUser ? (
                  <div className="flex items-start justify-end gap-2.5 max-w-[90%] sm:max-w-[78%] ml-auto min-w-0">
                    <div className="text-right min-w-0 flex-1">
                      <div className="flex items-center justify-end gap-2 mb-1 flex-wrap">
                        <span
                          className={`text-[10px] font-semibold px-2 py-0.2 rounded-full border ${
                            CATEGORY_COLORS[activeMsg.category] ||
                            "bg-slate-100 text-slate-700 border-slate-200"
                          }`}
                        >
                          {activeMsg.category}
                        </span>
                        <span className="font-bold text-xs text-slate-800">
                          {activeMsg.senderName}
                        </span>
                      </div>
                      <div>
                        <div className="inline-block text-left bg-emerald-600 text-white px-3.5 py-2.5 rounded-2xl rounded-tr-xs shadow-xs text-xs sm:text-[13px] leading-relaxed whitespace-pre-wrap break-words max-w-full">
                          {activeMsg.message}
                        </div>
                      </div>
                      <span className="text-[10px] text-slate-400 mt-1 block">
                        {new Date(activeMsg.createdAt).toLocaleTimeString(
                          "th-TH",
                          {
                            hour: "2-digit",
                            minute: "2-digit",
                          },
                        )}{" "}
                        น.
                      </span>
                    </div>
                    <div className="w-9 h-9 rounded-full bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center text-xs shrink-0 mt-0.5">
                      {activeMsg.senderName?.slice(0, 2) || "IM"}
                    </div>
                  </div>
                ) : (
                  <div className="flex items-start gap-2.5 max-w-[90%] sm:max-w-[78%] min-w-0">
                    <div className="w-9 h-9 rounded-full bg-slate-200 text-slate-700 font-bold flex items-center justify-center text-xs shrink-0 mt-0.5">
                      {activeMsg.senderName?.slice(0, 2) || "IM"}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <span className="font-bold text-xs text-slate-800">
                          {activeMsg.senderName}
                        </span>
                        <span
                          className={`text-[10px] font-semibold px-2 py-0.2 rounded-full border ${
                            CATEGORY_COLORS[activeMsg.category] ||
                            "bg-slate-100 text-slate-700 border-slate-200"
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
                        {new Date(activeMsg.createdAt).toLocaleTimeString(
                          "th-TH",
                          {
                            hour: "2-digit",
                            minute: "2-digit",
                          },
                        )}{" "}
                        น.
                      </span>
                    </div>
                  </div>
                )}

                {/* 2. Chat Replies Stream (Supports both IT and User replies) */}
                {replies.map((reply, idx) => {
                  const isUserReply =
                    String(reply.senderRole || "IT").toUpperCase() === "USER";
                  const isRightBubble = isItUser ? !isUserReply : isUserReply;
                  const attachedFormCode =
                    reply.formCode ||
                    (reply.text &&
                      reply.text
                        .match(/\b(IMH-IT-00[1-8])\b/i)?.[1]
                        ?.toUpperCase()) ||
                    "";
                  const timeLabel = reply.createdAt
                    ? new Date(reply.createdAt).toLocaleTimeString("th-TH", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })
                    : "";

                  if (!isRightBubble) {
                    return (
                      <div
                        key={reply.id || idx}
                        className="flex items-start gap-2.5 max-w-[90%] sm:max-w-[78%] min-w-0"
                      >
                        <div className="w-9 h-9 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0 mt-0.5 shadow-xs font-bold text-xs">
                          {isUserReply ? (
                            reply.sender?.slice(0, 2) || "US"
                          ) : (
                            <LineIcon className="w-4.5 h-4.5 fill-white" />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5 mb-1 flex-wrap">
                            <span className="text-[10.5px] text-slate-800 font-bold">
                              {reply.sender ||
                                (isUserReply
                                  ? activeMsg.senderName
                                  : "ฝ่ายสารสนเทศ (IT Support)")}
                            </span>
                          </div>
                          <div>
                            <div className="inline-block bg-white text-slate-900 px-3.5 py-2.5 rounded-2xl rounded-tl-xs shadow-xs border border-slate-200 text-xs sm:text-[13px] leading-relaxed whitespace-pre-wrap break-words max-w-full">
                              <div>{reply.text}</div>
                              {attachedFormCode && onOpenForm && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    onOpenForm(attachedFormCode, activeMsg)
                                  }
                                  className="mt-2 w-full flex items-center justify-between gap-2 bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200 px-2.5 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer"
                                >
                                  <span className="inline-flex items-center gap-1.5 truncate">
                                    <FileText className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                                    <span className="truncate">
                                      {reply.formTitle ||
                                        `แบบฟอร์ม ${attachedFormCode}`}
                                    </span>
                                  </span>
                                  <span className="text-[11px] bg-sky-600 text-white px-2 py-0.5 rounded-lg shrink-0">
                                    เปิดกรอกฟอร์ม
                                  </span>
                                </button>
                              )}
                            </div>
                          </div>
                          {timeLabel && (
                            <span className="text-[10px] text-slate-400 mt-1 block">
                              {timeLabel} น.
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  }

                  return (
                    <div
                      key={reply.id || idx}
                      className="flex items-start justify-end gap-2.5 max-w-[90%] sm:max-w-[78%] ml-auto min-w-0"
                    >
                      <div className="text-right min-w-0 flex-1">
                        <div className="flex items-center justify-end gap-1.5 mb-1 flex-wrap">
                          <span className="text-[10.5px] text-emerald-800 font-bold">
                            {reply.sender || "ฝ่ายสารสนเทศ (IT Support)"}
                          </span>
                        </div>

                        <div>
                          <div className="inline-block text-left bg-emerald-600 text-white px-3.5 py-2.5 rounded-2xl rounded-tr-xs shadow-xs text-xs sm:text-[13px] leading-relaxed whitespace-pre-wrap break-words max-w-full">
                            <div>{reply.text}</div>
                            {attachedFormCode && onOpenForm && (
                              <button
                                type="button"
                                onClick={() =>
                                  onOpenForm(attachedFormCode, activeMsg)
                                }
                                className="mt-2 w-full flex items-center justify-between gap-2 bg-white/15 hover:bg-white/25 text-white border border-white/30 px-2.5 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer"
                              >
                                <span className="inline-flex items-center gap-1.5 truncate">
                                  <FileText className="w-3.5 h-3.5 shrink-0" />
                                  <span className="truncate">
                                    {reply.formTitle ||
                                      `แบบฟอร์ม ${attachedFormCode}`}
                                  </span>
                                </span>
                                <span className="text-[11px] bg-white text-emerald-700 px-2 py-0.5 rounded-lg shrink-0">
                                  เปิดกรอกฟอร์ม
                                </span>
                              </button>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center justify-end gap-1.5 text-[10px] text-slate-400 mt-1">
                          <span className="text-emerald-700 font-bold">
                            ส่งแล้ว
                          </span>
                          {timeLabel && (
                            <>
                              <span>•</span>
                              <span>{timeLabel} น.</span>
                            </>
                          )}
                        </div>
                      </div>

                      <div className="w-9 h-9 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0 mt-0.5 shadow-xs font-bold text-xs">
                        {isUserReply ? (
                          reply.sender?.slice(0, 2) || "US"
                        ) : (
                          <LineIcon className="w-4.5 h-4.5 fill-white" />
                        )}
                      </div>
                    </div>
                  );
                })}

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
                    className="flex-1 min-w-0 h-9 py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-emerald-500 resize-none leading-snug"
                  />

                  <button
                    type="button"
                    onClick={handleSendReply}
                    disabled={!replyText.trim()}
                    className="h-9 px-3.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-2xs transition-colors cursor-pointer shrink-0 whitespace-nowrap"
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
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-slate-400">
              <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-3">
                <LineIcon className="w-8 h-8 fill-emerald-600" />
              </div>
              <h4 className="text-base font-bold text-slate-700">
                IT Helpdesk
              </h4>
              <p className="text-xs text-slate-500 max-w-sm mt-1 mb-4 leading-relaxed">
                เลือกห้องแชทจากแถบด้านซ้ายเพื่อเปิดดูบทสนทนา
                หรือเริ่มส่งข้อความใหม่ถึงเจ้าหน้าที่ไอที
              </p>
              <button
                type="button"
                onClick={() => {
                  setIsComposing(true);
                  setMobileView("compose");
                }}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-xs cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>ทักแชทใหม่</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Archive Confirmation Modal */}
      <ConfirmDialog
        isOpen={Boolean(deleteMsgId)}
        title="ยืนยันเก็บถาวรและเริ่มแชทใหม่"
        message="ห้องแชทนี้จะถูกซ่อนออกจากหน้าแชทปัจจุบันเพื่อเริ่มใหม่ แต่ประวัติข้อความทั้งหมดจะยังคงถูกเก็บถาวรไว้ในระบบหลังบ้าน (ไม่ถูกลบ)"
        type="info"
        confirmText="เก็บถาวรและเริ่มใหม่"
        cancelText="ยกเลิก"
        onConfirm={() => {
          onDeleteMessage(deleteMsgId);
          setDeleteMsgId(null);
          setMobileView("list");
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
