import React, {
  Suspense,
  lazy,
  useState,
  useEffect,
  useCallback,
  useRef,
  useMemo,
} from "react";
import { X, ArrowLeft, FileText } from "lucide-react";
import Navbar from "./components/layout/Navbar";
import Sidebar from "./components/layout/Sidebar";
const DashboardPage = lazy(() => import("./pages/DashboardPage"));
const ServiceCatalogPage = lazy(() => import("./pages/ServiceCatalogPage"));
const FormDetailPage = lazy(() => import("./pages/FormDetailPage"));
const PermissionsPage = lazy(() => import("./pages/PermissionsPage"));
const AdminShowcasePage = lazy(() => import("./pages/AdminShowcasePage"));
const AuditTrackerPage = lazy(() => import("./pages/AuditTrackerPage"));
const RoutineLogsPage = lazy(() => import("./pages/RoutineLogsPage"));
const ITChatPage = lazy(() => import("./pages/ITChatPage"));
const ApprovalsPage = lazy(() => import("./pages/ApprovalsPage"));
const LoginPage = lazy(() => import("./pages/LoginPage"));
const ForceChangePasswordPage = lazy(() => import("./pages/ForceChangePasswordPage"));
const SendMessageModal = lazy(() => import("./components/common/SendMessageModal"));
const UserProfileModal = lazy(() => import("./components/common/UserProfileModal"));
import {
  isApproverRole,
  isExecutiveOrAdminRole,
  canManageUsersRole,
  isItDepartmentUser,
  isSameDepartment,
  hasPendingDeptHeadStep,
  getPendingApprovalRequests,
  filterRequestsForUser,
  refreshMasterData,
} from "./data/masterData";
import {
  fetchMasterBootstrap,
  fetchCurrentUser,
  logoutFromBackend,
} from "./utils/authApi";
import {
  fetchRequests,
  saveDraftRequest,
  submitRequest,
  approveRequest,
  rejectRequest,
  fetchMessages,
  fetchMyMessages,
  sendMessage,
  updateMessageStatusApi,
  replyToMessageApi,
  replyGuestMessageApi,
  deleteMessageApi,
  logoutApi,
  fetchEmployeesApi,
  updateEmployeeApi,
  isApiOffline,
  subscribeApiStatus,
} from "./utils/api";
import {
  getStoredRequests,
  getCurrentUser,
  setCurrentUser,
  getStoredMessages,
} from "./utils/storage";

const getInitialUrlState = () => {
  try {
    const params = new URLSearchParams(window.location.search);
    const tabParam = params.get("tab");
    const formParam = params.get("form")?.trim().toUpperCase();
    const reqParam = params.get("req")?.trim().toUpperCase();

    if (reqParam) {
      return { tab: "form_detail", reqId: reqParam, formCode: null };
    }
    if (formParam && /^IMH-IT-00[1-8]$/.test(formParam)) {
      return { tab: "form_detail", reqId: null, formCode: formParam };
    }
    if (
      tabParam &&
      [
        "dashboard",
        "catalog",
        "inbox",
        "approvals",
        "permissions",
        "admin_showcase",
        "audit_tracker",
        "routine_logs",
      ].includes(tabParam)
    ) {
      return { tab: tabParam, reqId: null, formCode: null };
    }
  } catch {}
  return { tab: "dashboard", reqId: null, formCode: null };
};

const PageLoader = () => (
  <div className="flex-1 flex items-center justify-center p-12 text-slate-500 text-sm gap-2.5">
    <div className="w-5 h-5 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin" />
    <span>Loading...</span>
  </div>
);

