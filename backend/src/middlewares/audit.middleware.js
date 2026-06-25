const { AuditLog } = require('../models');

/**
 * Creates an audit log entry
 * Can be called from services or used as middleware
 */
const createAuditLog = async ({
  userId,
  action,
  entity,
  entityId,
  oldData = null,
  newData = null,
  ipAddress = null,
}) => {
  try {
    await AuditLog.create({
      user_id: userId || null,
      action,
      entity,
      entity_id: entityId ? String(entityId) : null,
      old_data: oldData,
      new_data: newData,
      ip_address: ipAddress,
    });
  } catch (error) {
    // Audit log failures should not break main flow
    console.error('Audit log creation failed:', error.message);
  }
};

// Action constants for consistency
const ACTIONS = {
  LOGIN: 'LOGIN',
  LOGOUT: 'LOGOUT',
  CREATE: 'CREATE',
  UPDATE: 'UPDATE',
  DELETE: 'DELETE',
  CLOCK_IN: 'CLOCK_IN',
  CLOCK_OUT: 'CLOCK_OUT',
  CORRECTION_CREATED: 'CORRECTION_CREATED',
  CORRECTION_APPROVED: 'CORRECTION_APPROVED',
  CORRECTION_REJECTED: 'CORRECTION_REJECTED',
  RULES_UPDATED: 'RULES_UPDATED',
};

// Entity constants
const ENTITIES = {
  USER: 'USER',
  ATTENDANCE: 'ATTENDANCE',
  CORRECTION: 'ATTENDANCE_CORRECTION',
  RULES: 'ATTENDANCE_RULES',
  AUTH: 'AUTH',
};

module.exports = { createAuditLog, ACTIONS, ENTITIES };
