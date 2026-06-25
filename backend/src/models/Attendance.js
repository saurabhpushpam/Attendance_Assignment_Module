'use strict';
const { v4: uuidv4 } = require('uuid');

module.exports = (sequelize, DataTypes) => {
  const Attendance = sequelize.define(
    'Attendance',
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
      date: {
        type: DataTypes.DATEONLY,
        allowNull: false,
      },
      clock_in: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      clock_out: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      working_hours: {
        type: DataTypes.DECIMAL(5, 2),
        allowNull: true,
        defaultValue: 0,
      },
      status: {
        type: DataTypes.ENUM('present', 'absent', 'half_day', 'late'),
        allowNull: true,
      },
      is_manual: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
    },
    {
      tableName: 'attendance',
      timestamps: true,
      underscored: true,
      indexes: [
        {
          unique: true,
          fields: ['user_id', 'date'],
          name: 'unique_user_date',
        },
      ],
    }
  );

  Attendance.associate = (models) => {
    Attendance.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' });
  };

  return Attendance;
};
