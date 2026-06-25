const auditLogRepository = require('../repositories/auditLog.repository');

class AuditLogService {
  async getLogs(query) {
    return auditLogRepository.findAll(query);
  }
}

module.exports = new AuditLogService();
