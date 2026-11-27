/**
 * Normalizes requester name from various form field schemas with currentUser fallback.
 *
 * @param {Record<string, any>} formData - Form data dictionary
 * @param {Record<string, any>|null} currentUser - Current authenticated user
 * @returns {string} Normalized requester name
 */
export function normalizeRequesterName(formData = {}, currentUser = null) {
  if (formData && typeof formData === 'object') {
    // 1. Form 001 and similar forms with separate Thai name fields
    if (formData.firstNameTh || formData.lastNameTh) {
      const titlePrefix = formData.title ? `${formData.title} ` : '';
      const fullTh = `${titlePrefix}${formData.firstNameTh || ''} ${formData.lastNameTh || ''}`.trim();
      if (fullTh) return fullTh;
    }

    // 2. Direct name fields across forms 002 - 008
    const candidateFields = [
      formData.requesterName,
      formData.employeeName,
      formData.name,
      formData.userFullName,
      formData.fullName,
      formData.inspectorName,
      formData.examinerName,
      formData.targetUser,
    ];

    for (const val of candidateFields) {
      if (typeof val === 'string' && val.trim().length > 0) {
        return val.trim();
      }
    }
  }

  // 3. Fallback to authenticated currentUser
  if (currentUser && typeof currentUser === 'object') {
    if (currentUser.firstNameTh || currentUser.lastNameTh) {
      const titlePrefix = currentUser.title ? `${currentUser.title} ` : '';
      const userTh = `${titlePrefix}${currentUser.firstNameTh || ''} ${currentUser.lastNameTh || ''}`.trim();
      if (userTh) return userTh;
    }

    const userCandidate =
      currentUser.fullName ||
      currentUser.name ||
      currentUser.empName ||
      currentUser.username;

    if (typeof userCandidate === 'string' && userCandidate.trim().length > 0) {
      return userCandidate.trim();
    }
  }

  // 4. Default fallback when no name is detectable
  return 'ผู้ขอใช้งาน';
}

/**
 * Builds pre-filled form defaults from the authenticated user across all IMH-IT-001..008 forms.
 *
 * @param {Record<string, any>|null} currentUser
 * @param {Record<string, any>|null} initialFormData
 * @returns {Record<string, any>}
 */
export function buildUserFormDefaults(currentUser = null, initialFormData = null) {
  const base =
    initialFormData && typeof initialFormData === 'object' ? { ...initialFormData } : {};
  if (!currentUser || typeof currentUser !== 'object') return base;

  const fullName =
    currentUser.fullNameTh ||
    [currentUser.title, currentUser.firstNameTh, currentUser.lastNameTh]
      .filter(Boolean)
      .join(' ')
      .trim() ||
    currentUser.fullName ||
    currentUser.name ||
    currentUser.username ||
    '';

  const empId = currentUser.empId || currentUser.empCode || '';
  const defaults = {
    title: currentUser.title || '',
    firstNameTh: currentUser.firstNameTh || '',
    lastNameTh: currentUser.lastNameTh || '',
    nickname: currentUser.nickname || '',
    firstNameEn: currentUser.firstNameEn || '',
    lastNameEn: currentUser.lastNameEn || '',
    requesterName: fullName,
    employeeName: fullName,
    userFullName: fullName,
    name: fullName,
    empId,
    position: currentUser.position || '',
    department: currentUser.department || '',
    division: currentUser.division || '',
    phone: currentUser.phone || '',
    mobile: currentUser.phone || '',
    email: currentUser.email || '',
    username: currentUser.username || '',
  };

  for (const [key, val] of Object.entries(defaults)) {
    if (val && !base[key]) {
      base[key] = val;
    }
  }
  return base;
}
