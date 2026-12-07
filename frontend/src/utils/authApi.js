// Auth & Master Directory API helpers connected to Backend (/api)
import { getCurrentLang } from '../i18n/LanguageContext';
import { getCurrentUser } from './storage';
import { isDemoMode, demoLogin } from './demoStore';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

export async function fetchMasterBootstrap() {
  if (isDemoMode()) return null;
  try {
    const res = await fetch(`${API_BASE}/master/bootstrap`, { credentials: 'include' });
    if (!res.ok) return null;
    const json = await res.json();
    if (!json.success || !json.data) return null;
    return json.data;
  } catch (_err) {
    return null;
  }
}

export async function loginWithBackend({ identifier, password }) {
  if (isDemoMode()) {
    const user = demoLogin(identifier);
    return { user };
  }

  let res;
  try {
    res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'accept-language': getCurrentLang(),
        'x-lang': getCurrentLang(),
      },
      credentials: 'include',
      body: JSON.stringify({ identifier, password }),
    });
  } catch (_err) {
    const netErr = new Error(
      getCurrentLang() === 'en'
        ? 'Unable to connect to the backend database server'
        : 'ไม่สามารถเชื่อมต่อระบบฐานข้อมูลหลังบ้านได้'
    );
    netErr.isNetworkError = true;
    throw netErr;
  }

  const json = await res.json().catch(() => ({}));
  if (!res.ok || !json.success || !json.data?.user) {
    const apiErr = new Error(
      json?.error?.message || (getCurrentLang() === 'en' ? 'Sign in failed' : 'เข้าสู่ระบบไม่สำเร็จ')
    );
    apiErr.status = res.status;
    if (res.status >= 500 && !json?.error?.code) {
      apiErr.isNetworkError = true;
    }
    throw apiErr;
  }

  return json.data;
}

export async function fetchCurrentUser() {
  if (isDemoMode()) {
    const user = getCurrentUser();
    return { status: user ? 200 : 401, user };
  }
  try {
    const res = await fetch(`${API_BASE}/auth/me`, {
      credentials: 'include',
    });
    if (!res.ok) return { status: res.status, user: null };
    const json = await res.json().catch(() => ({}));
    return { status: res.status, user: json?.data?.user || null };
  } catch (_err) {
    return { status: 0, user: null };
  }
}

export async function logoutFromBackend() {
  if (isDemoMode()) return;
  try {
    await fetch(`${API_BASE}/auth/logout`, {
      method: 'POST',
      credentials: 'include',
    });
  } catch (_err) {
    // ignore network failure on logout
  }
}
