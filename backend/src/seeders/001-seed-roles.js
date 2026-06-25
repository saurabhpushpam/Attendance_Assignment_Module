'use strict';

module.exports = {
  up: async (queryInterface) => {
    await queryInterface.bulkInsert('roles', [
      { id: 1, name: 'admin', created_at: new Date(), updated_at: new Date() },
      { id: 2, name: 'hr', created_at: new Date(), updated_at: new Date() },
      { id: 3, name: 'employee', created_at: new Date(), updated_at: new Date() },
    ]);
  },

  down: async (queryInterface) => {
    await queryInterface.bulkDelete('roles', null, {});
  },
};
