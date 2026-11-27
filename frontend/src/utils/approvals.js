// Maps workflow approval records returned by the backend into the props used
// by SignatureBox. A digital stamp is shown ONLY when the backend supplies a
// real signature hash — the client never invents an approver name or hash.

const APPROVED = 'APPROVED';
const REJECTED = 'REJECTED';

export function formatThaiDate(value) {
  if (!value) return '';
  const match = String(value).match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return String(value);
  const buddhistYear = Number(match[1]) + 543;
  return `${match[3]}/${match[2]}/${buddhistYear}`;
}

export function findWorkflowApproval(workflowApprovals = [], stepNames = []) {
  const steps = Array.isArray(stepNames) ? stepNames : [stepNames];
  const entries = Array.isArray(workflowApprovals) ? workflowApprovals : [];

  // A step can be re-decided (e.g. rejected then approved), so use the latest.
  const matches = entries.filter((item) => steps.includes(item?.stepName));
  if (!matches.length) return null;

  const entry = matches[matches.length - 1];
  return {
    signerName: entry.approverName || '',
    position: entry.approverPosition || '',
    date: formatThaiDate(entry.decisionTimestamp),
    signatureHash: entry.digitalSignatureHash || '',
    status: entry.status || '',
    isApproved: entry.status === APPROVED,
    isRejected: entry.status === REJECTED,
    comments: entry.comments || '',
  };
}

/**
 * Build SignatureBox props from backend workflow data.
 * `fallback` is used only for wet-ink display (form data typed by the user).
 * `digitalMode` is the UI toggle between digital stamp and pen line.
 */
export function getSignatureProps(
  workflowApprovals = [],
  stepNames = [],
  fallback = {},
  digitalMode = true,
) {
  const approval = findWorkflowApproval(workflowApprovals, stepNames);
  const signatureHash = approval?.isApproved ? approval.signatureHash : '';

  return {
    signerName: approval?.signerName || fallback.signerName || '',
    position: approval?.position || fallback.position || '',
    date: approval?.date || fallback.date || '',
    signatureHash,
    isDigital: digitalMode && Boolean(signatureHash),
    comments: approval?.comments || '',
    isRejected: Boolean(approval?.isRejected),
    notes: approval?.isRejected
      ? approval.comments || 'ไม่อนุมัติ'
      : fallback.notes || '',
  };
}

export function getHandSignatureProps(
  formData = {},
  onChange = null,
  readOnly = false,
  key = 'requesterSignatureImage',
) {
  return {
    signatureImage: formData?.approvals?.[key] || '',
    editable: !readOnly && typeof onChange === 'function',
    onSignatureChange: (dataUrl) => {
      if (typeof onChange !== 'function') return;
      onChange({
        ...formData,
        approvals: {
          ...(formData.approvals || {}),
          [key]: dataUrl,
        },
      });
    },
  };
}
