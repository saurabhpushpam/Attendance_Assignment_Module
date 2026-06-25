const { AttendanceRule } = require('../models');

class RulesRepository {
  // Always use singleton (id = 1)
  async getrules() {
    return AttendanceRule.findOne({ where: { id: 1 } });
  }

  async updateRules(data) {
    await AttendanceRule.update(data, { where: { id: 1 } });
    return this.getRules();
  }

  async getRules() {
    return AttendanceRule.findOne({ where: { id: 1 } });
  }
}

module.exports = new RulesRepository();
