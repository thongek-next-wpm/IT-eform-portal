import {
  getStoredRequests,
  getRequestById as localGetRequestById,
  getStoredMessages,
  getCurrentUser,
} from "./storage";
import { getCurrentLang } from "../i18n/LanguageContext";
import {
  isDemoMode,
  demoGetRequests,
  demoGetRequestById,
  demoSaveRequest,
  demoActOnRequest,
  demoGetMessages,
  demoSendMessage,
  demoReplyMessage,
  demoUpdateMessageStatus,
  demoDeleteMessage,
  demoGetEmployees,
  demoCreateEmployee,
  demoUpdateEmployee,
  demoGetRoutineLogs,
  demoCreateRoutineLog,
  demoUpdateRoutineLog,
  demoDeleteRoutineLog,
  demoLogin,
  demoGetAdminOverview,
  demoGetRolesMatrix,
  demoGetAuditTrails,
  demoSeedScenario,
  demoResetScenario,
  demoAdvanceRequest,
  demoBulkTriageRequests,
} from "./demoStore";

const API_BASE = import.meta.env.VITE_API_URL || "/api";

// ---------------------------------------------------------------------------
// API status + typed errors
// ---------------------------------------------------------------------------

let apiOffline = false;
const offlineListeners = new Set();

export function isApiOffline() {
  return apiOffline;
}

export function subscribeApiStatus(listener) {
  offlineListeners.add(listener);
  return () => offlineListeners.delete(listener);
}

function setApiOffline(value) {
  if (apiOffline === value) return;
  apiOffline = value;
  offlineListeners.forEach((fn) => {
    try {
      fn(value);
    } catch {
      // keep notifying other listeners
    }
  });
}

class ApiError extends Error {
  constructor(message, { status = 0, isOffline = false } = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.isOffline = isOffline;
  }
}

/**
 * Low-level JSON request. Always throws on failure — never silently returns null.
 * Mutations use this directly; reads use callApi() which can fall back to cache.
 */
async function fetchJson(endpoint, options = {}) {
  const user = getCurrentUser();
  const actorRole = user?.roleCode || user?.role || "REQUESTER";
  const actorEmpCode = user?.empCode || user?.empId || "IMH-5012";
  const actorEmpId = user?.id ? String(user.id) : "";

  const headers = {
    "Content-Type": "application/json",
    "Accept-Language": getCurrentLang(),
    "x-lang": getCurrentLang(),
    "x-actor-role": actorRole,
    "x-actor-emp-code": actorEmpCode,
    ...(actorEmpId ? { "x-actor-emp-id": actorEmpId } : {}),
    ...options.headers,
  };

  let res;
  try {

    res = await fetch(`${API_BASE}${endpoint}`, {

      credentials: "include",
      ...options,
      headers,
    });
  } catch {
    setApiOffline(true);
    throw new ApiError(
      "ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้ กรุณาตรวจสอบว่า Backend ทำงานอยู่",
      { isOffline: true },
    );
  }

  if (!res.ok) {
    const errJson = await res.json().catch(() => ({}));
    throw new ApiError(errJson.error?.message || `HTTP ${res.status}`, {
      status: res.status,
    });
  }

  setApiOffline(false);
  const json = await res.json().catch(() => ({}));
  if (json && json.success === false) {
    throw new ApiError(json.error?.message || "การเรียกใช้ API ไม่สำเร็จ");
  }
  return json;
}

/**
 * Read-only wrapper. Falls back to cached data when the server is unavailable.
 */
async function callApi(endpoint, options = {}) {
  try {
    return await fetchJson(endpoint, options);
  } catch (err) {

    console.warn(`[API] ${endpoint}: ${err.message}`);

    return null;
  }
}

function mutationOk(data) {
  return { ok: true, data };
}

function mutationFail(err) {
  return {
    ok: false,
    data: null,
    error: err?.message || "บันทึกข้อมูลไม่สำเร็จ",
    isOffline: Boolean(err?.isOffline),
  };
}

async function runMutation(endpoint, options = {}) {
  try {
    const json = await fetchJson(endpoint, options);
    return mutationOk(json.data ?? json);
  } catch (err) {
    return mutationFail(err);
  }
}

// ---------------------------------------------------------------------------
// 1. Service Requests APIs
// ---------------------------------------------------------------------------

