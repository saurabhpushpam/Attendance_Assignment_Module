'use strict';
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

module.exports = {
  up: async (queryInterface) => {
    const saltRounds = 12;

    const adminId = uuidv4();
    const hrId = uuidv4();
    const empId = uuidv4();

    const users = [
      {
        id: adminId,
        employee_code: 'EMP001',
        first_name: 'System',
        last_name: 'Admin',
        email: 'admin@test.com',
        mobile: '9000000001',
        password_hash: await bcrypt.hash('Admin@123', saltRounds),
        department: 'Administration',
        designation: 'System Administrator',
        role_id: 1, // admin
        status: 'active',
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        id: hrId,
        employee_code: 'EMP002',
        first_name: 'HR',
        last_name: 'Manager',
        email: 'hr@test.com',
        mobile: '9000000002',
        password_hash: await bcrypt.hash('Hr@123', saltRounds),
        department: 'Human Resources',
        designation: 'HR Manager',
        role_id: 2, // hr
        status: 'active',
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        id: empId,
        employee_code: 'EMP003',
        first_name: 'John',
        last_name: 'Employee',
        email: 'employee@test.com',
        mobile: '9000000003',
        password_hash: await bcrypt.hash('Emp@123', saltRounds),
        department: 'Engineering',
        designation: 'Software Engineer',
        role_id: 3, // employee
        status: 'active',
        created_at: new Date(),
        updated_at: new Date(),
      },
    ];

    await queryInterface.bulkInsert('users', users);

    // Seed default attendance rules (singleton)
    await queryInterface.bulkInsert('attendance_rules', [
      {
        id: 1,
        office_start_time: '09:00:00',
        office_end_time: '18:00:00',
        late_threshold_minutes: 15,
        half_day_threshold_hours: 4.0,
        minimum_working_hours: 8.0,
        updated_by: adminId,
        created_at: new Date(),
        updated_at: new Date(),
      },
    ]);
  },

  down: async (queryInterface) => {
    await queryInterface.bulkDelete('attendance_rules', null, {});
    await queryInterface.bulkDelete('users', null, {});
  },
};
