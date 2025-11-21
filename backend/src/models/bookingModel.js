const pool = require("../config/db");

// Generic overlap check
async function hasOverlap({ bookingDate, startTime, endTime }) {
  const [rows] = await pool.query(
    `SELECT COUNT(*) AS count
     FROM bookings
     WHERE booking_date = ?
       AND start_time < ?
       AND end_time > ?`,
    [bookingDate, endTime, startTime]
  );
  return rows[0].count > 0;
}

async function createBooking(data) {
  const {
    customerName,
    customerEmail,
    bookingDate,
    bookingType,
    bookingSlot,
    startTime,
    endTime,
  } = data;

  const [result] = await pool.query(
    `INSERT INTO bookings
      (customer_name, customer_email, booking_date,
       booking_type, booking_slot, start_time, end_time)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      customerName,
      customerEmail,
      bookingDate,
      bookingType,
      bookingSlot,
      startTime,
      endTime,
    ]
  );
  return result.insertId;
}

module.exports = { hasOverlap, createBooking };