export async function fetchRequests(filters = {}) {
  if (isDemoMode()) {
    return demoGetRequests(filters);
  }
  const queryParams = new URLSearchParams();

  // Include formData + workflow approvals so signature boxes show real decisions.
  queryParams.set("includeDetails", "true");

  if (filters.formCode && filters.formCode !== "ALL")
    queryParams.set("formCode", filters.formCode);
  if (filters.status && filters.status !== "ALL")
    queryParams.set("status", filters.status);
  if (filters.search) queryParams.set("search", filters.search);

  const queryStr = queryParams.toString() ? `?${queryParams.toString()}` : "";
  const json = await callApi(`/requests${queryStr}`);

  if (json && json.success && Array.isArray(json.data)) {
    // If backend returns data, sync into localStorage as offline cache
    try {
      localStorage.setItem("imh_eform_requests_v2", JSON.stringify(json.data));
    } catch {}
    return json.data;
  }

  // Offline fallback
  return getStoredRequests();
}

export async function fetchRequestById(id) {
  if (!id) return null;
  if (isDemoMode()) {
    return demoGetRequestById(id);
  }
  const json = await callApi(`/requests/${encodeURIComponent(id)}`);
  if (json && json.success && json.data) {
    return json.data;
  }
  return localGetRequestById(id);
}

