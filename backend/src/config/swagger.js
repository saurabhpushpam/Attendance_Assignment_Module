const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Attendance Management API',
      version: '1.0.0',
      description: 'Production-ready HR Attendance Management System REST API',
      contact: { name: 'HR System', email: 'admin@test.com' },
    },
    servers: [
      {
        url: `http://localhost:${process.env.PORT || 5000}`,
        description: 'Development Server',
      },
    ],
    components: {
      securitySchemes: {
        BearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
      schemas: {
        User: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            employee_code: { type: 'string' },
            first_name: { type: 'string' },
            last_name: { type: 'string' },
            email: { type: 'string', format: 'email' },
            mobile: { type: 'string' },
            department: { type: 'string' },
            designation: { type: 'string' },
            role: { type: 'string', enum: ['admin', 'hr', 'employee'] },
            status: { type: 'string', enum: ['active', 'inactive'] },
          },
        },
        Attendance: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            user_id: { type: 'string', format: 'uuid' },
            date: { type: 'string', format: 'date' },
            clock_in: { type: 'string', format: 'date-time' },
            clock_out: { type: 'string', format: 'date-time' },
            working_hours: { type: 'number' },
            status: { type: 'string', enum: ['present', 'absent', 'half_day', 'late'] },
          },
        },
        Error: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            message: { type: 'string' },
            errors: { type: 'array', items: { type: 'string' } },
          },
        },
      },
    },
    security: [{ BearerAuth: [] }],
  },
  apis: ['./src/routes/*.js'],
};

module.exports = swaggerJsdoc(options);
