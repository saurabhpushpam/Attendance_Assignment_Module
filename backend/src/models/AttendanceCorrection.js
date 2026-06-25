'use strict';
const { v4: uuidv4 } = require('uuid');

module.exports = (sequelize, DataTypes) => {
  const AttendanceCorrection = sequelize.define(
    'AttendanceCorrection',
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: () => uuidv4(),
        primaryKey: true,
      },
      user_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: { model: 'users', key: 'id' },
      },
      attendance_date: {
        type: DataTypes.DATEONLY,
        allowNull: false,
      },
      requested_clock_in: {
        type: DataTypes.DATE,
        allowNull: false,
      },
      requested_clock_out: {
        type: DataTypes.DATE,
        allowNull: false,
      },
      reason: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      status: {
        type: DataTypes.ENUM('pending', 'approved', 'rejected'),
        defaultValue: 'pending',
        allowNull: false,
      },
      reviewed_by: {
        type: DataTypes.UUID,
        allowNull: true,
        references: { model: 'users', key: 'id' },
      },
      rejection_reason: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
    },
    {
      tableName: 'attendance_corrections',
      timestamps: true,
      underscored: true,
    }
  );

  AttendanceCorrection.associate = (models) => {
    AttendanceCorrection.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' });
    AttendanceCorrection.belongsTo(models.User, { foreignKey: 'reviewed_by', as: 'reviewer' });
  };

  return AttendanceCorrection;
};
