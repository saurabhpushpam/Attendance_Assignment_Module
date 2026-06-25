'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('attendance_rules', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      office_start_time: {
        type: Sequelize.TIME,
        allowNull: false,
        defaultValue: '09:00:00',
      },
      office_end_time: {
        type: Sequelize.TIME,
        allowNull: false,
        defaultValue: '18:00:00',
      },
      late_threshold_minutes: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 15,
      },
      half_day_threshold_hours: {
        type: Sequelize.DECIMAL(4, 2),
        allowNull: false,
        defaultValue: 4.0,
      },
      minimum_working_hours: {
        type: Sequelize.DECIMAL(4, 2),
        allowNull: false,
        defaultValue: 8.0,
      },
      updated_by: {
        type: Sequelize.UUID,
        allowNull: true,
        references: { model: 'users', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
    });
  },

  down: async (queryInterface) => {
    await queryInterface.dropTable('attendance_rules');
  },
};
