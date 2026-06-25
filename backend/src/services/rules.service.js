const rulesRepository = require('../repositories/rules.repository');
const { createAuditLog, ACTIONS, ENTITIES } = require('../middlewares/audit.middleware');

class RulesService {
  async getRules() {
    const rules = await rulesRepository.getRules();
    if (!rules) throw { statusCode: 500, message: 'Attendance rules not configured' };
    return rules;
  }

  async updateRules(data, adminId, ipAddress) {
    const existing = await rulesRepository.getRules();

    const updated = await rulesRepository.updateRules({
      ...data,
      updated_by: adminId,
    });

    await createAuditLog({
      userId: adminId,
      action: ACTIONS.RULES_UPDATED,
      entity: ENTITIES.RULES,
      entityId: 1,
      oldData: existing ? existing.toJSON() : null,
      newData: data,
      ipAddress,
    });

    return updated;
  }
}

module.exports = new RulesService();
