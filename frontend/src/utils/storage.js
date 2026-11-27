const INITIAL_REQUESTS = [];

const STORAGE_KEY = 'imh_eform_requests_v2';
const ROLE_KEY = 'imh_active_role_v1';

// Clean up legacy caches. Auth tokens now live only in the backend HttpOnly cookie.
try {
  if (typeof window !== 'undefined' && window.localStorage) {
    localStorage.removeItem('imh_eform_requests_v1');
    localStorage.removeItem('imh_auth_token_v1');
  }
} catch (e) {
  // ignore
}

export const getStoredRequests = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_REQUESTS));
      return INITIAL_REQUESTS;
    }
    return JSON.parse(raw);
  } catch (e) {
    console.error('Failed to read localStorage:', e);
    return INITIAL_REQUESTS;
  }
};

export const getRequestById = (id) => {
  const list = getStoredRequests();
  return list.find((r) => r.id === id) || null;
};

// Mutation helpers intentionally removed: requests must never be created,
// edited or approved in local storage. localStorage is a read-only cache
// populated from successful GET responses only.

export const resetToDefaultData = () => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_REQUESTS));
  } catch (e) {
    console.error('Failed to reset localStorage:', e);
  }
  return INITIAL_REQUESTS;
};

export const getActiveRole = () => {
  try {
    return localStorage.getItem(ROLE_KEY) || 'REQUESTER';
  } catch (e) {
    return 'REQUESTER';
  }
};

export const setActiveRole = (role) => {
  try {
    localStorage.setItem(ROLE_KEY, role);
  } catch (e) {
    console.error('Failed to set active role in localStorage:', e);
  }
};

const USER_KEY = 'imh_current_user_v1';
const MESSAGES_KEY = 'imh_it_messages_v1';

// Authentication relies on the HttpOnly session cookie issued by the backend.
// Access tokens are never written to or read from browser storage.

export const getCurrentUser = () => {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
};

export const setCurrentUser = (user) => {
  try {
    if (!user) {
      localStorage.removeItem(USER_KEY);
    } else {
      localStorage.setItem(USER_KEY, JSON.stringify(user));
      const userRole = user.roleCode || user.role;
      if (userRole) {
        setActiveRole(userRole);
      }
    }
  } catch (e) {
    console.error('Failed to set current user:', e);
  }
};

export const INITIAL_MESSAGES = [];

export const getStoredMessages = () => {
  try {
    const raw = localStorage.getItem(MESSAGES_KEY);
    if (!raw) {
      return [];
    }
    return JSON.parse(raw);
  } catch (e) {
    return [];
  }
};

// Helpdesk mutations are server-only as well; no local writes here.
