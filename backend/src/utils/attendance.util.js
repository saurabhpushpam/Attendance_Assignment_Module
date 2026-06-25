/**
 * Attendance Status Calculation Logic
 *
 * Uses configurable rules from the attendance_rules table.
 *
 * Status Priority:
 * 1. No clock_in → absent
 * 2. clock_in exists, no clock_out → present (in progress)
 * 3. working_hours < half_day_threshold → half_day
 * 4. clock_in > office_start + late_threshold → late
 * 5. Otherwise → present
 */

/**
 * Parse a TIME string "HH:MM:SS" into hours and minutes
 */
const parseTime = (timeStr) => {
  const [hours, minutes] = timeStr.split(':').map(Number);
  return { hours, minutes };
};

/**
 * Calculate working hours between two timestamps
 * @returns {number} hours as decimal (e.g., 7.5)
 */
const calculateWorkingHours = (clockIn, clockOut) => {
  if (!clockIn || !clockOut) return 0;
  const diffMs = new Date(clockOut) - new Date(clockIn);
  return parseFloat((diffMs / (1000 * 60 * 60)).toFixed(2));
};

/**
 * Determine attendance status based on rules
 * @param {Date} clockIn
 * @param {Date} clockOut
 * @param {Object} rules - AttendanceRule instance
 * @returns {string} status
 */
const calculateStatus = (clockIn, clockOut, rules) => {
  if (!clockIn) return 'absent';

  const workingHours = calculateWorkingHours(clockIn, clockOut);

  // Compare clock-in time with office start + late threshold
  const clockInDate = new Date(clockIn);
  const { hours: startH, minutes: startM } = parseTime(rules.office_start_time);

  // Office start time on the same date as clock-in
  const officeStart = new Date(clockInDate);
  officeStart.setHours(startH, startM, 0, 0);

  // Late threshold in milliseconds
  const lateThresholdMs = rules.late_threshold_minutes * 60 * 1000;
  const isLate = clockInDate > new Date(officeStart.getTime() + lateThresholdMs);

  // If no clock_out yet, determine tentative status
  if (!clockOut) {
    return isLate ? 'late' : 'present';
  }

  // Half day check takes priority
  if (workingHours < parseFloat(rules.half_day_threshold_hours)) {
    return 'half_day';
  }

  // Late check
  if (isLate) return 'late';

  return 'present';
};

module.exports = { calculateWorkingHours, calculateStatus, parseTime };
