const { withTransaction } = require('../config/db');
const { VALID_ASSET_STATUSES, ASSET_STATUSES, AUDIT_ACTIONS } = require('../constants/portal');
const assetRepo = require('../repositories/assetRepo');
const masterRepo = require('../repositories/masterRepo');
const workflowAuditRepo = require('../repositories/workflowAuditRepo');
const masterService = require('./masterService');
const ApiError = require('../utils/ApiError');

function formatAsset(row) {
  if (!row) return null;
  return {
    id: row.id,
    assetCode: row.asset_code,
    serialNumber: row.serial_number,
    deviceType: row.device_type,
    brand: row.brand,
    model: row.model,
    departmentId: row.department_id,
    departmentCode: row.department_code || null,
    department: row.department_name_th || null,
    currentHolderEmpId: row.current_holder_emp_id,
    holderEmpCode: row.holder_emp_code || null,
    holderName: row.holder_name_th || null,
    status: row.status,
    createdAt: row.created_at,
  };
}

async function listAssets(filters = {}) {
  const rows = await assetRepo.findAssets(filters);
  return rows.map(formatAsset);
}

async function getAsset(idOrCode) {
  let row = null;
  if (/^\d+$/.test(String(idOrCode).trim())) {
    row = await assetRepo.findAssetById(Number(idOrCode));
  }
  if (!row) {
    row = await assetRepo.findAssetByCode(idOrCode);
  }
  if (!row) {
    throw ApiError.notFound(`ไม่พบทรัพย์สินอุปกรณ์ไอที: ${idOrCode}`);
  }
  return formatAsset(row);
}

async function resolveHolderEmployeeId(conn, payload) {
  const empId = payload.currentHolderEmpId ?? payload.current_holder_emp_id;
  if (empId !== undefined && empId !== null && empId !== '') {
    const emp = await masterRepo.findEmployeeById(Number(empId), conn);
    if (!emp) {
      throw ApiError.badRequest(`ไม่พบพนักงานผู้ครอบครอง id=${empId}`);
    }
    return emp.id;
  }
  const empCode = payload.holderEmpCode ?? payload.holder_emp_code;
  if (empCode) {
    const emp = await masterRepo.findEmployeeByCode(empCode, conn);
    if (!emp) {
      throw ApiError.badRequest(`ไม่พบพนักงานรหัส ${empCode}`);
    }
    return emp.id;
  }
  return null;
}

async function createAsset(payload, actorContext = {}, meta = {}) {
  const assetCode = String(payload.assetCode ?? payload.asset_code ?? '').trim();
  const serialNumber = String(payload.serialNumber ?? payload.serial_number ?? '').trim();
  const deviceType = String(payload.deviceType ?? payload.device_type ?? '').trim();
  const brand = String(payload.brand ?? '').trim();
  const model = String(payload.model ?? '').trim();
  const status = String(payload.status || ASSET_STATUSES.ACTIVE).trim().toUpperCase();

  if (!assetCode || !serialNumber || !deviceType || !brand || !model) {
    throw ApiError.badRequest('กรุณาระบุ assetCode, serialNumber, deviceType, brand และ model ให้ครบถ้วน');
  }
  if (!VALID_ASSET_STATUSES.includes(status)) {
    throw ApiError.badRequest(`สถานะทรัพย์สินไม่ถูกต้อง ต้องเป็น: ${VALID_ASSET_STATUSES.join(', ')}`);
  }

  return withTransaction(async (conn) => {
    const existing = await assetRepo.findAssetByCode(assetCode, conn);
    if (existing) {
      throw ApiError.conflict(`รหัสทรัพย์สิน ${assetCode} มีอยู่ในทะเบียนแล้ว`);
    }

    let departmentId = null;
    if (payload.departmentId || payload.department_id || payload.departmentCode || payload.department) {
      const dept = await masterService.resolveDepartmentForWrite(conn, {
        departmentId: payload.departmentId ?? payload.department_id,
        departmentCode: payload.departmentCode ?? payload.department_code,
        departmentName: payload.department ?? payload.departmentName,
      });
      departmentId = dept.id;
    }

    const holderId = await resolveHolderEmployeeId(conn, payload);
    const created = await assetRepo.createAsset(
      {
        asset_code: assetCode,
        serial_number: serialNumber,
        device_type: deviceType,
        brand,
        model,
        department_id: departmentId,
        current_holder_emp_id: holderId,
        status,
      },
      conn
    );

    const actorEmp = await masterService.resolveActorEmployee(conn, actorContext);
    await workflowAuditRepo.insertAuditTrail(
      {
        request_id: null,
        action_type: AUDIT_ACTIONS.ASSET_CREATE,
        actor_emp_id: actorEmp?.id ?? null,
        ip_address: meta.ipAddress,
        user_agent: meta.userAgent,
        details_json: { assetCode: created.asset_code, id: created.id },
      },
      conn
    );

    return formatAsset(created);
  });
}

