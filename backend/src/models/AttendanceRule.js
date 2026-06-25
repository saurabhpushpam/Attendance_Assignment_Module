'use strict';

module.exports = (sequelize, DataTypes) => {
  const AttendanceRule = sequelize.define(
    'AttendanceRule',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      office_start_time: {
        type: DataTypes.TIME,
        allowNull: false,
        defaultValue: '09:00:00',
      },
      office_end_time: {
        type: DataTypes.TIME,
        allowNull: false,
        defaultValue: '18:00:00',
      },
      late_threshold_minutes: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 15,
      },
      half_day_threshold_hours: {
        type: DataTypes.DECIMAL(4, 2),
        allowNull: false,
        defaultValue: 4.0,
      },
      minimum_working_hours: {
        type: DataTypes.DECIMAL(4, 2),
        allowNull: false,
        defaultValue: 8.0,
      },
      updated_by: {
        type: DataTypes.UUID,
        allowNull: true,
        references: { model: 'users', key: 'id' },
      },
    },
    {
      tableName: 'attendance_rules',
      timestamps: true,
      underscored: true,
    }
  );

  AttendanceRule.associate = (models) => {
    AttendanceRule.belongsTo(models.User, { foreignKey: 'updated_by', as: 'updatedByUser' });
  };

  return AttendanceRule;
};
