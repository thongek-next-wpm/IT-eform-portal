/**
 * Form field validation schemas and validators for IT E-Forms (IMH-IT-001 - 008)
 */

export const FORM_REQUIRED_FIELDS = {
  'IMH-IT-001': [
    { field: 'firstNameTh', label: 'ชื่อ (ภาษาไทย)' },
    { field: 'lastNameTh', label: 'นามสกุล (ภาษาไทย)' },
    { field: 'empId', label: 'รหัสพนักงาน' },
    { field: 'department', label: 'แผนก / ฝ่าย' },
  ],
  'IMH-IT-002': [
    { field: 'requesterName', label: 'ชื่อผู้แจ้ง', fallbackFields: ['name'] },
    { field: 'department', label: 'แผนก' },
    {
      field: 'problemDescription',
      label: 'อาการ / ปัญหาที่พบ',
      fallbackFields: ['problem', 'details'],
    },
  ],
  'IMH-IT-003': [
    { field: 'requesterName', label: 'ชื่อผู้ขอ', fallbackFields: ['name'] },
    { field: 'department', label: 'แผนก' },
    {
      field: 'reason',
      label: 'เหตุผลความจำเป็น',
      fallbackFields: ['reasons', 'purposeDetails', 'purpose', 'details'],
    },
  ],
  'IMH-IT-004': [
    {
      field: 'employeeName',
      label: 'ชื่อผู้ส่งมอบ / ผู้รับมอบ',
      fallbackFields: ['requesterName', 'name'],
    },
    { field: 'department', label: 'แผนก' },
    {
      field: 'items',
      label: 'รายการอุปกรณ์ / รหัสทรัพย์สิน',
      fallbackFields: ['equipmentType', 'assetNo', 'deviceName'],
    },
    {
      field: 'evidencePhotos',
      label: 'รูปถ่ายหลักฐานอุปกรณ์ (อย่างน้อย 1 รูป)',
      fallbackFields: ['attachments'],
    },
  ],
  'IMH-IT-005': [
    {
      field: 'targetUser',
      label: 'ชื่อผู้ใช้งานที่ต้องการรีเซ็ต',
      fallbackFields: ['requesterName', 'employeeName', 'name', 'username'],
    },
    { field: 'department', label: 'แผนก' },
    {
      field: 'systemType',
      label: 'ระบบงานที่ต้องการรีเซ็ต',
      fallbackFields: ['reason', 'systemName'],
    },
  ],
  'IMH-IT-006': [
    { field: 'requesterName', label: 'ชื่อผู้ขอทำลาย', fallbackFields: ['originalOwner', 'name'] },
    { field: 'department', label: 'แผนก' },
    {
      field: 'mediaType',
      label: 'ประเภทสื่อ / อุปกรณ์บันทึกข้อมูล',
      fallbackFields: ['serialNo', 'assetNo', 'deviceName'],
    },
  ],
  'IMH-IT-007': [
    { field: 'requesterName', label: 'ชื่อผู้ขอ', fallbackFields: ['name'] },
    { field: 'department', label: 'แผนก' },
    {
      field: 'transferItems',
      label: 'รายละเอียดข้อมูลที่ทำการโอนย้าย (อย่างน้อย 1 รายการ)',
      fallbackFields: ['dataDetails', 'targetSystem', 'dataScope', 'reason', 'purpose'],
    },
  ],
  'IMH-IT-008': [
    {
      field: 'inspectorName',
      label: 'ชื่อผู้ตรวจ / ผู้ครอบครองเครื่อง',
      fallbackFields: ['userFullName', 'requesterName', 'examinerName'],
    },
    { field: 'department', label: 'แผนก' },
    {
      field: 'pcAssetNo',
      label: 'รหัสทรัพย์สินเครื่องคอมพิวเตอร์',
      fallbackFields: ['deviceType', 'assetNo', 'computerNo'],
    },
  ],
};

/**
 * Validates form data against required fields schema for a given form code.
 *
 * @param {string} formCode
 * @param {Record<string, any>} formData
 * @returns {{ isValid: boolean, errors: Record<string, string>, missingLabels: string[] }}
 */
function hasFieldValue(val, fieldName) {
  if (val === undefined || val === null) return false;
  if (Array.isArray(val)) {
    if (val.length === 0) return false;
    if (fieldName === 'items') {
      return val.some((it) => it && String(it.itemName ?? it.item_name ?? '').trim().length > 0);
    }
    if (fieldName === 'transferItems') {
      return val.some((it) => it && String(it.dataDetails ?? it.data_details ?? '').trim().length > 0);
    }
    if (fieldName === 'evidencePhotos' || fieldName === 'attachments') {
      return val.some((p) => p && String(p.dataUrl ?? p.url ?? '').trim().length > 0);
    }
    return val.some((v) => v !== null && v !== undefined && String(v).trim().length > 0);
  }
  return String(val).trim().length > 0;
}

export function validateForm(formCode, formData = {}) {
  const requirements = FORM_REQUIRED_FIELDS[formCode] || [
    { field: 'requesterName', label: 'ชื่อผู้ขอ' },
    { field: 'department', label: 'แผนก' },
  ];

  const errors = {};
  const missingLabels = [];

  for (const req of requirements) {
    let isFilled = hasFieldValue(formData?.[req.field], req.field);

    if (!isFilled && req.fallbackFields && req.fallbackFields.length > 0) {
      for (const fallback of req.fallbackFields) {
        if (hasFieldValue(formData?.[fallback], fallback)) {
          isFilled = true;
          break;
        }
      }
    }

    if (!isFilled) {
      errors[req.field] = `กรุณาระบุ ${req.label}`;
      missingLabels.push(req.label);
    }
  }

  return {
    isValid: missingLabels.length === 0,
    errors,
    missingLabels,
  };
}