async function updateAsset(idOrCode, payload, actorContext = {}, meta = {}) {
  return withTransaction(async (conn) => {
    let target = null;
    if (/^\d+$/.test(String(idOrCode).trim())) {
      target = await assetRepo.findAssetById(Number(idOrCode), conn);
    }
    if (!target) {
      target = await assetRepo.findAssetByCode(idOrCode, conn);
    }
    if (!target) {
      throw ApiError.notFound(`ไม่พบทรัพย์สินอุปกรณ์ไอที: ${idOrCode}`);
    }

    const updates = {};
    if (payload.serialNumber !== undefined || payload.serial_number !== undefined) {
      updates.serial_number = payload.serialNumber ?? payload.serial_number;
    }
    if (payload.deviceType !== undefined || payload.device_type !== undefined) {
      updates.device_type = payload.deviceType ?? payload.device_type;
    }
    if (payload.brand !== undefined) updates.brand = payload.brand;
    if (payload.model !== undefined) updates.model = payload.model;

    if (payload.status !== undefined) {
      const nextStatus = String(payload.status).trim().toUpperCase();
      if (!VALID_ASSET_STATUSES.includes(nextStatus)) {
        throw ApiError.badRequest(`สถานะทรัพย์สินไม่ถูกต้อง ต้องเป็น: ${VALID_ASSET_STATUSES.join(', ')}`);
      }
      updates.status = nextStatus;
    }

    if (payload.departmentId !== undefined || payload.department_id !== undefined || payload.department !== undefined) {
      if (payload.departmentId === null || payload.department_id === null) {
        updates.department_id = null;
      } else {
        const dept = await masterService.resolveDepartmentForWrite(conn, {
          departmentId: payload.departmentId ?? payload.department_id,
          departmentCode: payload.departmentCode ?? payload.department_code,
          departmentName: payload.department ?? payload.departmentName,
        });
        updates.department_id = dept.id;
      }
    }

    if (
      payload.currentHolderEmpId !== undefined ||
      payload.current_holder_emp_id !== undefined ||
      payload.holderEmpCode !== undefined
    ) {
      if (payload.currentHolderEmpId === null || payload.current_holder_emp_id === null) {
        updates.current_holder_emp_id = null;
      } else {
        updates.current_holder_emp_id = await resolveHolderEmployeeId(conn, payload);
      }
    }

    const updated = await assetRepo.updateAsset(target.id, updates, conn);
    const actorEmp = await masterService.resolveActorEmployee(conn, actorContext);
    await workflowAuditRepo.insertAuditTrail(
      {
        request_id: null,
        action_type: AUDIT_ACTIONS.ASSET_UPDATE,
        actor_emp_id: actorEmp?.id ?? null,
        ip_address: meta.ipAddress,
        user_agent: meta.userAgent,
        details_json: { assetCode: updated.asset_code, updatedFields: Object.keys(updates) },
      },
      conn
    );

    return formatAsset(updated);
  });
}

