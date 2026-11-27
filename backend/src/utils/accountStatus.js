const { ACCOUNT_STATUSES, VALID_ACCOUNT_STATUSES } = require('../constants/portal');
const ApiError = require('./ApiError');

const ACCOUNT_STATUS_META = {
  [ACCOUNT_STATUSES.ACTIVE]: {
    code: ACCOUNT_STATUSES.ACTIVE,
    labelTh: 'ใช้งานปกติ',
    isActive: true,
    blockedMessage: null,
  },
  [ACCOUNT_STATUSES.SUSPENDED]: {
    code: ACCOUNT_STATUSES.SUSPENDED,
    labelTh: 'ระงับใช้งานชั่วคราว',
    isActive: false,
    blockedMessage: 'บัญชีผู้ใช้งานนี้ถูกระงับการใช้งานชั่วคราว กรุณาติดต่อฝ่าย IT',
  },
  [ACCOUNT_STATUSES.RESIGNED]: {
    code: ACCOUNT_STATUSES.RESIGNED,
    labelTh: 'ลาออกแล้ว',
    isActive: false,
    blockedMessage: 'บัญชีผู้ใช้งานนี้ถูกปิดการใช้งานเนื่องจากพ้นสภาพพนักงาน (ลาออกแล้ว) กรุณาติดต่อฝ่าย IT',
  },
};

function parseIsActiveInput(raw) {
  if (raw === undefined || raw === null || raw === '') return undefined;
  if (typeof raw === 'boolean') return raw;
  if (typeof raw === 'number') return raw !== 0;
  const text = String(raw).trim().toLowerCase();
  if (!text) return undefined;
  if (['1', 'true', 'yes', 'y'].includes(text)) return true;
  if (['0', 'false', 'no', 'n'].includes(text)) return false;
  throw ApiError.badRequest('ค่าสถานะใช้งาน (is_active) ต้องเป็น 1 หรือ 0 เท่านั้น');
}

function normalizeAccountStatus(raw) {
  const code = String(raw || '').trim().toUpperCase();
  if (!VALID_ACCOUNT_STATUSES.includes(code)) {
    throw ApiError.badRequest(
      `สถานะบัญชีไม่ถูกต้อง: ${raw} (ต้องเป็น ACTIVE, SUSPENDED หรือ RESIGNED)`
    );
  }
  return code;
}

function getEffectiveAccountStatus(row) {
  if (!row) return ACCOUNT_STATUSES.SUSPENDED;
  const raw = row.account_status ? String(row.account_status).trim().toUpperCase() : '';
  if (VALID_ACCOUNT_STATUSES.includes(raw)) {
    if (!row.is_active && raw === ACCOUNT_STATUSES.ACTIVE) {
      return ACCOUNT_STATUSES.SUSPENDED;
    }
    return raw;
  }
  return row.is_active ? ACCOUNT_STATUSES.ACTIVE : ACCOUNT_STATUSES.SUSPENDED;
}

function getAccountStatusLabel(statusOrRow) {
  const code =
    typeof statusOrRow === 'object' && statusOrRow !== null
      ? getEffectiveAccountStatus(statusOrRow)
      : String(statusOrRow || ACCOUNT_STATUSES.ACTIVE).trim().toUpperCase();
  return ACCOUNT_STATUS_META[code]?.labelTh || code;
}

function isEmployeeActiveRow(row) {
  if (!row || !row.is_active) return false;
  if (!row.account_status) return true;
  return String(row.account_status).trim().toUpperCase() === ACCOUNT_STATUSES.ACTIVE;
}

function getBlockedAccountMessage(row) {
  const effective = getEffectiveAccountStatus(row);
  if (isEmployeeActiveRow(row) && effective === ACCOUNT_STATUSES.ACTIVE) {
    return null;
  }
  return (
    ACCOUNT_STATUS_META[effective]?.blockedMessage ||
    'บัญชีผู้ใช้งานนี้ถูกปิดการใช้งานอยู่ กรุณาติดต่อฝ่าย IT'
  );
}

/**
 * Resolve and synchronize paired (account_status, is_active) fields consistently
 * regardless of whether a caller specifies account_status, is_active, or both.
 */
function resolveEmployeeAccountState({
  accountStatus,
  isActive,
  currentStatus = ACCOUNT_STATUSES.ACTIVE,
  currentIsActive = 1,
} = {}) {
  const baseStatus = VALID_ACCOUNT_STATUSES.includes(String(currentStatus || '').trim().toUpperCase())
    ? String(currentStatus).trim().toUpperCase()
    : currentIsActive
      ? ACCOUNT_STATUSES.ACTIVE
      : ACCOUNT_STATUSES.SUSPENDED;

  const hasStatus =
    accountStatus !== undefined && accountStatus !== null && String(accountStatus).trim() !== '';
  const nextStatusInput = hasStatus ? normalizeAccountStatus(accountStatus) : undefined;
  const nextActiveInput = parseIsActiveInput(isActive);

  if (nextStatusInput !== undefined && nextActiveInput !== undefined) {
    if (nextStatusInput !== baseStatus) {
      return {
        account_status: nextStatusInput,
        is_active: nextStatusInput === ACCOUNT_STATUSES.ACTIVE ? 1 : 0,
      };
    }
    if (nextActiveInput !== Boolean(currentIsActive)) {
      const derivedStatus = nextActiveInput
        ? ACCOUNT_STATUSES.ACTIVE
        : baseStatus === ACCOUNT_STATUSES.RESIGNED
          ? ACCOUNT_STATUSES.RESIGNED
          : ACCOUNT_STATUSES.SUSPENDED;
      return {
        account_status: derivedStatus,
        is_active: nextActiveInput ? 1 : 0,
      };
    }
    return {
      account_status: nextStatusInput,
      is_active: nextStatusInput === ACCOUNT_STATUSES.ACTIVE ? 1 : 0,
    };
  }

  if (nextStatusInput !== undefined) {
    return {
      account_status: nextStatusInput,
      is_active: nextStatusInput === ACCOUNT_STATUSES.ACTIVE ? 1 : 0,
    };
  }

  if (nextActiveInput !== undefined) {
    const derivedStatus = nextActiveInput
      ? ACCOUNT_STATUSES.ACTIVE
      : baseStatus === ACCOUNT_STATUSES.RESIGNED
        ? ACCOUNT_STATUSES.RESIGNED
        : ACCOUNT_STATUSES.SUSPENDED;
    return {
      account_status: derivedStatus,
      is_active: nextActiveInput ? 1 : 0,
    };
  }

  return {
    account_status: baseStatus,
    is_active: baseStatus === ACCOUNT_STATUSES.ACTIVE ? 1 : 0,
  };
}

module.exports = {
  ACCOUNT_STATUSES,
  ACCOUNT_STATUS_META,
  parseIsActiveInput,
  normalizeAccountStatus,
  getEffectiveAccountStatus,
  getAccountStatusLabel,
  isEmployeeActiveRow,
  getBlockedAccountMessage,
  resolveEmployeeAccountState,
};
