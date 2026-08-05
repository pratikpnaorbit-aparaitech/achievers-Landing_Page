import AuditLog from "../models/AuditLog.js";

export const createAuditLog = ({ actor, entityType, entityId, action, summary, metadata = {} }) =>
  AuditLog.create({
    actor,
    entityType,
    entityId,
    action,
    summary,
    metadata,
  }).catch((error) => {
    console.warn(`Audit log could not be stored: ${error.message}`);
    return null;
  });
