import React, { useState } from 'react';
import { X, Send, MessageSquare, Phone, Mail, User, Building, AlertCircle, CheckCircle } from 'lucide-react';
import { DEPARTMENTS } from '../../data/masterData';

const MESSAGE_CATEGORIES = [
  'แจ้งปัญหาการเข้าสู่ระบบ (Login Issue)',
  'ขอรีเซ็ตรหัสผ่านใหม่ (Password Reset)',
  'ขอสิทธิ์ใช้งานคอมพิวเตอร์ / อีเมล (Account Request)',
  'แจ้งเครื่องคอมพิวเตอร์มีปัญหา / เน็ตเวิร์ก (Hardware / Network)',
  'สอบถามข้อมูลทั่วไปด้านไอที (General IT Inquiry)',
];

export default function SendMessageModal({
  isOpen,
  onClose,
  currentUser = null,
  onSendMessage,
}) {
  const [category, setCategory] = useState(MESSAGE_CATEGORIES[0]);
  const [senderName, setSenderName] = useState(
    currentUser
      ? `${currentUser.title || ''} ${currentUser.firstNameTh || ''} ${currentUser.lastNameTh || ''}`.trim()
      : ''
  );
  const [empCode, setEmpCode] = useState(currentUser?.empId || '');
  const [department, setDepartment] = useState(currentUser?.department || DEPARTMENTS[0]);
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [message, setMessage] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!senderName.trim()) {
      setErrorMsg('กรุณาระบุชื่อผู้ส่งข้อความ');
      return;
    }
    if (!message.trim()) {
      setErrorMsg('กรุณากรอกข้อความที่ต้องการติดต่อฝ่ายไอที');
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
                ส่งข้อความถึงฝ่ายไอที (Contact IT Helpdesk)
              </h3>
              <p className="text-[11px] text-slate-300">
                โรงพยาบาล อินเตอร์เมดฯ | แผนกบริหารสารสนเทศ
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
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
              ประเภทเรื่องที่ต้องการติดต่อ <span className="text-rose-500">*</span>
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full border border-slate-300 rounded-lg p-2 text-xs bg-slate-50 focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
            >
              {MESSAGE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Name & Emp ID */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                ชื่อ-นามสกุล ผู้ส่ง <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <User className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                <input
                  type="text"
                  placeholder="เช่น น.ส. ศิริพร บุญมี"
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  className="w-full pl-8 pr-2.5 py-1.5 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                รหัสพนักงาน
              </label>
              <input
                type="text"
                placeholder="เช่น IMH-5012"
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
                แผนก / หน่วยงาน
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
                เบอร์โทรศัพท์ / โทรภายใน
              </label>
              <div className="relative">
                <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                <input
                  type="text"
                  placeholder="เช่น 081-456-7890 หรือ ต่อ 102"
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
              ข้อความ / รายละเอียดที่ต้องการแจ้ง <span className="text-rose-500">*</span>
            </label>
            <textarea
              rows={4}
              placeholder="กรุณาระบุรายละเอียด เช่น ไม่สามารถเข้าสู่ระบบได้ รหัสผ่านหมดอายุ หรือต้องการความช่วยเหลือเรื่อง..."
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
              ยกเลิก
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold shadow-xs transition-colors"
            >
              <Send className="w-3.5 h-3.5" />
              <span>ส่งข้อความถึง IT</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
