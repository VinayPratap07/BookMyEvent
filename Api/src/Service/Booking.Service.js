const { pool } = require("../Database/Connection");
const { calculatePrice } = require("./Pricing.Service");
const { getSeats, lockSeats } = require("./Seat.Service");
const { randomUUID } = require("crypto");

async function initiateBooking(seatIds, showId, userId) {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    // 1. Get database rows
    const seats = await getSeats(connection, seatIds, showId);

    // 2. Validate seat availability
    if (
      seats.length !== seatIds.length ||
      seats.some((seat) => seat.status !== "OPEN")
    ) {
      throw new Error("SEATS_UNAVAILABLE");
    }

    // 3. Temporarily reserve seats
    const isLocked = await lockSeats(connection, seatIds, showId);

    if (!isLocked) {
      throw new Error("SEAT_LOCK_FAILED");
    }

    // 4. Calculate total amount using DB prices
    const totalAmount = await calculatePrice(seats);

    // 5. Create booking
    const bookingId = randomUUID();
    await connection.query(
      `INSERT INTO bookings
       (booking_id, booked_by, show_id, total_amount, status)
       VALUES (?, ?, ?, ?, 'PROCESSING')`,
      [bookingId, userId, showId, totalAmount],
    );

    // 6. Insert booking seats
    for (const seat of seats) {
      await connection.query(
        `INSERT INTO booking_seats
         (booking_id_ref, show_seat_id_ref, price)
         VALUES (?, ?, ?)`,
        [bookingId, seat.show_seat_id, seat.price],
      );
    }

    await connection.commit();

    return {
      bookingId,
      amount: totalAmount,
    };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

async function confirmBooking(session) {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const bookingId = session.metadata.bookingId;
    const paymentIntentId = session.payment_intent;

    // Convert paise to rupees
    const amount = session.amount_total / 100;

    // Convert Unix timestamp to JavaScript Date
    const completedAt = new Date(session.created * 1000);

    const paymentMethod = "Card";

    //Creating confirmed payment entry
    await connection.query(
      `INSERT INTO payment_info
      (
        booking_id_ref,
        transaction_id,
        amount,
        payment_method,
        payment_status,
        completed_at
      )
      VALUES (?, ?, ?, ?, ?, ?)`,
      [
        bookingId,
        paymentIntentId,
        amount,
        paymentMethod,
        "COMPLETED",
        completedAt,
      ],
    );

    // Update reserved seats to BOOKED
    await connection.query(
      `UPDATE show_seats ss
   JOIN booking_seats bs
      ON ss.show_seat_id = bs.show_seat_id_ref
   SET ss.status = 'BOOKED'
   WHERE bs.booking_id_ref = ?
   AND ss.status = 'LOCKED'`,
      [bookingId],
    );

    // Update booking status
    await connection.query(
      `UPDATE bookings
       SET status = 'BOOKED'
       WHERE booking_id = ?`,
      [bookingId],
    );

    await connection.commit();

    return {
      success: true,
      message: "Booking confirmed successfully",
      bookingId,
    };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

module.exports = { initiateBooking, confirmBooking };