async function deleteAsset(idOrCode, actorContext = {}, meta = {}) {
  return withTransaction(async (conn) => {
    let target = null;
    if (/^\d+$/.test(String(idOrCode).trim())) {
      target = await assetRepo.findAssetById(Number(idOrCode), conn);
    }
    if (!target) {
      target = await assetRepo.findAssetByCode(idOrCode, conn);
    }
    if (!target) {
      throw ApiError.notFound(`ไม่พบทรัพย์สินอุปกรณ์ไอที: ${idOrCode}`);
    }

    await assetRepo.deleteAsset(target.id, conn);
    const actorEmp = await masterService.resolveActorEmployee(conn, actorContext);
    await workflowAuditRepo.insertAuditTrail(
      {
        request_id: null,
        action_type: AUDIT_ACTIONS.ASSET_DELETE,
        actor_emp_id: actorEmp?.id ?? null,
        ip_address: meta.ipAddress,
        user_agent: meta.userAgent,
        details_json: { id: target.id, assetCode: target.asset_code },
      },
      conn
    );
    return { deleted: true, id: target.id, assetCode: target.asset_code };
  });
}

async function syncAssetsForRequest(conn, { formCode, formData = {}, requestRow, newStatus }) {
  if (formCode === 'IMH-IT-001' && newStatus === 'COMPLETED') {
    const assetCode = formData.itSetup?.pcAssetNo ?? formData.it_pc_asset_no;
    if (assetCode) {
      await assetRepo.syncAssetMatch(
        {
          assetCode,
          updates: {
            current_holder_emp_id: requestRow.requester_id,
            department_id: requestRow.department_id,
            status: ASSET_STATUSES.ACTIVE,
          },
        },
        conn
      );
    }
    return;
  }

  if (formCode === 'IMH-IT-002') {
    const deviceCode = formData.itAction?.deviceCode ?? formData.device_code;
    const serialNo = formData.itAction?.serialNo ?? formData.serial_no;
    if (deviceCode || serialNo) {
      const targetStatus =
        newStatus === 'COMPLETED' ? ASSET_STATUSES.ACTIVE : ASSET_STATUSES.REPAIRING;
      await assetRepo.syncAssetMatch(
        {
          assetCode: deviceCode,
          serialNumber: serialNo,
          updates: { status: targetStatus },
        },
        conn
      );
    }
    return;
  }

  if (formCode === 'IMH-IT-004' && newStatus === 'COMPLETED') {
    const transferType = String(formData.transferType ?? formData.transfer_type ?? 'RECEIVE').toUpperCase();
    const items = Array.isArray(formData.items) ? formData.items : [];
    const itDept = transferType === 'RETURN' ? await masterRepo.findDepartmentByIdentifier('IT', conn) : null;

    for (const item of items) {
      const serialNo = item.serialNo ?? item.serial_no;
      if (!serialNo) continue;
      await assetRepo.syncAssetMatch(
        {
          serialNumber: serialNo,
          updates:
            transferType === 'RETURN'
              ? {
                  current_holder_emp_id: null,
                  department_id: itDept ? itDept.id : null,
                  status: ASSET_STATUSES.ACTIVE,
                }
              : {
                  current_holder_emp_id: requestRow.requester_id,
                  department_id: requestRow.department_id,
                  status: ASSET_STATUSES.ACTIVE,
                },
        },
        conn
      );
    }
    return;
  }

  if (formCode === 'IMH-IT-006' && newStatus === 'COMPLETED') {
    const serialNo = formData.serialNo ?? formData.serial_no;
    if (serialNo) {
      await assetRepo.syncAssetMatch(
        {
          serialNumber: serialNo,
          updates: {
            status: ASSET_STATUSES.DISPOSED,
            current_holder_emp_id: null,
          },
        },
        conn
      );
    }
  }
}

module.exports = {
  formatAsset,
  listAssets,
  getAsset,
  createAsset,
  updateAsset,
  deleteAsset,
  syncAssetsForRequest,
};
