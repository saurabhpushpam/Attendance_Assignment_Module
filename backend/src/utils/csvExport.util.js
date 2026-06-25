const { format } = require('@fast-csv/format');

/**
 * Stream attendance records as CSV to the HTTP response
 * @param {Object} res - Express response object
 * @param {Array} records - Attendance records array
 * @param {string} filename - Download filename
 */
const exportAttendanceCsv = (res, records, filename = 'attendance_export.csv') => {
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);

  const csvStream = format({ headers: true });
  csvStream.pipe(res);

  records.forEach((record) => {
    csvStream.write({
      Date: record.date,
      'Employee Code': record.user?.employee_code || '',
      'First Name': record.user?.first_name || '',
      'Last Name': record.user?.last_name || '',
      'Clock In': record.clock_in ? new Date(record.clock_in).toLocaleString() : '-',
      'Clock Out': record.clock_out ? new Date(record.clock_out).toLocaleString() : '-',
      'Working Hours': record.working_hours || '0',
      Status: record.status || '-',
    });
  });

  csvStream.end();
};

module.exports = { exportAttendanceCsv };