export async function saveDraftRequest(requestData, currentUser = null) {
  if (isDemoMode()) {
    return mutationOk(demoSaveRequest(requestData, "DRAFT", currentUser));
  }
  const payload = { ...requestData, status: "DRAFT" };
  if (requestData.id && /^REQ-\d{4}-\d+/.test(requestData.id)) {

    return runMutation(`/requests/${encodeURIComponent(requestData.id)}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    });
  }
  return runMutation("/requests", {
    method: "POST",
    body: JSON.stringify(payload),

  });
}

export async function submitRequest(requestData, currentUser = null) {
  if (isDemoMode()) {
    return mutationOk(demoSaveRequest(requestData, "PENDING_HEAD", currentUser));
  }
  if (requestData.id && /^REQ-\d{4}-\d+/.test(requestData.id)) {

    const updateResult = await runMutation(
      `/requests/${encodeURIComponent(requestData.id)}`,
      { method: "PUT", body: JSON.stringify(requestData) },
    );
    if (!updateResult.ok) return updateResult;

    return runMutation(`/requests/${encodeURIComponent(requestData.id)}/submit`, {
      method: "POST",
      body: JSON.stringify({
        actorEmpCode: currentUser?.empId || "IMH-5012",
      }),
    });
  }

  return runMutation("/requests", {
    method: "POST",
    body: JSON.stringify({ ...requestData, status: "PENDING_HEAD" }),

  });
}

export async function approveRequest(
  id,
  actorRole,
  currentUser = null,
  comment = "อนุมัติเรียบร้อย",
) {
  if (isDemoMode()) {
    const updated = demoActOnRequest(id, "APPROVE", actorRole, currentUser, comment);
    return updated ? mutationOk(updated) : mutationFail(new Error("ไม่พบคำขอ"));
  }

  return runMutation(`/requests/${encodeURIComponent(id)}/approve`, {

    method: "POST",
    headers: {
      "x-actor-role": actorRole,
      "x-actor-emp-code": currentUser?.empId || "IMH-4022",
    },
    body: JSON.stringify({ comments: comment }),
  });


}

export async function rejectRequest(
  id,
  actorRole,
  currentUser = null,
  comment = "",
) {
  if (isDemoMode()) {
    const updated = demoActOnRequest(id, "REJECT", actorRole, currentUser, comment);
    return updated ? mutationOk(updated) : mutationFail(new Error("ไม่พบคำขอ"));
  }

  return runMutation(`/requests/${encodeURIComponent(id)}/reject`, {

    method: "POST",
    headers: {
      "x-actor-role": actorRole,
      "x-actor-emp-code": currentUser?.empId || "IMH-4022",
    },
    body: JSON.stringify({ comments: comment }),
  });


}

// ---------------------------------------------------------------------------
// 2. IT Helpdesk Messages APIs
// ---------------------------------------------------------------------------

export async function fetchMessages() {
  if (isDemoMode()) {
    return demoGetMessages();
  }
  const json = await callApi("/messages");
  if (json && json.success && Array.isArray(json.data)) {
    try {
      localStorage.setItem("imh_it_messages_v1", JSON.stringify(json.data));
    } catch {}
    return json.data;
  }
  return getStoredMessages();
}

export async function fetchMyMessages() {
  if (isDemoMode()) {
    const user = getCurrentUser();
    const list = demoGetMessages();
    if (!user) return [];
    return list.filter(
      (m) => m.senderEmpCode === user.empCode || m.senderName === user.fullName,
    );
  }
  const json = await callApi("/messages/my");
  if (json && json.success && Array.isArray(json.data)) {


    return json.data;
  }
  return [];
}


export async function replyToMessageApi(msgId, { text, sender = "", status } = {}) {
  if (isDemoMode()) {
    const updated = demoReplyMessage(msgId, { text, sender, status }, getCurrentUser());
    return updated ? mutationOk(updated) : mutationFail(new Error("ไม่พบข้อความ"));
  }
  return runMutation(`/messages/${encodeURIComponent(msgId)}/reply`, {
    method: "POST",
    body: JSON.stringify({ text, sender, status }),
  });
}

export async function sendMessage(msgPayload) {
  if (isDemoMode()) {
    return mutationOk(demoSendMessage(msgPayload, getCurrentUser()));
  }
  return runMutation("/messages", {
    method: "POST",
    body: JSON.stringify(msgPayload),
  });
}

export async function fetchGuestMessage(msgId, guestToken) {
  if (isDemoMode()) {
    return demoGetMessages().find((m) => m.id === msgId) || null;
  }
  if (!msgId || !guestToken) return null;
  const res = await fetch(
    `/api/messages/guest/${encodeURIComponent(msgId)}`,
    {
      headers: { "x-guest-token": guestToken },
      credentials: "include",
    },
  );
  const json = await res.json().catch(() => ({}));
  if (!res.ok || !json?.success) {
    const err = new Error(json?.error?.message || "ไม่สามารถโหลดแชทได้");
    err.status = res.status;
    throw err;
  }
  return json.data;
}

export async function replyGuestMessageApi(msgId, { text, image, guestToken }) {
  if (isDemoMode()) {
    return demoReplyMessage(msgId, { text, sender: "ผู้ใช้งานทั่วไป" }, null);
  }
  const res = await fetch(
    `/api/messages/guest/${encodeURIComponent(msgId)}/reply`,
    {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-guest-token": guestToken,
      },
      credentials: "include",
      body: JSON.stringify({ text, image, guestToken }),
    },
  );
  const json = await res.json().catch(() => ({}));
  if (!res.ok || !json?.success) {
    throw new Error(json?.error?.message || "ส่งข้อความไม่สำเร็จ");
  }
  return json.data;
}

export async function updateMessageStatusApi(
  msgId,
  status,
  itNote = "",
  resolvedBy = "",
) {
  if (isDemoMode()) {
    const updated = demoUpdateMessageStatus(msgId, status);
    return updated ? mutationOk(updated) : mutationFail(new Error("ไม่พบข้อความ"));
  }

  return runMutation(`/messages/${encodeURIComponent(msgId)}`, {
    method: "PATCH",
    body: JSON.stringify({ status, itNote, resolvedBy }),

  });
}

export async function deleteMessageApi(msgId) {
  if (isDemoMode()) {
    demoDeleteMessage(msgId);
    return mutationOk(true);
  }

  return runMutation(`/messages/${encodeURIComponent(msgId)}`, {

    method: "DELETE",
  });
}

// ---------------------------------------------------------------------------
// 3. Authentication & Session APIs
// ---------------------------------------------------------------------------

export async function loginApi({ identifier, password }) {
  if (isDemoMode()) {
    return { success: true, user: demoLogin(identifier), token: "demo-token" };
  }
  try {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ identifier, password }),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      if (res.status >= 500) {
        return {
          success: false,
          isOffline: true,
          error:
            "ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ Backend (พอร์ต 5050) ได้ กรุณารัน npm run dev",
        };
      }
      return {
        success: false,
        error: json.error?.message || "รหัสพนักงานหรือรหัสผ่านไม่ถูกต้อง",
      };
    }
    if (!json.success) {
      return {
        success: false,
        error: json.error?.message || "รหัสพนักงานหรือรหัสผ่านไม่ถูกต้อง",
      };
    }
    return { success: true, user: json.data?.user, token: json.data?.token };
  } catch (err) {
    return {
      success: false,
      isOffline: true,
      error: "ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ Backend ได้ (" + err.message + ")",
    };
  }
}

export async function logoutApi() {
  if (isDemoMode()) return true;
  try {
    await fetch(`${API_BASE}/auth/logout`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
    });
  } catch {}
  return true;
}

// ---------------------------------------------------------------------------
// 4. Employee & Permissions Management APIs
// ---------------------------------------------------------------------------

export async function fetchEmployeesApi(filters = {}) {
  if (isDemoMode()) {
    return demoGetEmployees(filters);
  }
  const q = new URLSearchParams();
  if (filters.search) q.set("search", filters.search);
  if (filters.roleCode && filters.roleCode !== "ALL")
    q.set("roleCode", filters.roleCode);
  if (filters.departmentId && filters.departmentId !== "ALL")
    q.set("departmentId", filters.departmentId);
  const queryStr = q.toString() ? `?${q.toString()}` : "";

  const json = await callApi(`/employees${queryStr}`);
  if (json && json.success && Array.isArray(json.data)) {
    return json.data;
  }
  return [];
}

export async function createEmployeeApi(employeeData) {
  if (isDemoMode()) {
    return demoCreateEmployee(employeeData);
  }
  const json = await callApi("/employees", {
    method: "POST",
    body: JSON.stringify(employeeData),
  });
  if (json && json.success && json.data) {
    return json.data;
  }
  throw new Error(
    (json && json.error?.message) || "เพิ่มข้อมูลพนักงานไม่สำเร็จ",
  );
}

export async function updateEmployeeApi(empId, updatePayload) {
  if (isDemoMode()) {
    return demoUpdateEmployee(empId, updatePayload);
  }
  const json = await callApi(`/employees/${encodeURIComponent(empId)}`, {
    method: "PUT",
    body: JSON.stringify(updatePayload),
  });
  if (json && json.success && json.data) {
    return json.data;
  }
  throw new Error(
    (json && json.error?.message) || "อัปเดตข้อมูลพนักงานไม่สำเร็จ",
  );
}


export async function resetEmployeePasswordApi(empId, tempPassword = "Imh@2569") {
  if (isDemoMode()) return true;

  const json = await callApi(`/employees/${encodeURIComponent(empId)}`, {
    method: "PUT",
    body: JSON.stringify({
      password: tempPassword,
    }),
  });
  if (json && json.success) {
    return true;
  }
  throw new Error((json && json.error?.message) || "รีเซ็ตรหัสผ่านไม่สำเร็จ");
}

// ผู้ใช้ตั้งรหัสผ่านใหม่ของตนเอง (ใช้กับการบังคับเปลี่ยนรหัสผ่านเมื่อเข้าสู่ระบบครั้งแรก / หลังถูกรีเซ็ต)

export async function changeMyPasswordApi({ currentPassword = "", newPassword }) {
  if (isDemoMode()) return { ok: true };

  let res;
  try {
    res = await fetch(`${API_BASE}/auth/change-password`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",


      },
      body: JSON.stringify({ currentPassword, newPassword }),
    });
  } catch {
    throw new Error("ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้ กรุณาลองใหม่อีกครั้ง");
  }
  const json = await res.json().catch(() => ({}));
  if (!res.ok || !json.success) {
    throw new Error(json?.error?.message || "ตั้งรหัสผ่านใหม่ไม่สำเร็จ");
  }
  return json.data || {};
}

// ---------------------------------------------------------------------------
// 5. IT Operational Routine Logs APIs (F-COM-001 to F-COM-008)
// ---------------------------------------------------------------------------

export async function fetchRoutineSummaryApi() {
  if (isDemoMode()) {
    const logs = demoGetRoutineLogs();
    const map = {};
    logs.forEach((l) => {
      if (!l.formCode) return;
      const existing = map[l.formCode] || { count: 0, lastLogDate: null };
      existing.count += 1;
      if (l.logDate && (!existing.lastLogDate || l.logDate > existing.lastLogDate)) {
        existing.lastLogDate = l.logDate;
      }
      map[l.formCode] = existing;
    });
    return Object.entries(map).map(([formCode, info]) => ({
      formCode,
      count: info.count,
      lastLogDate: info.lastLogDate,
    }));
  }
  const json = await callApi("/routine/summary");
  if (json && json.success && Array.isArray(json.data)) {
    return json.data;
  }
  return [];
}

export async function fetchRoutineLogsApi(
  paramsOrCode,
  limit = 50,
  offset = 0,
) {
  if (isDemoMode()) {
    const params = typeof paramsOrCode === "object" && paramsOrCode !== null
      ? paramsOrCode
      : { formCode: paramsOrCode || "" };
    const items = demoGetRoutineLogs(params);
    return { items, total: items.length, success: true };
  }
  let q;
  if (typeof paramsOrCode === "object" && paramsOrCode !== null) {
    const params = {
      ...(paramsOrCode.formCode ? { formCode: paramsOrCode.formCode } : {}),
      ...(paramsOrCode.startDate ? { startDate: paramsOrCode.startDate } : {}),
      ...(paramsOrCode.endDate ? { endDate: paramsOrCode.endDate } : {}),
      ...(paramsOrCode.search ? { search: paramsOrCode.search } : {}),
      limit: paramsOrCode.limit || limit,
      offset: paramsOrCode.offset || offset,
    };
    q = new URLSearchParams(params);
  } else {
    q = new URLSearchParams({ formCode: paramsOrCode || "", limit, offset });
  }

  const json = await callApi(`/routine/logs?${q.toString()}`);
  if (json && json.success) {
    const items = Array.isArray(json.data) ? json.data : [];
    return {
      items,
      total: typeof json.total === "number" ? json.total : items.length,
      success: true,
    };
  }
  return { items: [], total: 0, success: false };
}

export async function createRoutineLogApi(payload) {
  if (isDemoMode()) {
    const data = demoCreateRoutineLog(payload);
    return { success: true, data, message: "บันทึกงานประจำวันสำเร็จ (Demo)" };
  }
  const json = await callApi("/routine/logs", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  if (json && json.success) {
    return { success: true, data: json.data, message: json.message };
  }
  return {
    success: false,
    error: json?.error?.message || "บันทึกงานประจำวันไม่สำเร็จ",
  };
}

export async function updateRoutineLogApi(id, payload) {
  if (isDemoMode()) {
    const data = demoUpdateRoutineLog(id, payload);
    return { success: true, data, message: "อัปเดตบันทึกงานสำเร็จ (Demo)" };
  }
  const json = await callApi(`/routine/logs/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
  if (json && json.success) {
    return { success: true, data: json.data, message: json.message };
  }
  return {
    success: false,
    error: json?.error?.message || "อัปเดตบันทึกงานไม่สำเร็จ",
  };
}

export async function deleteRoutineLogApi(id) {
  if (isDemoMode()) {
    demoDeleteRoutineLog(id);
    return { success: true, message: "ลบบันทึกงานสำเร็จ (Demo)" };
  }
  const json = await callApi(`/routine/logs/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
  if (json && json.success) {
    return { success: true, message: json.message };
  }
  return {
    success: false,
    error: json?.error?.message || "ลบบันทึกงานไม่สำเร็จ",
  };
}

// ---------------------------------------------------------------------------
// 6. Admin Operations & Capability Showcase APIs
// ---------------------------------------------------------------------------

async function runAdminRequest(endpoint, options = {}) {
  try {
    const json = await fetchJson(endpoint, options);
    return {
      ok: true,
      data: json.data ?? json,
      error: null,
      status: 200,
    };
  } catch (err) {
    return {
      ok: false,
      data: null,
      error: err?.message || "เรียกใช้งาน Admin API ไม่สำเร็จ",
      status: Number(err?.status || 0),
    };
  }
}

export async function fetchAdminOverviewApi() {
  if (isDemoMode()) {
    return demoGetAdminOverview();
  }
  return runAdminRequest("/admin/overview");
}

export async function fetchAdminRolesMatrixApi() {
  if (isDemoMode()) {
    return demoGetRolesMatrix();
  }
  return runAdminRequest("/admin/roles-matrix");
}

export async function fetchAdminAuditTrailsApi(filters = {}) {
  if (isDemoMode()) {
    return demoGetAuditTrails(filters);
  }
  const q = new URLSearchParams();
  if (filters.requestId) q.set("requestId", filters.requestId);
  if (filters.actionType && filters.actionType !== "ALL") {
    q.set("actionType", filters.actionType);
  }
  if (filters.actorEmpId) q.set("actorEmpId", String(filters.actorEmpId));
  if (filters.limit) q.set("limit", String(filters.limit));
  if (filters.offset) q.set("offset", String(filters.offset));
  const queryStr = q.toString() ? `?${q.toString()}` : "";
  return runAdminRequest(`/admin/audit-trails${queryStr}`);
}

export async function seedAdminDemoApi(scenario = "FULL_ITGC_SUITE") {
  if (isDemoMode()) {
    return demoSeedScenario(scenario);
  }
  return runAdminRequest("/admin/demo/seed", {
    method: "POST",
    body: JSON.stringify({ scenario }),
  });
}

export async function resetAdminDemoApi() {
  if (isDemoMode()) {
    return demoResetScenario();
  }
  return runAdminRequest("/admin/demo/reset", {
    method: "POST",
    body: JSON.stringify({}),
  });
}

export async function advanceAdminRequestApi(id, payload = {}) {
  if (isDemoMode()) {
    return demoAdvanceRequest(id, payload);
  }
  return runAdminRequest(`/admin/requests/${encodeURIComponent(id)}/advance`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function bulkTriageAdminRequestsApi(payload = {}) {
  if (isDemoMode()) {
    return demoBulkTriageRequests(payload);
  }
  return runAdminRequest("/admin/requests/bulk-triage", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