export default function App() {
  const [currentUser, setCurrentUserState] = useState(getCurrentUser());
  const [isMessageModalOpen, setIsMessageModalOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const initialUrlState = useMemo(() => getInitialUrlState(), []);
  const [activeTab, setActiveTab] = useState(() => initialUrlState.tab);
  const activeRole = currentUser?.roleCode || currentUser?.role || "REQUESTER";
  const upperRole = String(activeRole).trim().toUpperCase();
  const canUseItTools = isItDepartmentUser(currentUser);
  const canManageUsers = Array.isArray(currentUser?.permissions)
    ? currentUser.permissions.includes("manage_users")
    : canManageUsersRole(activeRole);
  const canApproveRequests = isApproverRole(activeRole);
  const canViewAdminShowcase = [
    "ADMIN",
    "IT_MANAGER",
    "IT_HEAD",
    "IT_OFFICER",
    "EXECUTIVE",
    "AUDIT",
  ].includes(upperRole);
  const canViewAuditTracker = [
    "AUDIT",
    "IT_OFFICER",
    "IT_HEAD",
    "IT_MANAGER",
    "EXECUTIVE",
    "ADMIN",
  ].includes(upperRole);
  const [requests, setRequests] = useState([]);
  const [messages, setMessages] = useState([]);
  const [hrEmployees, setHrEmployees] = useState([]);
  const [selectedRequestId, setSelectedRequestId] = useState(
    () => initialUrlState.reqId,
  );
  const [selectedFormCode, setSelectedFormCode] = useState(
    () => initialUrlState.formCode,
  );
  const [toastMessage, setToastMessage] = useState(null);
  const [toastType, setToastType] = useState("success");
  const [apiOffline, setApiOffline] = useState(isApiOffline());
  const [guestFormContext, setGuestFormContext] = useState(() =>
    !getCurrentUser() && initialUrlState.formCode
      ? {
          formCode: initialUrlState.formCode,
          initialFormData: {},
          messageId: null,
          guestToken: null,
        }
      : null,
  );
  const [reopenGuestChatKey, setReopenGuestChatKey] = useState(0);

  const syncUrl = useCallback((tab, reqId = null, formCode = null) => {
    try {
      const url = new URL(window.location.href);
      url.searchParams.delete("tab");
      url.searchParams.delete("req");
      url.searchParams.delete("form");

      if (reqId) {
        url.searchParams.set("req", reqId);
      } else if (formCode) {
        url.searchParams.set("form", formCode);
      } else if (tab && tab !== "dashboard") {
        url.searchParams.set("tab", tab);
      }

      if (url.search !== window.location.search) {
        window.history.pushState({ tab, reqId, formCode }, "", url.toString());
      }
    } catch {}
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      const state = getInitialUrlState();
      setActiveTab(state.tab);
      setSelectedRequestId(state.reqId);
      setSelectedFormCode(state.formCode);
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);
  const [seenNotifKeys, setSeenNotifKeys] = useState(() => {
    try {
      const u = getCurrentUser();
      const key = `imh_fe_seen_notifs_v1_${u?.empCode || u?.empId || "guest"}`;
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  const prevSnapshotRef = useRef({
    ready: false,
    statuses: {},
    msgIds: new Set(),
  });

  useEffect(() => {
    try {
      const key = `imh_fe_seen_notifs_v1_${currentUser?.empCode || currentUser?.empId || "guest"}`;
      const raw = localStorage.getItem(key);
      setSeenNotifKeys(raw ? JSON.parse(raw) : {});
    } catch {
      setSeenNotifKeys({});
    }
    prevSnapshotRef.current = { ready: false, statuses: {}, msgIds: new Set() };
  }, [currentUser?.empCode, currentUser?.empId]);

  const persistSeenNotifs = useCallback(
    (nextMap) => {
      try {
        const key = `imh_fe_seen_notifs_v1_${currentUser?.empCode || currentUser?.empId || "guest"}`;
        localStorage.setItem(key, JSON.stringify(nextMap));
      } catch {}
    },
    [currentUser?.empCode, currentUser?.empId],
  );

  const reloadData = useCallback(async (userOverride = null) => {
    const activeUser = userOverride || getCurrentUser();
    if (!activeUser) {
      setRequests([]);
      setMessages([]);
      setHrEmployees([]);
      return;
    }
    const allowIt = isItDepartmentUser(activeUser);
    const allowManageUsers = Array.isArray(activeUser?.permissions)
      ? activeUser.permissions.includes("manage_users")
      : canManageUsersRole(activeUser?.roleCode || activeUser?.role);
    try {
      const [reqs, msgs, emps] = await Promise.all([
        fetchRequests(),
        allowIt ? fetchMessages() : fetchMyMessages(),
        allowManageUsers
          ? fetchEmployeesApi().catch(() => [])
          : Promise.resolve([]),
      ]);
      setRequests(reqs);
      setMessages(msgs);
      setHrEmployees(Array.isArray(emps) ? emps : []);
    } catch {
      setRequests(getStoredRequests());
      setMessages(allowIt ? getStoredMessages() : []);
    }
  }, []);

  useEffect(() => {
    setRequests(getStoredRequests());
    setMessages(
      isItDepartmentUser(getCurrentUser()) ? getStoredMessages() : [],
    );

    let active = true;
    (async () => {
      const [bootstrap, meRes] = await Promise.all([
        fetchMasterBootstrap(),
        fetchCurrentUser(),
        refreshMasterData(),
      ]);
      if (!active) return;

      if (meRes.user) {
        const stored = getCurrentUser();
        const mergedUser = {
          ...meRes.user,
          avatar: stored?.avatar || meRes.user.avatar || "",
        };
        setCurrentUserState(mergedUser);
        setCurrentUser(mergedUser);
        reloadData(mergedUser);
      } else if (
        bootstrap &&
        getCurrentUser() &&
        (meRes.status === 401 || meRes.status === 403)
      ) {
        setCurrentUser(null);
        setCurrentUserState(null);
      }
    })();

    return () => {
      active = false;
    };
  }, [reloadData]);

  useEffect(() => {
    reloadData();
  }, [reloadData]);

  useEffect(() => subscribeApiStatus(setApiOffline), []);

  const toastTimerRef = useRef(null);

  const showToast = (msg, type = "success") => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToastMessage(msg);
    setToastType(type);
    toastTimerRef.current = setTimeout(
      () => {
        setToastMessage(null);
        toastTimerRef.current = null;
      },
      type === "error" ? 6000 : 3500,
    );
  };

  const closeToast = () => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToastMessage(null);
  };

  useEffect(() => {
    if (!currentUser) return undefined;
    const poll = () => {
      if (!document.hidden) reloadData();
    };
    // Smart polling: every 45s during idle, immediate on tab focus / visibilitychange
    const timer = setInterval(poll, 45000);
    window.addEventListener("focus", poll);
    document.addEventListener("visibilitychange", poll);
    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", poll);
      document.removeEventListener("visibilitychange", poll);
    };
  }, [currentUser, reloadData]);

  useEffect(() => {
    if (!currentUser) return;
    const nextStatuses = {};
    const nextMsgIds = new Set();
    const nextMsgNotes = {};
    const myEmpCode = String(
      currentUser.empCode || currentUser.empId || "",
    ).trim();
    const myDept = String(currentUser.department || "").trim();
    const allowIt = isItDepartmentUser(currentUser);
    const isExec = isExecutiveOrAdminRole(activeRole);
    const isHead = activeRole === "DEPT_HEAD" || activeRole === "IT_HEAD";

    const statusLabels = {
      PENDING_HEAD: "รอหัวหน้าอนุมัติ",
      PENDING_IT: "รอฝ่าย IT ดำเนินการ",
      IN_PROGRESS: "กำลังดำเนินการ",
      COMPLETED: "เสร็จสมบูรณ์แล้ว",
      REJECTED: "ไม่อนุมัติ",
    };

    const announcements = [];
    for (const r of requests) {
      nextStatuses[r.id] = r.status;
      if (prevSnapshotRef.current.ready) {
        const oldStatus = prevSnapshotRef.current.statuses[r.id];
        const isMineOrDept =
          (myEmpCode &&
            (r.requesterEmpCode === myEmpCode ||
              r.requesterEmpId === myEmpCode)) ||
          (myDept && r.department === myDept);
        const isActionableForMe =
          (allowIt &&
            (r.status === "PENDING_IT" || r.status === "IN_PROGRESS")) ||
          (isHead &&
            (r.status === "PENDING_HEAD" || hasPendingDeptHeadStep(r))) ||
          (isExec && (r.status === "IN_PROGRESS" || r.status === "PENDING_IT"));

        if (
          oldStatus !== r.status &&
          r.status !== "DRAFT" &&
          (isMineOrDept || isActionableForMe)
        ) {
          announcements.push(
            `คำขอ ${r.formCode} (${r.id}): ${statusLabels[r.status] || r.status}`,
          );
        }
      }
    }

    for (const m of messages) {
      nextMsgIds.add(m.id);
      nextMsgNotes[m.id] = m.itNote || "";
      if (prevSnapshotRef.current.ready) {
        if (
          allowIt &&
          m.status === "NEW" &&
          !prevSnapshotRef.current.msgIds.has(m.id)
        ) {
          announcements.push(
            `ข้อความใหม่จาก ${m.senderName || "ผู้ติดต่อ"} (${m.category || "IT Helpdesk"})`,
          );
        } else if (
          !allowIt &&
          m.itNote &&
          prevSnapshotRef.current.msgNotes &&
          prevSnapshotRef.current.msgNotes[m.id] !== undefined &&
          prevSnapshotRef.current.msgNotes[m.id] !== m.itNote
        ) {
          announcements.push(
            `ฝ่าย IT ตอบกลับแชท (${m.category || "IT Helpdesk"})`,
          );
        }
      }
    }

    if (prevSnapshotRef.current.ready && announcements.length > 0) {
      showToast(announcements[0]);
    }
    prevSnapshotRef.current = {
      ready: true,
      statuses: nextStatuses,
      msgIds: nextMsgIds,
      msgNotes: nextMsgNotes,
    };
  }, [requests, messages, currentUser, activeRole]);

  const notifications = useMemo(() => {
    if (!currentUser) return [];
    const list = [];
    const allowIt = isItDepartmentUser(currentUser);
    const isExec = isExecutiveOrAdminRole(activeRole);
    const myEmpCode = String(
      currentUser.empCode || currentUser.empId || "",
    ).trim();
    const myDept = String(currentUser.department || "").trim();

    const statusBadgeText = {
      PENDING_HEAD: "รอหัวหน้าอนุมัติ",
      PENDING_IT: "รอฝ่าย IT ดำเนินการ",
      IN_PROGRESS: "กำลังดำเนินการ",
      COMPLETED: "เสร็จสมบูรณ์",
      REJECTED: "ไม่อนุมัติ",
    };

    for (const r of requests) {
      if (r.status === "DRAFT") continue;
      const isMineOrDept =
        (myEmpCode &&
          (r.requesterEmpCode === myEmpCode ||
            r.requesterEmpId === myEmpCode)) ||
        (myDept && r.department === myDept);
      const needsMyReview =
        (allowIt &&
          (r.status === "PENDING_IT" ||
            r.status === "IN_PROGRESS" ||
            r.status === "PENDING_HEAD")) ||
        (activeRole === "IT_HEAD" && r.status === "PENDING_HEAD") ||
        (activeRole === "DEPT_HEAD" &&
          r.status === "PENDING_HEAD" &&
          isSameDepartment(currentUser, r)) ||
        (isExec &&
          (r.status === "IN_PROGRESS" ||
            r.status === "PENDING_IT" ||
            r.status === "PENDING_HEAD"));

      if (!isMineOrDept && !needsMyReview) continue;

      const nKey = `req:${r.id}:${r.status}`;
      list.push({
        key: nKey,
        kind: "request",
        requestId: r.id,
        title: `${r.formCode} • ${r.id}`,
        subtitle: `${r.requesterName || ""} (${r.department || ""}) — ${r.title || ""}`,
        badgeLabel: statusBadgeText[r.status] || r.status,
        time: r.updatedAt || r.createdAt || "",
        unread: !seenNotifKeys[nKey],
      });
    }

    for (const m of messages) {
      if (allowIt) {
        if (m.status !== "NEW") continue;
        const nKey = `msg:${m.id}:${m.status}`;
        list.push({
          key: nKey,
          kind: "message",
          messageId: m.id,
          title: `ข้อความ IT Helpdesk • ${m.senderName || "ผู้ติดต่อ"}`,
          subtitle: m.message || m.category || "",
          badgeLabel: "ข้อความใหม่",
          time: m.createdAt || "",
          unread: !seenNotifKeys[nKey],
        });
      } else if (m.itNote) {
        const nKey = `msg-reply:${m.id}:${m.updatedAt || m.itNote.length}`;
        list.push({
          key: nKey,
          kind: "message",
          messageId: m.id,
          title: `ฝ่าย IT ตอบกลับแชท (${m.category || "IT Helpdesk"})`,
          subtitle: m.message || "",
          badgeLabel: m.status === "RESOLVED" ? "ปิดงานแล้ว" : "IT ตอบกลับ",
          time: m.updatedAt || m.createdAt || "",
          unread: !seenNotifKeys[nKey],
        });
      }
    }

    if (allowIt) {
      for (const emp of hrEmployees) {
        if (emp.accountStatus === "RESIGNED") {
          const nKey = `emp-resigned:${emp.empId || emp.empCode}`;
          list.push({
            key: nKey,
            kind: "employee",
            empCode: emp.empId || emp.empCode,
            title:
              `HR แจ้งพนักงานลาออก • ${emp.title || ""}${emp.firstNameTh || ""} ${emp.lastNameTh || ""}`.trim(),
            subtitle: `${emp.empId || emp.empCode} (${emp.department || "-"}) — ตรวจสอบระงับสิทธิ์ / คืนอุปกรณ์`,
            badgeLabel: "แจ้งลาออก (HR)",
            time: emp.updatedAt || emp.createdAt || "",
            unread: !seenNotifKeys[nKey],
          });
        } else if (emp.mustChangePassword && emp.isActive) {
          const nKey = `emp-new:${emp.empId || emp.empCode}`;
          list.push({
            key: nKey,
            kind: "employee",
            empCode: emp.empId || emp.empCode,
            title:
              `HR เพิ่มพนักงานใหม่ • ${emp.title || ""}${emp.firstNameTh || ""} ${emp.lastNameTh || ""}`.trim(),
            subtitle: `${emp.empId || emp.empCode} (${emp.department || "-"}) • User: ${emp.username || "-"}`,
            badgeLabel: "พนักงานใหม่",
            time: emp.createdAt || "",
            unread: !seenNotifKeys[nKey],
          });
        }
      }
    }

    list.sort((a, b) =>
      String(b.time || "").localeCompare(String(a.time || "")),
    );
    return list.slice(0, 30);
  }, [requests, messages, hrEmployees, currentUser, activeRole, seenNotifKeys]);

  const unreadNotificationCount = useMemo(
    () => notifications.filter((n) => n.unread).length,
    [notifications],
  );

  const handleNotificationClick = (item) => {
    const nextMap = { ...seenNotifKeys, [item.key]: true };
    setSeenNotifKeys(nextMap);
    persistSeenNotifs(nextMap);

    if (item.kind === "message") {
      setActiveTab("inbox");
      return;
    }
    if (item.kind === "employee") {
      handleSelectTab("permissions");
      return;
    }
    if (item.requestId) {
      handleViewRequest(item.requestId);
    }
  };

  const handleMarkAllNotificationsRead = () => {
    const nextMap = { ...seenNotifKeys };
    notifications.forEach((n) => {
      nextMap[n.key] = true;
    });
    setSeenNotifKeys(nextMap);
    persistSeenNotifs(nextMap);
  };

  const handleLogin = (user) => {
    setCurrentUserState(user);
    setCurrentUser(user);
    if (!isItDepartmentUser(user)) {
      setActiveTab("dashboard");
    }
    reloadData(user);
    const labelName =
      user.fullNameTh ||
      `${user.title || ""}${user.firstNameTh || user.empId || user.empCode}`;
    if (user.mustChangePassword) {
      showToast("กรุณาตั้งรหัสผ่านใหม่ก่อนเข้าใช้งานระบบ");
      return;
    }
    showToast(`ยินดีต้อนรับ ${labelName} เข้าสู่ระบบ`);
  };

  const handlePasswordChanged = (updatedUser) => {
    const nextUser = {
      ...currentUser,
      ...updatedUser,
      mustChangePassword: false,
    };
    setCurrentUserState(nextUser);
    setCurrentUser(nextUser);
    showToast("ตั้งรหัสผ่านใหม่เรียบร้อยแล้ว ยินดีต้อนรับเข้าสู่ระบบ");
  };

  const handleSaveProfile = async (updatedUser) => {
    const empId = updatedUser.id || updatedUser.empId || updatedUser.empCode;
    if (empId) {
      try {
        await updateEmployeeApi(empId, {
          title: updatedUser.title,
          firstNameTh: updatedUser.firstNameTh,
          lastNameTh: updatedUser.lastNameTh,
          nickname: updatedUser.nickname,
          firstNameEn: updatedUser.firstNameEn,
          lastNameEn: updatedUser.lastNameEn,
          phone: updatedUser.phone,
          email: updatedUser.email,
        });
      } catch (apiErr) {
        console.warn("Backend sync failed, saving locally:", apiErr);
      }
    }

    setCurrentUser(updatedUser);
    setCurrentUserState(updatedUser);
    showToast("บันทึกข้อมูลส่วนตัวและรูปโปรไฟล์เรียบร้อยแล้ว");
  };

  const handleLogout = async () => {
    logoutFromBackend();
    try {
      await logoutApi();
    } catch {}
    setCurrentUser(null);
    setCurrentUserState(null);
    setMessages([]);
    setActiveTab("dashboard");
    showToast("ออกจากระบบเรียบร้อยแล้ว");
  };

  const handleSendMessage = async (msgPayload) => {
    const result = await sendMessage(msgPayload);
    if (!result.ok) {
      showToast(`ส่งข้อความไม่สำเร็จ: ${result.error}`, "error");
      return null;
    }
    const created = result.data;
    if (currentUser) {
      const msgs = isItDepartmentUser(currentUser)
        ? await fetchMessages()
        : await fetchMyMessages();
      setMessages(msgs);
    }
    showToast("ส่งข้อความถึงฝ่ายสารสนเทศ (IT Helpdesk) เรียบร้อยแล้ว");
    return created;
  };

  const handleReplyMessage = async (msgId, text, sender, status) => {
    const result = await replyToMessageApi(msgId, { text, sender, status });
    if (!result.ok) {
      showToast(`ตอบกลับไม่สำเร็จ: ${result.error}`, "error");
      return;
    }

    const msgs = isItDepartmentUser(currentUser)
      ? await fetchMessages()
      : await fetchMyMessages();
    setMessages(msgs);
  };

  const handleUpdateMessageStatus = async (msgId, status, note, actor) => {
    const result = await updateMessageStatusApi(msgId, status, note, actor);
    if (!result.ok) {
      showToast(`อัปเดตสถานะไม่สำเร็จ: ${result.error}`, "error");
      return;
    }

    const msgs = isItDepartmentUser(currentUser)
      ? await fetchMessages()
      : await fetchMyMessages();
    setMessages(msgs);
    showToast("อัปเดตสถานะข้อความสำเร็จ");
  };

  const handleDeleteMessage = async (msgId) => {
    const result = await deleteMessageApi(msgId);
    if (!result.ok) {
      showToast(`เก็บถาวรแชทไม่สำเร็จ: ${result.error}`, "error");
      return;
    }
    const msgs = await fetchMessages();
    setMessages(msgs);
    showToast("เก็บถาวรแชทไว้ในระบบหลังบ้านแล้ว สามารถเริ่มแชทใหม่ได้ทันที");
  };

  const handleSelectTab = useCallback(
    (tab) => {
      setActiveTab(tab);
      setSelectedRequestId(null);
      setSelectedFormCode(null);
      syncUrl(tab, null, null);
    },
    [syncUrl],
  );

  const handleOpenFormFromMessage = (formCode, msg) => {
    setSelectedFormCode(formCode);
    setSelectedRequestId(null);
    setActiveTab("form_detail");
    syncUrl("form_detail", null, formCode);
    showToast(`เปิดแบบฟอร์ม ${formCode} สำหรับ ${msg.senderName}`);
  };

  const handleSelectForm = (formCode) => {
    setSelectedFormCode(formCode);
    setSelectedRequestId(null);
    setActiveTab("form_detail");
    syncUrl("form_detail", null, formCode);
  };

  const handleViewRequest = (requestId) => {
    setSelectedRequestId(requestId);
    setSelectedFormCode(null);
    setActiveTab("form_detail");
    syncUrl("form_detail", requestId, null);
  };

  const handleSaveForm = async (requestData) => {
    const result = await saveDraftRequest(requestData, currentUser);
    if (!result.ok) {
      showToast(`บันทึกแบบร่างไม่สำเร็จ: ${result.error}`, "error");
      return;
    }
    const updated = await fetchRequests();
    setRequests(updated);
    showToast("บันทึกแบบร่างเรียบร้อยแล้ว");
    if (result.data?.id) {
      setSelectedRequestId(result.data.id);
      setSelectedFormCode(null);
      setActiveTab("form_detail");
      syncUrl("form_detail", result.data.id, null);
    } else {
      handleSelectTab("dashboard");
    }
  };

  const handleSubmitForm = async (requestData) => {
    const result = await submitRequest(requestData, currentUser);
    if (!result.ok) {
      showToast(`ยื่นคำขอไม่สำเร็จ: ${result.error}`, "error");
      return;
    }
    const updated = await fetchRequests();
    setRequests(updated);
    showToast("ยื่นแบบฟอร์มคำขอเรียบร้อยแล้ว (สถานะ: รอหัวหน้าแผนกอนุมัติ)");
    if (result.data?.id) {
      setSelectedRequestId(result.data.id);
      setSelectedFormCode(null);
      setActiveTab("form_detail");
      syncUrl("form_detail", result.data.id, null);
    } else {
      handleSelectTab("dashboard");
    }
  };

  const handleApprove = async (id) => {
    const result = await approveRequest(
      id,
      activeRole,
      currentUser,
      "อนุมัติเรียบร้อย",
    );
    if (!result.ok) {
      showToast(`อนุมัติคำขอ ${id} ไม่สำเร็จ: ${result.error}`, "error");
      return;
    }
    const updated = await fetchRequests();
    setRequests(updated);
    showToast(`อนุมัติคำขอ ${id} สำเร็จ`);
    if (activeTab === "form_detail") {
      handleSelectTab(canApproveRequests ? "approvals" : "dashboard");
    }
  };

  const handleReject = async (id, comment) => {
    const result = await rejectRequest(id, activeRole, currentUser, comment);
    if (!result.ok) {
      showToast(`ปฏิเสธคำขอ ${id} ไม่สำเร็จ: ${result.error}`, "error");
      return;
    }
    const updated = await fetchRequests();
    setRequests(updated);
    showToast(`ปฏิเสธคำขอ ${id} แล้ว`);
    if (activeTab === "form_detail") {
      handleSelectTab(canApproveRequests ? "approvals" : "dashboard");
    }
  };

  const currentRequest = selectedRequestId
    ? requests.find((r) => r.id === selectedRequestId)
    : null;

  const pendingApprovalCount = useMemo(
    () =>
      getPendingApprovalRequests(
        filterRequestsForUser(requests, currentUser),
        currentUser,
      ).length,
    [requests, currentUser],
  );

  const unreadMessageCount = isItDepartmentUser(currentUser)
    ? messages.filter((m) => m.status === "NEW").length
    : messages.filter((m) => Boolean(m.itNote) && m.status !== "RESOLVED")
        .length;

  const handleOpenGuestForm = (
    formCode,
    chatInfo = null,
    guestSession = null,
  ) => {
    const rawName = String(chatInfo?.senderName || "").trim();
    const titleMatch = rawName.match(
      /^(นาย|นางสาว|นาง|น\.ส\.|ดร\.|พญ\.|นพ\.)\s*/,
    );
    const title = titleMatch ? titleMatch[1] : "นาย";
    const withoutTitle = titleMatch
      ? rawName.slice(titleMatch[0].length).trim()
      : rawName;
    const parts = withoutTitle ? withoutTitle.split(/\s+/) : [];
    const firstNameTh = parts[0] || "";
    const lastNameTh = parts.slice(1).join(" ") || "";

    setGuestFormContext({
      formCode,
      messageId: guestSession?.id || chatInfo?.id || null,
      guestToken: guestSession?.guestToken || null,
      initialFormData: {
        title,
        firstNameTh,
        lastNameTh,
        name: rawName,
        requesterName: rawName,
        empId: chatInfo?.empCode || "",
        department: chatInfo?.department || "",
        mobile: chatInfo?.phone || "",
        phone: chatInfo?.phone || "",
        targetUser: rawName,
      },
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleGuestSubmitForm = async (requestData) => {
    const result = await submitRequest(requestData, null);
    if (!result.ok) {
      showToast(`ยื่นคำขอไม่สำเร็จ: ${result.error}`, "error");
      return;
    }

    const reqId = result.data?.id || "";
    if (guestFormContext?.messageId && guestFormContext?.guestToken) {
      try {
        await replyGuestMessageApi(guestFormContext.messageId, {
          text: `✅ ยื่นแบบฟอร์ม ${requestData.formCode} เรียบร้อยแล้ว${reqId ? ` (รหัสคำขอ: ${reqId})` : ""}`,
          guestToken: guestFormContext.guestToken,
        });
      } catch {
        // non-fatal if chat session expired
      }
    }

    showToast(
      `ยื่นแบบฟอร์ม ${requestData.formCode} เรียบร้อยแล้ว${reqId ? ` (${reqId})` : ""}`,
    );
    const hadChatSession = Boolean(
      guestFormContext?.messageId && guestFormContext?.guestToken,
    );
    setGuestFormContext(null);
    if (hadChatSession) {
      setReopenGuestChatKey((k) => k + 1);
    }
  };

  // If user is not logged in, show Guest Form (when opened from chat/URL) or LoginPage
  if (!currentUser) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col font-['Sarabun'] antialiased">
        <Suspense fallback={<PageLoader />}>
          {guestFormContext ? (
            <div className="flex-1 flex flex-col">
              <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-2xs no-print">
                <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <button
                      type="button"
                      onClick={() => {
                        const hadChat = Boolean(
                          guestFormContext.messageId &&
                          guestFormContext.guestToken,
                        );
                        setGuestFormContext(null);
                        if (hadChat) setReopenGuestChatKey((k) => k + 1);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer shrink-0"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>กลับหน้าแชท / เข้าสู่ระบบ</span>
                    </button>
                    <div className="hidden sm:flex items-center gap-1.5 text-xs text-slate-600 truncate">
                      <FileText className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span className="font-bold text-slate-900">
                        {guestFormContext.formCode}
                      </span>
                      <span>• ยื่นแบบฟอร์มสำหรับผู้ที่ยังไม่มี User</span>
                    </div>
                  </div>
                </div>
              </header>
              <main className="flex-1 max-w-5xl w-full mx-auto p-3 sm:p-5">
                <FormDetailPage
                  key={`${guestFormContext.formCode}:${guestFormContext.messageId || "url"}`}
                  newFormCode={guestFormContext.formCode}
                  initialFormData={guestFormContext.initialFormData}
                  isGuestMode={true}
                  onBack={() => {
                    const hadChat = Boolean(
                      guestFormContext.messageId && guestFormContext.guestToken,
                    );
                    setGuestFormContext(null);
                    if (hadChat) setReopenGuestChatKey((k) => k + 1);
                  }}
                  onSubmit={handleGuestSubmitForm}
                />
              </main>
            </div>
          ) : (
            <LoginPage
              onLogin={handleLogin}
              onSendMessage={handleSendMessage}
              onOpenGuestForm={handleOpenGuestForm}
              reopenGuestChatKey={reopenGuestChatKey}
            />
          )}
        </Suspense>

        {/* Global Toast Notification */}
        {toastMessage && (
          <div
            className={`fixed bottom-5 right-5 z-50 text-white text-xs pl-3.5 pr-2 py-2.5 rounded-xl shadow-xl flex items-center gap-2.5 transition-all no-print border ${
              toastType === "error"
                ? "bg-rose-700/95 border-rose-500"
                : "bg-slate-900/95 border-slate-700"
            }`}
          >
            <span>{toastMessage}</span>
            <button
              type="button"
              onClick={closeToast}
              className="text-slate-400 hover:text-white p-0.5 rounded-md hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
              title="ปิดการแจ้งเตือน"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    );
  }

  // บัญชีสร้างใหม่ / ถูกรีเซ็ตรหัสผ่าน -> ต้องตั้งรหัสผ่านใหม่ก่อนเข้าใช้งานส่วนอื่นของระบบ
  if (currentUser?.mustChangePassword) {
    return (
      <Suspense fallback={<PageLoader />}>
        <ForceChangePasswordPage
          currentUser={currentUser}
          onPasswordChanged={handlePasswordChanged}
          onLogout={handleLogout}
        />
      </Suspense>
    );
  }

  const effectiveTab =
    (!canManageUsers && activeTab === "permissions") ||
    (!canApproveRequests && activeTab === "approvals") ||
    (!canViewAdminShowcase && activeTab === "admin_showcase") ||
    (!canViewAuditTracker && activeTab === "audit_tracker") ||
    (!canUseItTools && activeTab === "routine_logs")
      ? "dashboard"
      : activeTab;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-['Sarabun'] antialiased">
      {/* Top Navbar */}
      <Navbar
        currentUser={currentUser}
        onLogout={handleLogout}
        onOpenProfile={() => setIsProfileModalOpen(true)}
        notifications={notifications}
        unreadNotificationCount={unreadNotificationCount}
        onNotificationClick={handleNotificationClick}
        onMarkAllNotificationsRead={handleMarkAllNotificationsRead}
        onToggleMobileMenu={() => setIsMobileMenuOpen((prev) => !prev)}
        isMobileMenuOpen={isMobileMenuOpen}
      />

      {/* Offline banner — mutations are never written to local storage */}
      {apiOffline && (
        <div className="no-print bg-rose-600 text-white text-xs sm:text-sm px-4 py-2 text-center font-medium">
          อยู่ในโหมดออฟไลน์ — กำลังแสดงข้อมูลจากแคชในเครื่อง
          ไม่สามารถบันทึกหรืออนุมัติคำขอขึ้น Server ได้
          กรุณาตรวจสอบการเชื่อมต่อแล้วลองใหม่
        </div>
      )}

      {/* Main Body */}
      <div className="flex-1 flex max-w-7xl w-full mx-auto min-w-0">
        {/* Left Sidebar */}
        <Sidebar
          activeTab={effectiveTab}
          selectedFormCode={selectedFormCode}
          canUseItTools={canUseItTools}
          canManageUsers={canManageUsers}
          canApproveRequests={canApproveRequests}
          canViewAdminShowcase={canViewAdminShowcase}
          canViewAuditTracker={canViewAuditTracker}
          pendingApprovalCount={pendingApprovalCount}
          onSelectTab={(tab) => {
            if (
              (!canManageUsers && tab === "permissions") ||
              (!canApproveRequests && tab === "approvals") ||
              (!canViewAdminShowcase && tab === "admin_showcase") ||
              (!canViewAuditTracker && tab === "audit_tracker") ||
              (!canUseItTools && tab === "routine_logs")
            ) {
              handleSelectTab("dashboard");
              setIsMobileMenuOpen(false);
              return;
            }
            handleSelectTab(tab);
            setIsMobileMenuOpen(false);
          }}
          onSelectForm={(formCode) => {
            handleSelectForm(formCode);
            setIsMobileMenuOpen(false);
          }}
          unreadMessageCount={unreadMessageCount}
          isMobileOpen={isMobileMenuOpen}
          onCloseMobile={() => setIsMobileMenuOpen(false)}
        />

        {/* Content Area */}
        <main className="flex-1 min-w-0 p-3 sm:p-4 lg:p-6 overflow-y-auto">
          <Suspense fallback={<PageLoader />}>
            {effectiveTab === "dashboard" && (
              <DashboardPage
                currentUser={currentUser}
                requests={requests}
                onSelectForm={handleSelectForm}
                onViewRequest={handleViewRequest}
                onApprove={handleApprove}
                onGoToCatalog={() => handleSelectTab("catalog")}
                onGoToApprovals={
                  canApproveRequests
                    ? () => handleSelectTab("approvals")
                    : undefined
                }
              />
            )}

            {canApproveRequests && effectiveTab === "approvals" && (
              <ApprovalsPage
                currentUser={currentUser}
                requests={requests}
                onViewRequest={handleViewRequest}
                onApprove={handleApprove}
                onReject={handleReject}
              />
            )}

            {effectiveTab === "catalog" && (
              <ServiceCatalogPage onSelectForm={handleSelectForm} />
            )}

            {effectiveTab === "inbox" && (
              <ITChatPage
                currentUser={currentUser}
                messages={messages}
                isItUser={canUseItTools}
                onUpdateStatus={handleUpdateMessageStatus}
                onReplyMessage={handleReplyMessage}
                onDeleteMessage={canUseItTools ? handleDeleteMessage : undefined}
                onOpenForm={handleOpenFormFromMessage}
                onSendMessage={handleSendMessage}
              />
            )}

            {canManageUsers && effectiveTab === "permissions" && (
              <PermissionsPage
                currentUser={currentUser}
                onShowToast={showToast}
              />
            )}

            {canViewAdminShowcase && effectiveTab === "admin_showcase" && (
              <AdminShowcasePage
                currentUser={currentUser}
                requests={requests}
                onDataChanged={() => reloadData()}
                onViewRequest={handleViewRequest}
                onShowToast={showToast}
              />
            )}

            {canUseItTools && effectiveTab === "routine_logs" && (
              <RoutineLogsPage
                currentUser={currentUser}
                onShowToast={showToast}
              />
            )}

            {canViewAuditTracker && effectiveTab === "audit_tracker" && (
              <AuditTrackerPage
                requests={requests}
                onViewRequest={handleViewRequest}
              />
            )}

            {effectiveTab === "form_detail" && (
              <FormDetailPage
                request={currentRequest}
                newFormCode={selectedFormCode}
                readOnly={upperRole === "AUDIT"}
                currentUser={currentUser}
                currentRole={activeRole}
                onBack={() => handleSelectTab("dashboard")}
                onSave={handleSaveForm}
                onSubmit={handleSubmitForm}
                onApprove={handleApprove}
                onReject={handleReject}
              />
            )}
          </Suspense>
        </main>
      </div>

      {/* Send Message to IT Modal */}
      {isMessageModalOpen && (
        <Suspense fallback={null}>
          <SendMessageModal
            isOpen={isMessageModalOpen}
            onClose={() => setIsMessageModalOpen(false)}
            currentUser={currentUser}
            onSendMessage={handleSendMessage}
          />
        </Suspense>
      )}

      {/* User Profile Modal */}
      {isProfileModalOpen && (
        <Suspense fallback={null}>
          <UserProfileModal
            isOpen={isProfileModalOpen}
            onClose={() => setIsProfileModalOpen(false)}
            currentUser={currentUser}
            onSave={handleSaveProfile}
          />
        </Suspense>
      )}

      {/* Toast Notification */}
      {toastMessage && (
        <div
          className={`fixed bottom-5 right-5 z-50 text-white text-xs pl-3.5 pr-2 py-2.5 rounded-xl shadow-xl flex items-center gap-2.5 transition-all no-print border ${
            toastType === "error"
              ? "bg-rose-700/95 border-rose-500"
              : "bg-slate-900/95 border-slate-700"
          }`}
        >
          <span>{toastMessage}</span>
          <button
            type="button"
            onClick={closeToast}
            className="text-slate-400 hover:text-white p-0.5 rounded-md hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
            title="ปิดการแจ้งเตือน"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
