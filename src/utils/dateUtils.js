/**
 * dateUtils.js — Date formatting and calculation helpers
 */

/**
 * Format a Date object to YYYY-MM-DD string
 * @param {Date} date
 * @returns {string}
 */
export function formatDate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Get today's date as YYYY-MM-DD
 * @returns {string}
 */
export function getToday() {
  return formatDate(new Date());
}

/**
 * Calculate effort hours between two HH:MM time strings
 * @param {string} startTime - HH:MM format
 * @param {string} endTime - HH:MM format
 * @returns {number} hours with 2 decimal places
 */
export function calcEffortHours(startTime, endTime) {
  if (!startTime || !endTime) return 0;
  const [sh, sm] = startTime.split(':').map(Number);
  const [eh, em] = endTime.split(':').map(Number);
  const diffMinutes = (eh * 60 + em) - (sh * 60 + sm);
  if (diffMinutes <= 0) return 0;
  return Math.round((diffMinutes / 60) * 100) / 100;
}

/**
 * Get the start (Monday) of the week containing the given date
 * @param {Date} date
 * @returns {Date}
 */
export function getWeekStart(date) {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  d.setDate(diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

/**
 * Get array of 7 dates (Mon-Sun) for the week containing the given date
 * @param {Date} date
 * @returns {Date[]}
 */
export function getWeekDates(date) {
  const start = getWeekStart(date);
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    return d;
  });
}

/**
 * Short day name from Date
 * @param {Date} date
 * @returns {string}
 */
export function getDayName(date) {
  return date.toLocaleDateString('en-US', { weekday: 'short' });
}

/**
 * Format date for display: "Apr 27, 2026"
 * @param {string} dateStr - YYYY-MM-DD
 * @returns {string}
 */
export function formatDisplayDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

/**
 * Format time for display: "2:30 PM"
 * @param {string} timeStr - HH:MM 24hr
 * @returns {string}
 */
export function formatDisplayTime(timeStr) {
  if (!timeStr) return '';
  const [h, m] = timeStr.split(':').map(Number);
  const ampm = h >= 12 ? 'PM' : 'AM';
  const hour = h % 12 || 12;
  return `${hour}:${String(m).padStart(2, '0')} ${ampm}`;
}
